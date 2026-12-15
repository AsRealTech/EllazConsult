import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin, Youtube, Music2, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '@/lib/store';
import { Logo } from './Navbar';

export default function Footer() {
  const s = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-950 text-ink-300">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 text-sm leading-relaxed text-ink-400">
              Helping Nigerian entrepreneurs register, comply, and grow. Professional CAC
              registration assistance with transparent pricing and real support.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { href: s.facebook_url, Icon: Facebook, label: 'Facebook' },
                { href: s.instagram_url, Icon: Instagram, label: 'Instagram' },
                { href: s.twitter_url, Icon: Twitter, label: 'X (Twitter)' },
                { href: s.linkedin_url, Icon: Linkedin, label: 'LinkedIn' },
                { href: s.youtube_url, Icon: Youtube, label: 'YouTube' },
                { href: s.tiktok_url, Icon: Music2, label: 'TikTok' },
              ]
                .filter((i) => i.href)
                .map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-800 text-ink-300 transition-colors hover:bg-brand-700 hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-white transition-colors" to="/services/business-name-registration">Business Name Registration</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/services/ltd-registration">LTD Registration</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/services/name-search-reservation">Name Search &amp; Reservation</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/services/annual-returns-filing">Annual Returns Filing</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/services">All Services</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-white transition-colors" to="/about">About Us</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/learning-hub">Learning Hub</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/videos">CAC in 60 Seconds</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/faq">FAQ</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/track">Track Application</Link></li>
              <li><Link className="hover:text-white transition-colors" to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Get in Touch</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${s.contact_email}`} className="hover:text-white transition-colors">{s.contact_email}</a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`tel:${s.contact_phone.replace(/\s/g, '')}`} className="hover:text-white transition-colors">{s.contact_phone}</a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{s.office_address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-ink-800 pt-6">
          <p className="text-xs leading-relaxed text-ink-500">
            Disclaimer: Ellazconsult CAC Agents is an independent registration agency and is not
            affiliated with, endorsed by, or acting on behalf of the Corporate Affairs Commission
            (CAC). CAC procedures, fees, and requirements may change without notice. Always verify
            current information with the official CAC portal at www.cac.gov.ng.
          </p>
          <div className="mt-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-ink-500">© {year} {s.site_name}. All rights reserved.</p>
            <div className="flex gap-5 text-xs">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
