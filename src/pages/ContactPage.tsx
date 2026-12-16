import { ArrowUpRight, Check, Clock, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageCta } from '@/components/ui/PageCta';
import { PageHero } from '@/components/ui/PageHero';
import { CONTACT_EMAIL, CONTACT_PHONES, contactWhatsApp, INTERESTED_SERVICES, LINKEDIN_URL } from '@/data/site';

const configuredFormUrl = import.meta.env.VITE_CONTACT_FORM_URL?.trim();
const defaultFormUrl = import.meta.env.PROD && import.meta.env.VITE_VERCEL_ENV !== 'preview'
  ? `https://formsubmit.co/ajax/${CONTACT_EMAIL}`
  : undefined;
const formUrl = configuredFormUrl || defaultFormUrl;
const useFormSubmit = formUrl === defaultFormUrl && Boolean(defaultFormUrl);

const nextSteps = [
  {
    title: 'Brief review (within 48 hours)',
    detail: 'I review your company, website, and the marketing goal you shared.',
  },
  {
    title: 'Focused discovery call',
    detail: 'We align on priorities, channel opportunities, and practical constraints.',
  },
  {
    title: 'Clear action roadmap',
    detail: 'You get a structured plan outlining what to fix first and how we measure success.',
  },
] as const;

export function ContactPage({ audit = false }: { audit?: boolean }) {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || (audit ? 'Marketing & Technical Audit' : '');

  const [service, setService] = useState(initialService);
  const [draft, setDraft] = useState('');
  const [mailtoHref, setMailtoHref] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  async function copyText(text: string, onDone: () => void) {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const company = String(data.get('company') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const selectedService = String(data.get('service') ?? '').trim();
    const website = String(data.get('website') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();

    const formattedBrief = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${company}`,
      `Phone: ${phone}`,
      `Interested Service: ${selectedService}`,
      website ? `Website: ${website}` : null,
      '',
      'Project Details:',
      message,
    ].filter((line) => line !== null).join('\n');

    setStatus('');
    const requestType = audit ? 'Free Audit Request' : 'Project Inquiry';
    const subject = encodeURIComponent(`${requestType}: ${selectedService || 'Digital Marketing'} — ${company || name}`);
    const body = encodeURIComponent(formattedBrief);
    setMailtoHref(`mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`);

    if (!formUrl) {
      setDraft(formattedBrief);
      setStatus('Your project brief is ready! Click "Send via Email" below or copy it directly.');
      return;
    }

    setSending(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      let submission: BodyInit = data;
      if (useFormSubmit) {
        data.set('_subject', `Portfolio: ${requestType}`);
        data.set('_url', new URL(audit ? '/book-audit' : '/contact', window.location.origin).href);
        const fields = new URLSearchParams();
        for (const [name, value] of data) {
          if (typeof value === 'string') fields.append(name, value);
        }
        submission = fields;
      }

      const response = await fetch(formUrl, {
        method: 'POST',
        body: submission,
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Submission failed');
      if (useFormSubmit) {
        const result = await response.json();
        if (result.success !== true && result.success !== 'true') throw new Error('Submission was not accepted');
      }
      form.reset();
      setService(audit ? 'Marketing & Technical Audit' : '');
      setDraft('');
      setStatus('Thank you! Your project brief has been sent. I’ll reply within 24 hours.');
    } catch {
      setDraft(formattedBrief);
      setStatus(`Could not send automatically. Use "Send via Email" to mail ${CONTACT_EMAIL} directly.`);
    } finally {
      window.clearTimeout(timeout);
      setSending(false);
    }
  }

  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label={audit ? 'Free Marketing Audit' : 'Contact'}
          title={audit ? <>Request a free <em>marketing audit.</em></> : <>Let’s discuss <em>your marketing project.</em></>}
          description={
            audit
              ? 'Share your website and the issue you want reviewed. I’ll suggest what to prioritise across search visibility, tracking, and enquiries.'
              : 'Share your goals for SEO, social media, or paid campaigns. I typically reply within 24 business hours.'
          }
        />

        <div className="contact-layout">
          <section className="contact-form-card" aria-labelledby="contact-form-heading">
            <div className="contact-form-header">
              <p className="editorial-label">Project brief</p>
              <h2 id="contact-form-heading">{audit ? 'Audit details' : 'Tell me about your project'}</h2>
              <p>Fill in the details below so I can come prepared with practical recommendations.</p>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-name">Your Name <span>*</span></label>
                  <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="e.g. Aarav Shrestha" required />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-email">Email Address <span>*</span></label>
                  <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
                </div>
              </div>

              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-company">Your Company Name <span>*</span></label>
                  <input id="contact-company" name="company" type="text" autoComplete="organization" placeholder="e.g. Acme Digital Pvt. Ltd." required />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-phone">Phone Number <span>*</span></label>
                  <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="e.g. +977 98XXXXXXXX" required />
                </div>
              </div>

              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-service">Interested Service <span>*</span></label>
                  <select
                    id="contact-service"
                    name="service"
                    value={service}
                    onChange={(event) => setService(event.target.value)}
                    required
                  >
                    <option value="" disabled>Select a service…</option>
                    {INTERESTED_SERVICES.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-website">Website URL (Optional)</label>
                  <input id="contact-website" name="website" type="url" placeholder="https://yourcompany.com" />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">What would you like to improve? <span>*</span></label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="Share your current goals, what you’ve already tried, and your target timeline…"
                  required
                />
              </div>

              <div className="contact-submit-row">
                <button className="contact-submit-btn" type="submit" disabled={sending}>
                  <Send size={16} aria-hidden />
                  <span>{sending ? 'Sending brief…' : formUrl ? 'Send project brief' : 'Prepare & send brief'}</span>
                </button>
                <span className="contact-note">No obligation · Direct response from Madhyam</span>
              </div>
            </form>

            {status && <p className="contact-status" role="status" style={{ marginTop: 18 }}>{status}</p>}

            {draft && (
              <div className="contact-draft-box">
                <p className="editorial-label">Formatted brief ready to send</p>
                <textarea value={draft} rows={7} readOnly onFocus={(event) => event.currentTarget.select()} aria-label="Prepared project brief" />
                <div className="contact-draft-actions">
                  {mailtoHref && (
                    <a className="editorial-button" href={mailtoHref}>
                      <Mail size={16} aria-hidden /> Send via Email
                    </a>
                  )}
                  <button
                    type="button"
                    className="work-filter-pill"
                    onClick={() => copyText(draft, () => {
                      setCopiedDraft(true);
                      window.setTimeout(() => setCopiedDraft(false), 2200);
                    })}
                  >
                    {copiedDraft ? <><Check size={15} aria-hidden style={{ marginRight: 6 }} /> Copied!</> : <><Copy size={15} aria-hidden style={{ marginRight: 6 }} /> Copy brief</>}
                  </button>
                  <a className="work-filter-pill" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                    LinkedIn <ArrowUpRight size={15} aria-hidden style={{ marginLeft: 4 }} />
                  </a>
                </div>
              </div>
            )}
          </section>

          <aside className="contact-sidebar" aria-label="Direct contact channels">
            <div className="contact-info-card">
              <p className="editorial-label">Direct channels</p>
              <h2>Reach out directly</h2>
              <div className="contact-channel-list">
                <div className="contact-channel-item">
                  <span className="contact-channel-icon" aria-hidden="true"><Mail size={18} /></span>
                  <div className="contact-channel-text">
                    <span>Email</span>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                  </div>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    onClick={() => copyText(CONTACT_EMAIL, () => {
                      setCopiedEmail(true);
                      window.setTimeout(() => setCopiedEmail(false), 2000);
                    })}
                  >
                    {copiedEmail ? <><Check size={13} aria-hidden /> Copied</> : <><Copy size={13} aria-hidden /> Copy</>}
                  </button>
                </div>

                <div className="contact-channel-item">
                  <span className="contact-channel-icon" aria-hidden="true"><Phone size={18} /></span>
                  <div className="contact-channel-text">
                    <span>Phone</span>
                    <div>
                      {CONTACT_PHONES.map((phone, index) => (
                        <span key={phone.display}>
                          <a href={phone.href}>{phone.display}</a>
                          {index < CONTACT_PHONES.length - 1 && ' / '}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="contact-channel-item">
                  <span className="contact-channel-icon" aria-hidden="true"><MapPin size={18} /></span>
                  <div className="contact-channel-text">
                    <span>Location</span>
                    <strong>Lalitpur</strong>
                  </div>
                </div>

                <div className="contact-channel-item">
                  <span className="contact-channel-icon" aria-hidden="true"><Clock size={18} /></span>
                  <div className="contact-channel-text">
                    <span>Typical Response</span>
                    <strong>Within 24 business hours</strong>
                  </div>
                </div>
              </div>

              <div className="about-direct-strip" style={{ paddingTop: 4 }}>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                  Message on LinkedIn <ArrowUpRight size={15} aria-hidden />
                </a>
                {contactWhatsApp && (
                  <a href={contactWhatsApp} target="_blank" rel="noopener noreferrer">
                    Chat on WhatsApp <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
              </div>
            </div>

            <div className="contact-info-card">
              <p className="editorial-label">Process</p>
              <h2>What happens next</h2>
              <ol className="contact-next-steps">
                {nextSteps.map((step, index) => (
                  <li key={step.title}>
                    <span className="contact-step-num">0{index + 1}</span>
                    <div>
                      <strong>{step.title}</strong>
                      <p>{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        <PageCta
          variant="dark"
          eyebrow="Explore first"
          title={<>Want to see <em>how I work</em> before we talk?</>}
          description="Browse real case studies across organic search, cross-market campaigns, and education admissions."
          primary={{ label: 'View selected work', to: '/work' }}
          secondary={{ label: 'Explore services', to: '/services' }}
        />
      </div>
    </div>
  );
}
