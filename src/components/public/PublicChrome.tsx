import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Shield, User } from 'lucide-react';

interface PublicHeaderProps {
  activeKey?: 'home' | 'about' | 'services' | 'specials' | 'testimonials' | 'contact' | 'none';
  onSectionNav?: (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    path: string
  ) => void;
}

const NAV_ITEMS = [
  { key: 'home', label: 'Home', sectionId: 'home', path: '/' },
  { key: 'about', label: 'About DS', sectionId: 'about', path: '/about' },
  { key: 'services', label: 'Services', sectionId: 'services', path: '/services' },
  { key: 'specials', label: 'Special Offers', sectionId: 'specials', path: '/special-offers', highlight: true },
  { key: 'testimonials', label: 'Reviews', sectionId: 'testimonials', path: '/testimonials' },
  { key: 'contact', label: 'Contact', sectionId: 'contact', path: '/contact' }
] as const;

export const PublicHeader: React.FC<PublicHeaderProps> = ({ activeKey = 'home', onSectionNav }) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    path: string
  ) => {
    setMobileMenuOpen(false);
    if (onSectionNav) {
      onSectionNav(e, sectionId, path);
      return;
    }
    e.preventDefault();
    navigate(path);
  };

  return (
    <>
      {/* STICKY HEADER */}
      <header className="sticky top-0 z-50 glass-nav border-b border-white/[0.08] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-6 lg:gap-8 h-20 md:h-24">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, 'home', '/')}
              className="flex items-center gap-3.5 group shrink-0"
            >
              <div className="relative w-11 h-11 md:w-12 md:h-12 rounded-full overflow-hidden p-0.5 border border-luxury-gold/50 group-hover:border-luxury-gold transition-colors bg-black flex items-center justify-center shadow-lg shadow-black/80 shrink-0">
                <img src="/ds_logo_circle.png" alt="DS Photography Studio Logo" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg sm:text-xl xl:text-2xl tracking-[0.12em] xl:tracking-[0.15em] font-medium uppercase text-luxury-ivory group-hover:text-luxury-gold transition-colors whitespace-nowrap leading-none">
                  DS Photography
                </span>
                <div className="flex items-center gap-1.5 mt-1 whitespace-nowrap">
                  <span className="text-[9px] uppercase tracking-[0.22em] text-luxury-gold font-sans font-bold">Trichy, Kattur</span>
                  <span className="text-[8px] text-white/30">•</span>
                  <span className="text-[9px] uppercase tracking-[0.16em] text-luxury-champagne/70 font-sans">Est. 1999 • 25 Yrs</span>
                </div>
              </div>
            </a>

            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center justify-end gap-5 xl:gap-7 text-[11px] xl:text-xs uppercase tracking-[0.14em] xl:tracking-[0.18em] font-medium text-luxury-champagne/90 shrink-0"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.key}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.sectionId, item.path)}
                  className={`whitespace-nowrap py-1.5 transition-colors border-b ${
                    'highlight' in item && item.highlight
                      ? `text-luxury-gold hover:text-luxury-goldLight inline-flex items-center gap-1.5 ${
                          activeKey === item.key ? 'border-luxury-gold' : 'border-transparent'
                        }`
                      : activeKey === item.key
                        ? 'text-luxury-gold border-luxury-gold'
                        : 'border-transparent hover:text-luxury-gold'
                  }`}
                >
                  <span>{item.label}</span>
                  {'highlight' in item && item.highlight && (
                    <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-pulse shrink-0"></span>
                  )}
                </a>
              ))}
            </nav>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-luxury-ivory hover:text-luxury-gold shrink-0"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0c0c0c] border-b border-white/10 px-6 py-8 space-y-4 text-xs uppercase tracking-widest">
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.key}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.sectionId, item.path)}
                className={`block py-1 ${
                  'highlight' in item && item.highlight ? 'text-luxury-gold' : 'hover:text-luxury-gold'
                }`}
              >
                0{idx + 1}. {item.label}
              </a>
            ))}
          </div>
        )}
      </header>
    </>
  );
};

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-[#080705] border-t border-white/10 pt-14 pb-10 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Top Brand Header */}
        <div className="flex items-center justify-between pb-6 border-b border-luxury-gold/30">
          <Link to="/" className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full overflow-hidden border border-luxury-gold/60 bg-black p-0.5 shrink-0">
              <img src="/ds_logo_circle.png" alt="DS Logo" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <span className="font-serif text-lg sm:text-xl uppercase tracking-[0.14em] text-luxury-ivory block leading-none">
                DS Photography Studio
              </span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-luxury-gold mt-1.5">
                Trichy • Kattur
              </span>
            </div>
          </Link>
        </div>

        {/* 3-Column Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 py-10 border-b border-luxury-gold/25">
          <div>
            <h3 className="text-sm font-semibold text-luxury-ivory tracking-wide mb-4">Explore</h3>
            <nav aria-label="Footer Navigation" className="flex flex-col space-y-2.5 text-xs text-luxury-champagne/75 font-light">
              <Link to="/gallery" className="hover:text-luxury-gold transition-colors w-fit">
                Gallery
              </Link>
              <Link to="/services" className="hover:text-luxury-gold transition-colors w-fit">
                Services
              </Link>
              <Link to="/about" className="hover:text-luxury-gold transition-colors w-fit">
                About DS
              </Link>
              <Link to="/blogs" className="hover:text-luxury-gold transition-colors w-fit">
                Blogs
              </Link>
              <Link to="/faqs" className="hover:text-luxury-gold transition-colors w-fit">
                FAQs
              </Link>
            </nav>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-luxury-ivory tracking-wide mb-4">Our Services</h3>
            <ul className="flex flex-col space-y-2.5 text-xs text-luxury-champagne/75 font-light">
              <li>
                <Link to="/services" className="hover:text-luxury-gold transition-colors">
                  Wedding Photography
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-luxury-gold transition-colors">
                  Maternity
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-luxury-gold transition-colors">
                  Newborn &amp; Kids
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-luxury-gold transition-colors">
                  Cinematic Films
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-luxury-gold transition-colors">
                  Live Streaming
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-luxury-ivory tracking-wide mb-4">Get in Touch</h3>
            <ul className="flex flex-col space-y-2.5 text-xs text-luxury-champagne/75 font-light">
              <li>
                <a
                  href="https://maps.google.com/?q=DS+Photography+Kattur+Trichy"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-luxury-gold transition-colors"
                >
                  Kattur, Trichy
                </a>
              </li>
              <li>
                <a href="tel:9942619744" className="hover:text-luxury-gold transition-colors">
                  99426 19744
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/ds_photography_trichy"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-luxury-gold transition-colors"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20would%20like%20to%20inquire%20about%20booking"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-luxury-gold transition-colors"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Portals Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-sans">
          <span className="text-luxury-champagne/55">© 2026 DS Photography Studio. All rights reserved.</span>
          <div className="flex items-center gap-3 text-luxury-gold">
            <Link to="/studio-admin" className="hover:text-luxury-goldLight transition-colors inline-flex items-center gap-1 font-medium">
              <Shield className="w-3 h-3" />
              <span>Admin ERP</span>
            </Link>
            <span className="text-luxury-gold/60">•</span>
            <Link to="/client-portal" className="hover:text-luxury-goldLight transition-colors inline-flex items-center gap-1 font-medium">
              <User className="w-3 h-3" />
              <span>Client Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
