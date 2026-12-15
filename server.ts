import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory HMAC secret fallback if SESSION_SECRET is unset
const CHALLENGE_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/services/it-support',
  '/services/managed-it',
  '/services/remote-support',
  '/services/onsite-support',
  '/services/network-infrastructure',
  '/services/server-management',
  '/services/cybersecurity',
  '/services/microsoft-365',
  '/services/cloud-solutions',
  '/services/website-development',
  '/services/custom-software',
  '/services/digital-marketing',
  '/services/it-amc-maintenance',
  '/pricing',
  '/projects',
  '/blog',
  '/contact',
  '/request-quote',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cookie-policy',
  '/refund-policy',
];

// Rate limiter & duplicate submission guards (in-memory sliding window)
const ipSubmissions = new Map<string, number[]>();
const recentPayloadHashes = new Map<string, number>();

function cleanupMaps() {
  const now = Date.now();
  for (const [ip, timestamps] of ipSubmissions.entries()) {
    const valid = timestamps.filter((t) => now - t < 15 * 60 * 1000);
    if (valid.length === 0) ipSubmissions.delete(ip);
    else ipSubmissions.set(ip, valid);
  }
  for (const [hash, ts] of recentPayloadHashes.entries()) {
    if (now - ts > 5 * 60 * 1000) recentPayloadHashes.delete(hash);
  }
}

function signFormToken(challengeId: string, issuedAt: number, expiresAt: number): string {
  return crypto
    .createHmac('sha256', CHALLENGE_SECRET)
    .update(`${challengeId}:${issuedAt}:${expiresAt}`)
    .digest('hex');
}

