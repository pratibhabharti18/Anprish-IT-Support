import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

export const config = {
  path: '/api/*',
};

function getSigningSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) return configured;
  const seed =
    process.env.RESEND_API_KEY?.trim() ||
    process.env.GMAIL_APP_PASSWORD?.trim() ||
    'anprish-netlify-form-token-v1';
  return crypto.createHash('sha256').update(seed).digest('hex');
}

function signFormToken(challengeId: string, issuedAt: number, expiresAt: number): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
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
  if (now > expiresAt || now - issuedAt < 500) return false;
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

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function sendNotificationEmails(params: {
  customerEmail: string;
  customerName: string;
  adminSubject: string;
  adminHtml: string;
  customerSubject: string;
  customerHtml: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim().replace(/^["']|["']$/g, '');
  const gmailUser =
    process.env.GMAIL_USER?.trim().replace(/^["']|["']$/g, '') ||
    'workwithpratibhabharti@gmail.com';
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
  ): Promise<{ ok: boolean }> => {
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
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        console.error(`Resend API delivery error (${resp.status}):`, errBody);
      }
      return { ok: resp.ok };
    } catch (err) {
      console.error('Resend API request failed:', err instanceof Error ? err.message : err);
      return { ok: false };
    }
  };

  const adminResult = await sendSingle(
    adminTo,
    params.adminSubject,
    params.adminHtml,
    params.customerEmail,
  );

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

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/\.netlify\/functions\/api/, '/api');

  if (req.method === 'GET' && route === '/api/health') {
    return jsonResponse({
      status: 'ok',
      emailConfigured: Boolean(
        process.env.RESEND_API_KEY?.trim() || process.env.GMAIL_APP_PASSWORD?.trim(),
      ),
    });
  }

  if (req.method === 'GET' && route === '/api/security/challenge') {
    const challengeId = crypto.randomUUID();
    const issuedAt = Date.now();
    const expiresAt = issuedAt + 30 * 60 * 1000;
    const signature = signFormToken(challengeId, issuedAt, expiresAt);
    return jsonResponse({ challengeId, issuedAt, expiresAt, signature });
  }

  if (req.method === 'POST' && route === '/api/enquiries/submit-notify') {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.websiteHoneypot === 'string' && body.websiteHoneypot.trim().length > 0) {
      return jsonResponse({ error: 'Automated submission rejected.' }, 400);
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
      return jsonResponse({ error: 'Form session expired or invalid. Please try again.' }, 400);
    }
    if (fullName.length < 2 || fullName.length > 120) {
      return jsonResponse({ error: 'Please provide your full name (2–120 characters).' }, 400);
    }
    if (!isValidEmail(email)) {
      return jsonResponse({ error: 'Please enter a valid business or personal email address.' }, 400);
    }
    if (!isValidPhone(phone)) {
      return jsonResponse({ error: 'Please enter a valid contact phone number (7–15 digits).' }, 400);
    }
    if (serviceRequired.length < 2 || subject.length < 2 || message.length < 5 || message.length > 4000) {
      return jsonResponse({ error: 'Please complete the service, subject, and message fields.' }, 400);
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

    return jsonResponse({ ok: true, ...emailResult });
  }

  if (req.method === 'POST' && route === '/api/quotes/submit-notify') {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.websiteHoneypot === 'string' && body.websiteHoneypot.trim().length > 0) {
      return jsonResponse({ error: 'Automated submission rejected.' }, 400);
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
      return jsonResponse({ error: 'Form session expired or invalid. Please try again.' }, 400);
    }
    if (fullName.length < 2 || businessName.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
      return jsonResponse({ error: 'Please provide valid contact name, business name, email, and phone number.' }, 400);
    }
    if (requirements.length < 10 || requirements.length > 4000) {
      return jsonResponse({ error: 'Please describe your technical requirements (at least 10 characters).' }, 400);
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

    return jsonResponse({ ok: true, ...emailResult });
  }

  return jsonResponse({ error: 'Not found' }, 404);
}
