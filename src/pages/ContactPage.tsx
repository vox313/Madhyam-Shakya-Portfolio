import { ArrowUpRight, Check, Clock, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageCta } from '@/components/ui/PageCta';
import { PageHero } from '@/components/ui/PageHero';
import { CONTACT_LIMITS, CONTACT_SERVICES, getContactService } from '@/data/contact.js';
import { CONTACT_EMAIL, CONTACT_PHONES, contactWhatsApp, LINKEDIN_URL } from '@/data/site';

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
  const requestedService = searchParams.get('service');
  const initialService = audit ? 'audit' : getContactService(requestedService)?.id ?? '';

  return <ContactForm key={`${audit}:${initialService}`} audit={audit} initialService={initialService} />;
}

function ContactForm({ audit, initialService }: { audit: boolean; initialService: string }) {
  const [service, setService] = useState('');
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setService(initialService);
  }, [initialService]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set('kind', audit ? 'audit' : 'enquiry');
    setStatus(null);
    setSending(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(data)),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setStatus({ kind: 'error', message: result.message || 'Your message could not be sent. Please try again.' });
        return;
      }
      form.reset();
      setService(initialService);
      setStatus({
        kind: 'success',
        message: audit ? 'Your audit request was sent. I’ll reply by email.' : 'Your message was sent. I’ll reply by email.',
      });
    } catch {
      setStatus({ kind: 'error', message: 'We couldn’t confirm delivery. Your details are still here. Please try again shortly.' });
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
          action={{ label: audit ? 'Start my audit request' : 'Start my project brief', to: '#project-brief' }}
        />

        <div className="contact-layout">
          <section className="contact-form-card" id="project-brief" tabIndex={-1} aria-labelledby="contact-form-heading">
            <div className="contact-form-header">
              <p className="editorial-label">Project brief</p>
              <h2 id="contact-form-heading">{audit ? 'Audit details' : 'Tell me about your project'}</h2>
              <p>Fields marked with <span className="contact-required">*</span> are required.</p>
            </div>

            <form className="contact-form" action="/api/contact" method="post" onSubmit={handleSubmit}>
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-name">Your name <span className="contact-required" aria-hidden="true">*</span></label>
                  <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={CONTACT_LIMITS.name} required />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-email">Email address <span className="contact-required" aria-hidden="true">*</span></label>
                  <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={CONTACT_LIMITS.email} required />
                </div>
              </div>

              {audit ? (
                <div className="contact-field">
                  <label htmlFor="contact-website">Website <span className="contact-optional">(optional)</span></label>
                  <input id="contact-website" name="website" type="url" autoComplete="url" placeholder="https://example.com" maxLength={CONTACT_LIMITS.website} />
                </div>
              ) : (
                <fieldset className="contact-service-picker">
                  <legend>What do you need help with? <span className="contact-required" aria-hidden="true">*</span></legend>
                  <div className="contact-service-options">
                    {CONTACT_SERVICES.map(({ id, label }) => (
                      <label className="contact-service-option" key={id}>
                        <input type="radio" name="service" value={id} checked={id === service} onChange={() => setService(id)} required />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="contact-field">
                <label htmlFor="contact-message">What would you like to improve? <span className="contact-required" aria-hidden="true">*</span></label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  placeholder={audit ? 'What would you like me to review first?' : 'Tell me what you’re working on and what you’d like to achieve.'}
                  maxLength={CONTACT_LIMITS.message}
                  required
                />
              </div>

              <details className="contact-extra" onInvalid={(event) => { event.currentTarget.open = true; }}>
                <summary>{audit ? 'Add a company or phone number' : 'Add company, website or phone details'} <span className="contact-optional">(optional)</span></summary>
                <div className="contact-form-row">
                  <div className="contact-field">
                    <label htmlFor="contact-company">Company</label>
                    <input id="contact-company" name="company" autoComplete="organization" maxLength={CONTACT_LIMITS.company} />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-phone">Phone number</label>
                    <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={CONTACT_LIMITS.phone} />
                  </div>
                  {!audit && (
                    <div className="contact-field">
                      <label htmlFor="contact-website">Website</label>
                      <input id="contact-website" name="website" type="url" autoComplete="url" placeholder="https://example.com" maxLength={CONTACT_LIMITS.website} />
                    </div>
                  )}
                </div>
              </details>
              <div hidden>
                <label htmlFor="contact-nickname">Leave this field empty</label>
                <input id="contact-nickname" name="nickname" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="contact-submit-row">
                <button className="contact-submit-btn" type="submit" disabled={sending}>
                  <Send size={16} aria-hidden />
                  <span>{sending ? 'Sending…' : audit ? 'Send audit request' : 'Send message'}</span>
                </button>
                <span className="contact-note">No obligation · Direct response from Madhyam</span>
              </div>
            </form>

            {status && (
              <p className="contact-status" data-kind={status.kind} role={status.kind === 'error' ? 'alert' : 'status'}>
                {status.message}
              </p>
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
                    onClick={copyEmail}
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