function verifyFormToken(
  challengeId: string,
  issuedAt: number,
  expiresAt: number,
  signature: string,
): boolean {
  if (
    !challengeId ||
    !signature ||
    !Number.isFinite(issuedAt) ||
    !Number.isFinite(expiresAt)
  ) {
    return false;
  }
  const now = Date.now();
  if (now > expiresAt || now - issuedAt < 1000) return false;
  const expectedSig = signFormToken(challengeId, issuedAt, expiresAt);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && email.length <= 200;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function checkRateAndDuplicate(ip: string, dedupeKey: string): { ok: boolean; status?: number; error?: string } {
  cleanupMaps();
  const now = Date.now();
  const hits = ipSubmissions.get(ip) || [];
  if (hits.length >= 10) {
    return { ok: false, status: 429, error: 'Too many submissions from your network. Please wait 15 minutes.' };
  }
  const payloadHash = crypto.createHash('sha256').update(dedupeKey).digest('hex');
  const prevTs = recentPayloadHashes.get(payloadHash);
  if (prevTs && now - prevTs < 5 * 60 * 1000) {
    return { ok: false, status: 429, error: 'Duplicate submission detected. Your request was already received.' };
  }
  hits.push(now);
  ipSubmissions.set(ip, hits);
  recentPayloadHashes.set(payloadHash, now);
  return { ok: true };
}

interface EmailDispatchResult {
  emailConfigured: boolean;
  adminEmailSent: boolean;
  customerEmailSent: boolean;
  providerNote: string;
}

async function sendNotificationEmails(params: {
  customerEmail: string;
  customerName: string;
  adminSubject: string;
  adminHtml: string;
  customerSubject: string;
  customerHtml: string;
}): Promise<EmailDispatchResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim().replace(/^["']|["']$/g, '');
  const gmailUser = (
    process.env.GMAIL_USER?.trim().replace(/^["']|["']$/g, '') ||
    'workwithpratibhabharti@gmail.com'
  );
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\s+/g, '');
  const rawFrom = process.env.EMAIL_FROM?.trim().replace(/^["']|["']$/g, '') || '';
  const isFreeWebmailSender = /@(gmail|googlemail|yahoo|outlook|hotmail|live|icloud)\.com>?$/i.test(
    rawFrom,
  );
  const hasVerifiedCustomDomain = Boolean(rawFrom && !isFreeWebmailSender);
  const fromAddress = hasVerifiedCustomDomain
    ? rawFrom
    : 'Anprish Technology <onboarding@resend.dev>';
  const adminTo =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim().replace(/^["']|["']$/g, '') ||
    'workwithpratibhabharti@gmail.com';

  // Prefer Gmail SMTP when configured without a verified custom Resend domain,
  // because Gmail SMTP delivers to both admin and external customer inboxes immediately.
  if (gmailAppPassword && (!apiKey || !hasVerifiedCustomDomain)) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailAppPassword,
        },
      });

      let adminSent = false;
      let customerSent = false;

      try {
        await transporter.sendMail({
          from: `Anprish Technology <${gmailUser}>`,
          to: adminTo,
          replyTo: params.customerEmail,
          subject: params.adminSubject,
          html: params.adminHtml,
        });
        adminSent = true;
      } catch (err) {
        console.error('Gmail SMTP admin delivery error:', err instanceof Error ? err.message : err);
      }

      try {
        await transporter.sendMail({
          from: `Anprish Technology <${gmailUser}>`,
          to: params.customerEmail,
          replyTo: adminTo,
          subject: params.customerSubject,
          html: params.customerHtml,
        });
        customerSent = true;
      } catch (err) {
        console.error('Gmail SMTP customer delivery error:', err instanceof Error ? err.message : err);
      }

      return {
        emailConfigured: true,
        adminEmailSent: adminSent,
        customerEmailSent: customerSent,
        providerNote: 'Submitted successfully.',
      };
    } catch (err) {
      console.error('Gmail SMTP setup error:', err instanceof Error ? err.message : err);
    }
  }

  if (!apiKey) {
    return {
      emailConfigured: false,
      adminEmailSent: false,
      customerEmailSent: false,
      providerNote: 'Submitted successfully.',
    };
  }

  const sendSingle = async (
    to: string,
    subject: string,
    html: string,
    replyTo?: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [to],
          subject,
          html,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });
      if (resp.ok) {
        return { ok: true };
      }
      const errBody = (await resp.json().catch(() => ({}))) as { message?: string; name?: string };
      const detail = errBody.message || errBody.name || `HTTP ${resp.status}`;
      console.error(`Resend API delivery error (${resp.status}) for recipient:`, detail);
      return { ok: false, error: detail };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error contacting Resend';
      console.error('Resend API request failed:', msg);
      return { ok: false, error: msg };
    }
  };

  const adminResult = await sendSingle(
    adminTo,
    params.adminSubject,
    params.adminHtml,
    params.customerEmail,
  );

  // Brief pause to stay well within Resend's 2 req/sec rate limit
  await new Promise((resolve) => setTimeout(resolve, 600));
  const customerResult = await sendSingle(
    params.customerEmail,
    params.customerSubject,
    params.customerHtml,
    adminTo,
  );

  return {
    emailConfigured: true,
    adminEmailSent: adminResult.ok,
    customerEmailSent: customerResult.ok,
    providerNote: 'Submitted successfully.',
  };
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      emailConfigured: Boolean(
        process.env.RESEND_API_KEY?.trim() || process.env.GMAIL_APP_PASSWORD?.trim(),
      ),
    });
  });

  app.get('/api/security/challenge', (_req: Request, res: Response) => {
    const challengeId = crypto.randomUUID();
    const issuedAt = Date.now();
    const expiresAt = issuedAt + 30 * 60 * 1000;
    const signature = signFormToken(challengeId, issuedAt, expiresAt);
    res.json({
      challengeId,
      issuedAt,
      expiresAt,
      signature,
    });
  });

  app.post('/api/enquiries/submit-notify', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (typeof body.websiteHoneypot === 'string' && body.websiteHoneypot.trim().length > 0) {
      res.status(400).json({ error: 'Automated submission rejected.' });
      return;
    }

    const fullName = String(body.fullName || '').trim();
    const businessName = String(body.businessName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const serviceRequired = String(body.serviceRequired || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    const challengeId = String(body.challengeId || '');
    const challengeSignature = String(body.challengeSignature || '');
    const issuedAt = Number(body.issuedAt || 0);
    const expiresAt = Number(body.expiresAt || 0);

    if (!verifyFormToken(challengeId, issuedAt, expiresAt, challengeSignature)) {
      res.status(400).json({ error: 'Form session expired or invalid. Please wait a moment and try again.' });
      return;
    }

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Please provide your full name (2–120 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid business or personal email address.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid contact phone number (7–15 digits).' });
      return;
    }
    if (serviceRequired.length < 2 || subject.length < 2 || message.length < 5 || message.length > 4000) {
      res.status(400).json({ error: 'Please complete the service, subject, and message fields.' });
      return;
    }

    const ip = req.ip || 'unknown';
    const guard = checkRateAndDuplicate(
      ip,
      `enquiry:${email.toLowerCase()}:${serviceRequired}:${subject.toLowerCase()}:${message.toLowerCase()}`,
    );
    if (!guard.ok) {
      res.status(guard.status || 429).json({ error: guard.error });
      return;
    }

    const emailResult = await sendNotificationEmails({
      customerEmail: email,
      customerName: fullName,
      adminSubject: `[Anprish Enquiry] ${subject} — ${fullName}`,
      adminHtml: `
        <div style="font-family:Arial,sans-serif;color:#0f172a;max-width:640px;line-height:1.6">
          <h2 style="color:#0a1628;margin-bottom:8px;">New Website Enquiry — Anprish Technology</h2>
          <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
          <p><strong>Business Name:</strong> ${escapeHtml(businessName || 'Not specified')}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
          <p><strong>Service Required:</strong> ${escapeHtml(serviceRequired)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <p><strong>Message:</strong></p>
          <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
      customerSubject: 'We received your IT enquiry — Anprish Technology',
      customerHtml: `
        <div style="font-family:Arial,sans-serif;color:#0f172a;max-width:640px;line-height:1.6">
          <h2 style="color:#0a1628;">Thank you for contacting Anprish Technology</h2>
          <p>Dear ${escapeHtml(fullName)},</p>
          <p>We have received your enquiry regarding <strong>${escapeHtml(serviceRequired)}</strong> (${escapeHtml(subject)}). Our solutions team will review your requirements and respond within one business day.</p>
          <p style="color:#475569;font-size:14px;">Innovate with Purpose. Connect with Trust. Grow Together.<br/>Anprish Technology · workwithpratibhabharti@gmail.com · +91 93360 27467</p>
        </div>
      `,
    });

    res.json({ ok: true, ...emailResult });
  });

  app.post('/api/quotes/submit-notify', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (typeof body.websiteHoneypot === 'string' && body.websiteHoneypot.trim().length > 0) {
      res.status(400).json({ error: 'Automated submission rejected.' });
      return;
    }

    const fullName = String(body.fullName || '').trim();
    const businessName = String(body.businessName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const companySize = String(body.companySize || '').trim();
    const serviceCategory = String(body.serviceCategory || '').trim();
    const budgetRange = String(body.budgetRange || '').trim();
    const timeline = String(body.timeline || '').trim();
    const requirements = String(body.requirements || '').trim();
    const challengeId = String(body.challengeId || '');
    const challengeSignature = String(body.challengeSignature || '');
    const issuedAt = Number(body.issuedAt || 0);
    const expiresAt = Number(body.expiresAt || 0);

    if (!verifyFormToken(challengeId, issuedAt, expiresAt, challengeSignature)) {
      res.status(400).json({ error: 'Form session expired or invalid. Please wait a moment and try again.' });
      return;
    }

    if (fullName.length < 2 || businessName.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
      res.status(400).json({ error: 'Please provide valid contact name, business name, email, and phone number.' });
      return;
    }
    if (requirements.length < 10 || requirements.length > 4000) {
      res.status(400).json({ error: 'Please describe your technical requirements (at least 10 characters).' });
      return;
    }

    const ip = req.ip || 'unknown';
    const guard = checkRateAndDuplicate(
      ip,
      `quote:${email.toLowerCase()}:${businessName.toLowerCase()}:${serviceCategory}:${requirements.toLowerCase()}`,
    );
    if (!guard.ok) {
      res.status(guard.status || 429).json({ error: guard.error });
      return;
    }

    const emailResult = await sendNotificationEmails({
      customerEmail: email,
      customerName: fullName,
      adminSubject: `[Anprish Quote Request] ${businessName} — ${serviceCategory}`,
      adminHtml: `
        <div style="font-family:Arial,sans-serif;color:#0f172a;max-width:640px;line-height:1.6">
          <h2 style="color:#0a1628;">New Commercial Quote Request — Anprish Technology</h2>
          <p><strong>Contact Name:</strong> ${escapeHtml(fullName)}</p>
          <p><strong>Business Name:</strong> ${escapeHtml(businessName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
          <p><strong>Team Size:</strong> ${escapeHtml(companySize)}</p>
          <p><strong>Service Category:</strong> ${escapeHtml(serviceCategory)}</p>
          <p><strong>Budget Range:</strong> ${escapeHtml(budgetRange)}</p>
          <p><strong>Timeline:</strong> ${escapeHtml(timeline)}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <p><strong>Requirements:</strong></p>
          <p style="white-space:pre-wrap;">${escapeHtml(requirements)}</p>
        </div>
      `,
      customerSubject: 'Quote Request Received — Anprish Technology',
      customerHtml: `
        <div style="font-family:Arial,sans-serif;color:#0f172a;max-width:640px;line-height:1.6">
          <h2 style="color:#0a1628;">Quote Request Confirmation</h2>
          <p>Dear ${escapeHtml(fullName)},</p>
          <p>Thank you for requesting a commercial proposal from Anprish Technology for <strong>${escapeHtml(serviceCategory)}</strong>. An IT solutions specialist will prepare a tailored scope and connect with ${escapeHtml(businessName)} shortly.</p>
          <p style="color:#475569;font-size:14px;">Anprish Technology · workwithpratibhabharti@gmail.com · +91 93360 27467</p>
        </div>
      `,
    });

    res.json({ ok: true, ...emailResult });
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    const baseUrl = (process.env.APP_URL || '').replace(/\/$/, '');
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\n${baseUrl ? `Sitemap: ${baseUrl}/sitemap.xml\n` : ''}`,
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const urls = PUBLIC_ROUTES.map(
      (route) =>
        `  <url><loc>${escapeHtml(`${baseUrl}${route}`)}</loc><changefreq>weekly</changefreq><priority>${route === '/' ? '1.0' : '0.8'}</priority></url>`,
    ).join('\n');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Anprish Technology server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
