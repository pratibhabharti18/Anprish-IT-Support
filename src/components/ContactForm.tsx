import React, { useCallback, useEffect, useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, AlertCircle, RefreshCw, Send } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import { FIELD_LIMITS } from '../types/cms';

interface ChallengeData {
  challengeId: string;
  question: string;
  expiresAt: number;
  signature: string;
}

interface ContactFormProps {
  defaultService?: string;
  sourcePage?: string;
  compact?: boolean;
}

const SERVICE_OPTIONS = [
  'IT Support Services',
  'Managed IT Services',
  'Remote IT Support',
  'On-Site IT Support',
  'Network and Infrastructure',
  'Server Management',
  'Cybersecurity Solutions',
  'Microsoft 365 Support',
  'Cloud Solutions',
  'Website Development',
  'Custom Software Development',
  'Digital Marketing',
  'IT AMC and Maintenance',
];

export function ContactForm({
  defaultService = 'IT Support Services',
  sourcePage = '/contact',
  compact = false,
}: ContactFormProps) {
  const { trackEvent } = useApp();
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceRequired, setServiceRequired] = useState(defaultService);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challenge, setChallenge] = useState<ChallengeData | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    emailSent: boolean;
    note: string;
  } | null>(null);
  const lastSubmittedHashRef = useRef<string>('');

  const fetchChallenge = useCallback(async () => {
    try {
      const resp = await fetch('/api/security/challenge');
      if (resp.ok) {
        const data = (await resp.json()) as ChallengeData;
        setChallenge(data);
        setChallengeAnswer('');
      }
    } catch {
      // Handled gracefully on submit if network is unreachable
    }
  }, []);

  useEffect(() => {
    void fetchChallenge();
  }, [fetchChallenge]);

  useEffect(() => {
    setServiceRequired(defaultService);
  }, [defaultService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessInfo(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > FIELD_LIMITS.fullNameMax) {
      setErrorMsg('Please enter your full name (2 to 120 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    const phoneDigits = trimmedPhone.replace(/[^\d]/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setErrorMsg('Please enter a valid phone number (7 to 15 digits).');
      return;
    }
    if (trimmedSubject.length < 2 || trimmedMessage.length < 5) {
      setErrorMsg('Please enter a clear subject and enquiry message.');
      return;
    }
    if (!challenge || !challengeAnswer.trim()) {
      setErrorMsg('Please answer the security verification question.');
      return;
    }

    const dedupeSig = `${trimmedEmail.toLowerCase()}|${serviceRequired}|${trimmedSubject.toLowerCase()}|${trimmedMessage.toLowerCase()}`;
    if (lastSubmittedHashRef.current === dedupeSig) {
      setErrorMsg('This enquiry was just submitted. Please wait before submitting an identical message.');
      return;
    }

    setLoading(true);
    try {
      const apiResp = await fetch('/api/enquiries/submit-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          businessName: businessName.trim().slice(0, FIELD_LIMITS.businessNameMax),
          email: trimmedEmail.slice(0, FIELD_LIMITS.emailMax),
          phone: trimmedPhone.slice(0, FIELD_LIMITS.phoneMax),
          serviceRequired,
          subject: trimmedSubject.slice(0, FIELD_LIMITS.subjectMax),
          message: trimmedMessage.slice(0, FIELD_LIMITS.messageMax),
          websiteHoneypot,
          challengeId: challenge.challengeId,
          challengeAnswer: challengeAnswer.trim(),
          challengeSignature: challenge.signature,
          expiresAt: challenge.expiresAt,
        }),
      });

      const apiJson = (await apiResp.json()) as {
        ok?: boolean;
        error?: string;
        emailConfigured?: boolean;
        adminEmailSent?: boolean;
        customerEmailSent?: boolean;
        providerNote?: string;
      };

      if (!apiResp.ok || !apiJson.ok) {
        setErrorMsg(apiJson.error || 'Submission validation failed. Please review your entries.');
        void fetchChallenge();
        return;
      }

      const emailSent = Boolean(apiJson.adminEmailSent || apiJson.customerEmailSent);

      await addDoc(collection(db, 'enquiries'), {
        fullName: trimmedName.slice(0, FIELD_LIMITS.fullNameMax),
        businessName: businessName.trim().slice(0, FIELD_LIMITS.businessNameMax),
        email: trimmedEmail.slice(0, FIELD_LIMITS.emailMax),
        phone: trimmedPhone.slice(0, FIELD_LIMITS.phoneMax),
        serviceRequired: serviceRequired.slice(0, 120),
        subject: trimmedSubject.slice(0, FIELD_LIMITS.subjectMax),
        message: trimmedMessage.slice(0, FIELD_LIMITS.messageMax),
        sourcePage: sourcePage.slice(0, 120),
        status: 'new',
        notes: '',
        emailNotificationSent: emailSent,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      lastSubmittedHashRef.current = dedupeSig;
      trackEvent(sourcePage, document.title, 'enquiry_submit');

      setSuccessInfo({
        emailSent,
        note: apiJson.emailConfigured
          ? emailSent
            ? 'Your enquiry is saved and confirmation emails have been sent.'
            : 'Your enquiry is saved in our system. Email delivery is awaiting domain verification.'
          : 'Your enquiry is securely saved in our database. Our team will review it in the Operations Console.',
      });

      setFullName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      void fetchChallenge();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry right now. Please try again or contact us via WhatsApp.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Hidden honeypot against automated bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="websiteHoneypot">Website</label>
        <input
          id="websiteHoneypot"
          name="websiteHoneypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHoneypot}
          onChange={(e) => setWebsiteHoneypot(e.target.value)}
        />
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="cf-fullName" className="block text-sm font-medium text-slate-800 mb-1.5">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="cf-fullName"
            type="text"
            required
            maxLength={FIELD_LIMITS.fullNameMax}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Rajesh Verma"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div>
          <label htmlFor="cf-businessName" className="block text-sm font-medium text-slate-800 mb-1.5">
            Business Name
          </label>
          <input
            id="cf-businessName"
            type="text"
            maxLength={FIELD_LIMITS.businessNameMax}
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Your company or organization"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="cf-email" className="block text-sm font-medium text-slate-800 mb-1.5">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="cf-email"
            type="email"
            required
            maxLength={FIELD_LIMITS.emailMax}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div>
          <label htmlFor="cf-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
            Phone Number <span className="text-red-600">*</span>
          </label>
          <input
            id="cf-phone"
            type="tel"
            required
            maxLength={FIELD_LIMITS.phoneMax}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="cf-service" className="block text-sm font-medium text-slate-800 mb-1.5">
            Service Required <span className="text-red-600">*</span>
          </label>
          <select
            id="cf-service"
            value={serviceRequired}
            onChange={(e) => setServiceRequired(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cf-subject" className="block text-sm font-medium text-slate-800 mb-1.5">
            Subject <span className="text-red-600">*</span>
          </label>
          <input
            id="cf-subject"
            type="text"
            required
            maxLength={FIELD_LIMITS.subjectMax}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your requirement"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className="block text-sm font-medium text-slate-800 mb-1.5">
          Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="cf-message"
          rows={compact ? 3 : 4}
          required
          maxLength={FIELD_LIMITS.messageMax}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your team size, IT environment, or support needs..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        />
      </div>

      {/* Anti-bot verification challenge */}
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-800">
            {challenge ? challenge.question : 'Loading security check...'}
          </span>
          <button
            type="button"
            onClick={() => void fetchChallenge()}
            aria-label="Refresh security challenge"
            className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <input
          type="text"
          inputMode="numeric"
          required
          aria-label="Security verification answer"
          value={challengeAnswer}
          onChange={(e) => setChallengeAnswer(e.target.value)}
          placeholder="Enter answer"
          className="w-full sm:w-36 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successInfo && (
        <div
          role="status"
          className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Enquiry Submitted Successfully</p>
            <p className="mt-0.5 text-emerald-800">{successInfo.note}</p>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <Send className="w-4 h-4" />
        <span>{loading ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
      </button>
    </form>
  );
}
