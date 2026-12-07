import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, CONTACT_PHONES, contactWhatsApp, FOOTER_EXPLORE_LINKS, LINKEDIN_URL, SITE_CONFIG } from '@/data/site';
import { BrandMark } from '@/components/ui/BrandMark';
import valley from '@/assets/images/footer-valley.webp';

export function Footer() {
  return (
    <footer className="editorial-footer" id="site-footer" tabIndex={-1} aria-labelledby="footer-heading">
      <div className="editorial-container editorial-footer-contact">
        <div className="editorial-footer-identity">
          <h2 id="footer-heading">Let’s connect.</h2>
          <Link className="editorial-wordmark" to="/"><BrandMark />{SITE_CONFIG.fullName}</Link>
          <p>{SITE_CONFIG.role} · {SITE_CONFIG.location}</p>
          <div className="editorial-footer-direct" aria-label="Direct contact details">
            <a href={`mailto:${CONTACT_EMAIL}`} className="editorial-footer-direct-link">
              <Mail size={15} aria-hidden />
              <span>{CONTACT_EMAIL}</span>
            </a>
            <span className="editorial-footer-sep" aria-hidden="true">|</span>
            <div className="editorial-footer-phones">
              <Phone size={15} aria-hidden />
              {CONTACT_PHONES.map((phone, idx) => (
                <span key={phone.display} className="editorial-footer-phone-item">
                  <a href={phone.href}>{phone.display}</a>
                  {idx < CONTACT_PHONES.length - 1 && <span aria-hidden="true"> / </span>}
                </span>
              ))}
            </div>
          </div>
          <div className="editorial-footer-social">
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight aria-hidden size={16} /></a>
            {contactWhatsApp && <a href={contactWhatsApp} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight aria-hidden size={16} /></a>}
            <Link to="/book-audit">Free Audit <ArrowUpRight aria-hidden size={16} /></Link>
          </div>
        </div>
        <Link className="editorial-footer-action" to="/contact">Get in touch <ArrowUpRight aria-hidden size={19} /></Link>
      </div>
      <div className="editorial-footer-landscape" aria-hidden="true">
        <span />
        <img src={valley} width={1500} height={578} alt="Kathmandu valley mountain silhouette illustration" loading="lazy" decoding="async" />
      </div>
      <div className="editorial-container editorial-footer-bar">
        <p className="editorial-copyright">© {SITE_CONFIG.copyrightYear} {SITE_CONFIG.fullName}</p>
        <nav aria-label="Footer">
          {FOOTER_EXPLORE_LINKS.map(({ label, to }) => <Link key={to} to={to}>{label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
