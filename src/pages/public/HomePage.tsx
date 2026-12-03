import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  PhoneCall,
  MessageCircle,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Send,
  Camera,
  Star,
  MapPin,
  Mail,
  User,
  Video,
  Smartphone,
  Heart,
  Users,
  Award,
  Radio,
  Calendar,
  CalendarCheck,
  Layers,
  Headset,
  Baby,
  Gem,
  LayoutGrid,
  Sparkles,
  FileText,
  Pencil,
  ShieldCheck
} from 'lucide-react';
import { dsApi } from '../../services/api';
import type { Package } from '../../types/database';
import { PublicHeader, PublicFooter } from '../../components/public/PublicChrome';

type HomeSection = 'home' | 'about' | 'services' | 'photography' | 'specials' | 'testimonials' | 'contact';

interface HomePageProps {
  defaultSection?: HomeSection;
}

const DEFAULT_SERVICE_OPTIONS = [
  'Wedding & Reception Package (Free Instant Sharing)',
  'Maternity Photoshoot (50% OFF Special)',
  'Engagement / Baby Shower (15% OFF)',
  'YouTube 4K Multi-Camera Live Streaming',
  'Newborn & Children Shoot'
];

const REVIEW_PAGES = [
  [
    {
      badge: 'Wedding Experience',
      badgeType: 'wedding' as const,
      image: '/images/reviews/wedding-experience.jpg',
      avatar: '/images/reviews/avatar-suresh-swathi.jpg',
      quote:
        'The Instant Photo Sharing technology was the biggest hit at our wedding in Trichy! Our relatives were amazed that they could download their photos directly on their phones within minutes. And the album quality is beyond stunning.',
      name: 'Suresh & Swathi',
      location: 'Morangam Hall, Trichy'
    },
    {
      badge: 'Maternity Session',
      badgeType: 'maternity' as const,
      image: '/images/reviews/maternity-session.jpg',
      avatar: '/images/reviews/avatar-priya-ramesh.jpg',
      quote:
        "We booked DS Photography for our maternity shoot at home with their 50% discount offer. The makeup artist they provided was fantastic, and the photo edit made me look and feel like a queen. Truly Trichy's No.1 studio!",
      name: 'Priya & Ramesh',
      location: 'Kattur, Trichy'
    },
    {
      badge: 'Live Streaming Experience',
      badgeType: 'live' as const,
      image: '/images/reviews/livestream-experience.jpg',
      avatar: '/images/reviews/avatar-natarajan.jpg',
      quote:
        "Our family in Singapore and the US was able to watch our entire daughter's wedding live in crystal-clear 4K on YouTube thanks to the DS Photography crew. Zero buffering and professional multi-camera angles.",
      name: 'M. Natarajan',
      location: 'Thillai Nagar, Trichy'
    }
  ],
  [
    {
      badge: 'Pre-Wedding Editorial',
      badgeType: 'wedding' as const,
      image: '/images/reviews/prewedding-editorial.jpg',
      avatar: '/images/reviews/avatar-arvind-kavitha.jpg',
      quote:
        'Ganesh and his crew made us feel effortless in front of the camera. Every golden hour frame felt like a cinema still, and our 4K teaser was ready before the reception.',
      name: 'Arvind & Kavitha',
      location: 'Srirangam, Trichy'
    },
    {
      badge: 'Newborn Keepsakes',
      badgeType: 'maternity' as const,
      image: '/images/reviews/newborn-keepsakes.jpg',
      avatar: '/images/reviews/avatar-vignesh-meenakshi.jpg',
      quote:
        'Their Kattur studio was warm, calm, and completely sanitized for our 12-day-old baby. The gentle pacing and heirloom accordion album exceeded every expectation.',
      name: 'Dr. Vignesh & Meenakshi',
      location: 'Cantonment, Trichy'
    },
    {
      badge: 'Temple Muhurtham',
      badgeType: 'live' as const,
      image: '/images/reviews/temple-muhurtham.jpg',
      avatar: '/images/reviews/avatar-karthik-ananya.jpg',
      quote:
        'They captured every sacred ritual with quiet respect and extraordinary detail. Our extended family loved scanning the QR code to get portraits right at the mandapam.',
      name: 'Karthik & Ananya',
      location: 'Woraiyur, Trichy'
    }
  ]
];

const SPECIAL_OFFERS = [
  {
    id: 'maternity',
    categories: ['maternity', 'baby'] as const,
    eyebrow: 'Mom-to-be Special',
    title: 'Maternity Photoshoot',
    description:
      'Capture the beauty of motherhood with our exclusive maternity package.',
    bullets: ['Up to 50% OFF', 'Professional Makeup', 'Studio / Home Session'],
    badgeTop: 'UP TO',
    badgeMain: '50% OFF',
    badgeRed: false,
    image: '/images/offers/maternity-offer.jpg',
    imageAlt: 'Expectant mother maternity photoshoot',
    ctaLabel: 'Claim Maternity Offer',
    waText: 'Hello DS Photography, Inquiring about 50% Maternity Offer',
    icon: 'maternity' as const
  },
  {
    id: 'engagement',
    categories: ['engagement', 'baby'] as const,
    eyebrow: 'Festive Privilege',
    title: 'Engagement & Baby Shower',
    description:
      'Celebrate your special day with an exclusive 15% discount on our coverage packages.',
    bullets: ['Traditional Ritual Coverage', 'Candid Couple Moments', 'Premium Photobook'],
    badgeTop: 'FLAT',
    badgeMain: '15% OFF',
    badgeRed: false,
    image: '/images/offers/engagement-offer.jpg',
    imageAlt: 'Engagement rings and floral celebration',
    ctaLabel: 'Claim 15% Offer',
    waText: 'Hello DS Photography, Inquiring about 15% Engagement Offer',
    icon: 'engagement' as const
  },
  {
    id: 'wedding-instant',
    categories: ['wedding'] as const,
    eyebrow: 'Wedding Special',
    title: 'Instant Photo Sharing',
    description:
      'Book your wedding with us and get instant photo sharing for your family and guests.',
    bullets: ['Free for All Wedding Guests', 'Scan QR & Receive Images Fast', 'Instant Social Media Ready'],
    badgeTop: 'COMPLIMENTARY',
    badgeMain: 'BONUS',
    badgeRed: true,
    image: '/images/offers/wedding-instant-offer.jpg',
    imageAlt: 'South Indian wedding couple celebration',
    ctaLabel: 'Reserve Wedding Package',
    waText: 'Hello DS Photography, Inquiring about Wedding booking',
    icon: 'wedding' as const
  }
];

const OFFER_FILTERS = [
  { id: 'all', label: 'All Offers' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'maternity', label: 'Maternity' },
  { id: 'baby', label: 'Baby & Kids' },
  { id: 'engagement', label: 'Engagement' }
] as const;

export const HomePage: React.FC<HomePageProps> = ({ defaultSection }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [packages, setPackages] = useState<Package[]>([]);
  const [heroSlide, setHeroSlide] = useState(0);
  const [reviewPage, setReviewPage] = useState(0);
  const [offerFilter, setOfferFilter] = useState<'all' | 'wedding' | 'maternity' | 'baby' | 'engagement'>('all');

  const normalizedDefaultSection =
    defaultSection === 'photography' ? 'services' : defaultSection;

  const scrollToElement = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Auto-scroll to default section or URL hash if specified
  useEffect(() => {
    const hashSection = location.hash ? location.hash.replace('#', '') : undefined;
    const targetSection = normalizedDefaultSection || hashSection;
    if (targetSection && targetSection !== 'home') {
      const timer = setTimeout(() => {
        scrollToElement(targetSection);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [normalizedDefaultSection, location.hash, scrollToElement]);

  const handleSectionNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    path: string
  ) => {
    e.preventDefault();
    if (location.pathname !== path || location.hash) {
      navigate(path);
    }
    setTimeout(() => {
      scrollToElement(sectionId);
    }, 40);
  };

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [venue, setVenue] = useState('');
  const [serviceType, setServiceType] = useState(DEFAULT_SERVICE_OPTIONS[0]);
  const [story, setStory] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    dsApi.getPackages().then(setPackages).catch(console.error);
    const interval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 3);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  const serviceOptions = DEFAULT_SERVICE_OPTIONS.includes(serviceType)
    ? DEFAULT_SERVICE_OPTIONS
    : [serviceType, ...DEFAULT_SERVICE_OPTIONS];

  const handleInquireService = (
    e: React.MouseEvent<HTMLAnchorElement>,
    packageName: string
  ) => {
    setServiceType(packageName);
    setFormSuccess(false);
    setFormError(null);
    handleSectionNav(e, 'contact', '/contact');
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(false);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedVenue = venue.trim();

    if (!trimmedName || !trimmedPhone || !trimmedVenue) {
      setFormError('Please fill in your name, phone number, and event location.');
      return;
    }

    setSubmitting(true);
    try {
      const slug = trimmedName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest';
      const created = await dsApi.createEnquiry({
        customer_name: trimmedName,
        email: email.trim() || `${slug}@gmail.com`,
        phone: trimmedPhone,
        event_type: serviceType,
        event_date: weddingDate || undefined,
        venue: trimmedVenue,
        budget: 'To be quoted',
        source: 'React Public Website Enquiry Form',
        notes: story.trim()
      });
      setSubmittedRef(created.enquiry_number);
      setFormSuccess(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setWeddingDate('');
      setVenue('');
      setStory('');
    } catch (err) {
      console.error(err);
      setFormError('Unable to submit your inquiry right now. Please try again or WhatsApp us on 99426 19744.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeSectionKey =
    normalizedDefaultSection === 'about' ||
      normalizedDefaultSection === 'services' ||
      normalizedDefaultSection === 'specials' ||
      normalizedDefaultSection === 'testimonials' ||
      normalizedDefaultSection === 'contact'
      ? normalizedDefaultSection
      : 'home';

  return (
    <div className="bg-luxury-noir text-luxury-ivory selection:bg-luxury-gold selection:text-black">
      {/* Film grain texture */}
      <div className="film-grain"></div>

      <PublicHeader activeKey={activeSectionKey} onSectionNav={handleSectionNav} />

      {/* HERO SECTION */}
      <section id="home" className="relative min-h-[92vh] md:min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className={`slide-bg absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${heroSlide === 0 ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: "url('/images/hero/hero-1.jpg')" }}></div>
          <div className={`slide-bg absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${heroSlide === 1 ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: "url('/images/hero/hero-2.jpg')" }}></div>
          <div className={`slide-bg absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${heroSlide === 2 ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: "url('/images/hero/hero-3.jpg')" }}></div>
          <div className="absolute inset-0 bg-gradient-to-t from-luxury-noir via-luxury-noir/50 to-luxury-noir/65"></div>
          <div className="absolute inset-0 bg-radial from-transparent via-black/40 to-black/85"></div>
        </div>

        <div className="absolute bottom-8 right-8 z-20 hidden md:flex items-center gap-3 text-[11px] tracking-widest uppercase bg-black/75 backdrop-blur-md px-4 py-2 border border-white/15 text-luxury-champagne">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 live-pulse"></span>
          <span className="font-medium text-white">YouTube Live Streaming & Instant Photo Sharing Enabled</span>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center py-16 md:py-20 flex flex-col items-center">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 mb-5 border border-luxury-gold/40 bg-black/60 backdrop-blur-md">
            <span className="w-1.5 h-1.5 bg-luxury-gold rounded-full"></span>
            <span className="text-[11px] md:text-xs uppercase tracking-[0.3em] text-luxury-gold font-medium">
              Trichy's No. 1 Photography Studio
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-[68px] font-normal tracking-tight text-luxury-ivory leading-[1.12] mb-6 max-w-6xl">
            <span className="block md:whitespace-nowrap">Some Moments Deserve Forever</span>
            <span className="block italic font-light text-luxury-gold font-serif mt-2">We Make It Timeless.</span>
          </h1>

          <p className="max-w-2xl text-sm sm:text-base md:text-lg text-luxury-champagne/85 font-light leading-relaxed tracking-wide mb-9 font-sans">
            From grand weddings to life's precious beginnings, we transform genuine emotions into timeless visual stories.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full sm:w-auto">
            <a
              href="/services"
              onClick={(e) => handleSectionNav(e, 'services', '/services')}
              className="w-full sm:w-auto px-8 py-4 bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.22em] hover:bg-luxury-goldLight transition-all duration-300 shadow-xl shadow-luxury-gold/15 flex items-center justify-center gap-2"
            >
              <span>Explore Services & Packages</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>
            <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20would%20like%20to%20book%20a%20shoot%20or%20inquire%20about%20packages" target="_blank" rel="noreferrer" className="w-full sm:w-auto px-8 py-4 border border-luxury-gold/60 text-luxury-ivory hover:border-luxury-gold hover:text-luxury-gold transition-all duration-300 text-xs uppercase tracking-[0.22em] backdrop-blur-sm flex items-center justify-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-luxury-gold" />
              <span>Call / WhatsApp 99426 19744</span>
            </a>
          </div>

          <div className="flex items-center gap-3 mt-12">
            <button onClick={() => setHeroSlide(0)} className={`w-8 h-[2px] transition-all duration-300 ${heroSlide === 0 ? 'bg-luxury-gold' : 'bg-white/20'}`} />
            <button onClick={() => setHeroSlide(1)} className={`w-8 h-[2px] transition-all duration-300 ${heroSlide === 1 ? 'bg-luxury-gold' : 'bg-white/20'}`} />
            <button onClick={() => setHeroSlide(2)} className={`w-8 h-[2px] transition-all duration-300 ${heroSlide === 2 ? 'bg-luxury-gold' : 'bg-white/20'}`} />
          </div>
        </div>

        <a
          href="/about"
          onClick={(e) => handleSectionNav(e, 'about', '/about')}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-luxury-champagne/60 hover:text-luxury-gold transition-colors"
        >
          <span className="text-[9px] uppercase tracking-[0.3em] mb-2">Scroll</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* REAL STUDIO STATS */}
      <section className="border-y border-white/10 bg-[#101010] py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
          <div className="pt-4 md:pt-0">
            <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-luxury-gold mb-1 font-light">Creative</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90">Photography & Artistry</div>
            <div className="text-[10px] text-luxury-muted mt-1 font-light">Every frame tells a story</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-luxury-gold mb-1 font-light">Personal</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90">Tailored Experiences</div>
            <div className="text-[10px] text-luxury-muted mt-1 font-light">Designed around your moments</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-luxury-gold mb-1 font-light">100%</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90">Instant Photo Sharing</div>
            <div className="text-[10px] text-luxury-muted mt-1 font-light">AI Facial Recognition Delivery</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-luxury-gold mb-1 font-light">4K Live</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90">Multi-Camera YouTube Stream</div>
            <div className="text-[10px] text-luxury-muted mt-1 font-light">Buffer-Free Global Broadcast</div>
          </div>
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about" className="scroll-mt-24 py-24 md:py-32 px-6 relative overflow-hidden bg-luxury-noir">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">The Art of Storytelling</span>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Creating Timeless Memories <span className="italic text-luxury-gold font-light">Through Every Frame</span>
            </h2>
            <div className="w-16 h-[1px] bg-luxury-gold mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 relative pb-6 sm:pb-0">
              <div className="relative w-full sm:w-[72%] border border-white/20 bg-black shadow-2xl">
                <img
                  src="/images/about/founder.jpeg"
                  alt="DS Photography Studio Trichy Kattur"
                  className="w-full aspect-[4/5] object-cover filter brightness-95 contrast-105"
                />
                <div className="absolute -bottom-4 left-4 sm:-left-4 bg-[#121212]/95 border border-white/25 px-5 py-3.5 shadow-2xl z-20">
                  <span className="block font-serif text-2xl sm:text-3xl text-luxury-gold leading-tight">Kattur, Trichy</span>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-luxury-champagne/90 mt-1 block">Our Creative Home</span>
                </div>
              </div>

              <div className="mt-8 sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 sm:w-[44%] grid grid-cols-2 sm:grid-cols-1 gap-4 z-10">
                <div className="bg-white p-1.5 shadow-2xl -rotate-2 transition-transform duration-500 hover:rotate-0">
                  <img
                    src="/images/about/studio-setup.jpg"
                    alt="DS Photography Studio Setup"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="bg-white p-1.5 shadow-2xl rotate-2 sm:-mt-3 transition-transform duration-500 hover:rotate-0">
                  <img
                    src="/images/about/camera-craft.jpg"
                    alt="DS Photography Camera Gear"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="inline-block text-[11px] uppercase tracking-[0.25em] text-luxury-gold/90 font-medium">
                Chapter I • Trichy's Photographic Pioneer
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-luxury-ivory leading-snug">
                "Preserving Precious Moments, Crafting Timeless Narratives."
              </h3>
              <p className="text-sm md:text-base text-luxury-champagne/80 font-light leading-relaxed">
                Located in <strong className="text-luxury-ivory font-medium">Kattur, Trichy</strong>, <strong className="text-luxury-ivory font-medium">DS Photography Studio</strong> has stood as Tiruchirappalli's premier visual powerhouse for 25 years. We combine time-honored traditional warmth with state-of-the-art global photography innovations.
              </p>
              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-luxury-gold/10 border border-luxury-gold/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Smartphone className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.16em] text-luxury-ivory font-medium">Instant Photo Sharing on Mobile</h4>
                    <p className="text-xs text-luxury-champagne/60 font-light mt-0.5">Guests receive their high-res photos directly on their phones within minutes during events.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-luxury-gold/10 border border-luxury-gold/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Video className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.16em] text-luxury-ivory font-medium">Multi-Camera YouTube Live Streaming</h4>
                    <p className="text-xs text-luxury-champagne/60 font-light mt-0.5">Connecting relatives worldwide with seamless 4K multi-camera YouTube live broadcasting.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-luxury-gold/10 border border-luxury-gold/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Heart className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.16em] text-luxury-ivory font-medium">Maternity & Newborn Specialties</h4>
                    <p className="text-xs text-luxury-champagne/60 font-light mt-0.5">Home & studio sessions with professional makeup included and bespoke digital gown transformations.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIAL FESTIVE OFFERS */}
      <section id="specials" className="scroll-mt-24 py-24 px-6 bg-[#0d0c0a] border-y border-luxury-gold/25 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-4 mb-3">
              <span className="w-10 sm:w-16 h-[1px] bg-luxury-gold/40"></span>
              <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium">
                Exclusive Studio Privileges
              </span>
              <span className="w-10 sm:w-16 h-[1px] bg-luxury-gold/40"></span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Special Moments, <span className="italic text-luxury-gold font-light">Special Offers</span>
            </h2>
            <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light mt-3">
              Thoughtfully curated photography packages with exclusive benefits for your life's biggest celebrations.
            </p>
          </div>

          {/* Offer Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-12">
            {OFFER_FILTERS.map((filter) => {
              const active = offerFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setOfferFilter(filter.id)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-xs font-medium tracking-wider inline-flex items-center gap-2 transition-all duration-300 ${
                    active
                      ? 'bg-luxury-gold text-black font-semibold shadow-lg shadow-luxury-gold/15'
                      : 'border border-luxury-gold/30 bg-[#14120e] text-luxury-champagne/85 hover:border-luxury-gold hover:text-luxury-gold'
                  }`}
                >
                  {filter.id === 'all' && <LayoutGrid className="w-3.5 h-3.5" />}
                  {filter.id === 'wedding' && <Gem className="w-3.5 h-3.5" />}
                  {filter.id === 'maternity' && <Heart className="w-3.5 h-3.5" />}
                  {filter.id === 'baby' && <Baby className="w-3.5 h-3.5" />}
                  {filter.id === 'engagement' && <Sparkles className="w-3.5 h-3.5" />}
                  <span>{filter.label}</span>
                </button>
              );
            })}
          </div>

          {/* Offer Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {SPECIAL_OFFERS.filter(
              (offer) => offerFilter === 'all' || (offer.categories as readonly string[]).includes(offerFilter)
            ).map((offer) => (
              <div
                key={offer.id}
                className="rounded-xl border border-luxury-gold/30 bg-[#12100d] overflow-hidden relative shadow-2xl flex flex-col justify-between group hover:border-luxury-gold/60 transition-colors"
              >
                {/* Top-right Ribbon Badge */}
                <div
                  className={`absolute top-0 right-4 z-20 px-3.5 py-2 text-center shadow-lg ${
                    offer.badgeRed ? 'bg-red-700 text-white' : 'bg-luxury-gold text-black'
                  }`}
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%)' }}
                >
                  <span className="block text-[8px] font-bold uppercase tracking-widest leading-tight">
                    {offer.badgeTop}
                  </span>
                  <span className="block text-xs font-extrabold uppercase tracking-wider leading-tight pb-1">
                    {offer.badgeMain}
                  </span>
                </div>

                <div>
                  {/* Full-width Landscape Photo Container */}
                  <div className="aspect-[16/10] relative overflow-hidden bg-black">
                    <img
                      src={offer.image}
                      alt={offer.imageAlt}
                      className={`w-full h-full object-cover ${
                        offer.id === 'engagement' ? 'object-center' : 'object-top'
                      } group-hover:scale-105 transition-transform duration-700`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12100d] via-[#12100d]/15 to-black/25"></div>
                  </div>

                  {/* Card Content */}
                  <div className="px-6 pt-3 pb-4">
                    <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-luxury-gold font-medium mb-1.5">
                      {offer.icon === 'maternity' && <Heart className="w-3.5 h-3.5" />}
                      {offer.icon === 'engagement' && <Gem className="w-3.5 h-3.5" />}
                      {offer.icon === 'wedding' && <Video className="w-3.5 h-3.5" />}
                      <span>{offer.eyebrow}</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-[28px] text-luxury-ivory leading-tight mb-2">
                      {offer.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-luxury-champagne/75 leading-relaxed font-light mb-4">
                      {offer.description}
                    </p>
                    <ul className="text-xs text-luxury-champagne/90 space-y-2 mb-5 font-light">
                      {offer.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-luxury-gold shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <a
                    href={`https://wa.me/919942619744?text=${encodeURIComponent(offer.waText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3 px-5 rounded-full bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-[11px] text-center inline-flex items-center justify-center gap-2 transition-colors shadow-lg shadow-luxury-gold/10 whitespace-nowrap"
                  >
                    <span>{offer.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom 4-Column Benefits Strip */}
          <div className="mt-10 rounded-xl border border-luxury-gold/25 bg-[#12100d]/95 py-5 px-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 lg:divide-x lg:divide-white/10">
            <div className="flex items-center justify-center gap-3">
              <Calendar className="w-6 h-6 text-luxury-gold shrink-0" />
              <div className="text-xs text-luxury-champagne/90 leading-snug">
                Limited Period <span className="block text-luxury-champagne/70">Offers</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Layers className="w-6 h-6 text-luxury-gold shrink-0" />
              <div className="text-xs text-luxury-champagne/90 leading-snug">
                Customizable <span className="block text-luxury-champagne/70">Packages</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <CalendarCheck className="w-6 h-6 text-luxury-gold shrink-0" />
              <div className="text-xs text-luxury-champagne/90 leading-snug">
                Flexible <span className="block text-luxury-champagne/70">Booking Dates</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Headset className="w-6 h-6 text-luxury-gold shrink-0" />
              <div className="text-xs text-luxury-champagne/90 leading-snug">
                Personalised <span className="block text-luxury-champagne/70">Studio Assistance</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC SERVICES */}
      <section id="services" className="scroll-mt-24 py-24 md:py-32 px-6 bg-[#0c0c0c] border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">Studio Expertise</span>
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
                Curated Services & <span className="italic text-luxury-gold font-light">Innovations</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-luxury-champagne/70 max-w-md font-light leading-relaxed">
              Grand weddings, maternity & newborn portraiture, 4K broadcast live streaming, and instant guest photo delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packages.map((pkg) => (
              <div key={pkg.id} className="glass-card group flex flex-col justify-between transition-all duration-500 overflow-hidden">
                <div className="aspect-[4/3] overflow-hidden bg-black relative">
                  <img src={pkg.image_url || '/images/services/wedding.jpg'} alt={pkg.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  {pkg.badge && (
                    <div className="absolute top-3 left-3 bg-black/80 px-2.5 py-1 text-[9px] uppercase tracking-widest text-luxury-gold border border-luxury-gold/40">
                      {pkg.badge}
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[9px] uppercase tracking-[0.25em] text-luxury-gold mb-1.5 font-medium">{pkg.category}</div>
                    <h3 className="font-serif text-xl text-luxury-ivory group-hover:text-luxury-gold transition-colors mb-2">
                      {pkg.name}
                    </h3>
                    <p className="text-xs text-luxury-champagne/70 leading-relaxed font-light mb-4">
                      {pkg.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-luxury-champagne/80 font-serif font-medium">
                      {pkg.pricing > 0 ? `₹${pkg.pricing.toLocaleString('en-IN')}` : 'Complimentary'}
                    </span>
                    <a
                      href="/contact"
                      onClick={(e) => handleInquireService(e, pkg.name)}
                      className="text-luxury-gold hover:text-white uppercase text-[10px] font-medium tracking-wider flex items-center gap-1"
                    >
                      Inquire <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS & TESTIMONIALS */}
      <section id="testimonials" className="scroll-mt-24 py-24 md:py-32 px-6 bg-[#0d0c0a] border-t border-white/5 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-4 mb-3">
              <span className="w-10 sm:w-16 h-[1px] bg-luxury-gold/40"></span>
              <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium">
                The Client Experience
              </span>
              <span className="w-10 sm:w-16 h-[1px] bg-luxury-gold/40"></span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Stories Behind <span className="italic text-luxury-gold font-light">Every Frame</span>
            </h2>
            <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light mt-3">
              Real experiences. Genuine emotions. Memories that last a lifetime.
            </p>
            <div className="w-14 h-[1px] bg-luxury-gold mx-auto mt-5"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {REVIEW_PAGES[reviewPage].map((review) => (
              <article
                key={review.name}
                className="rounded-xl border border-luxury-gold/25 bg-[#15120e]/95 overflow-hidden flex flex-col justify-between shadow-2xl transition-colors hover:border-luxury-gold/50"
              >
                <div>
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-black">
                    <img
                      src={review.image}
                      alt={review.badge}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#15120e] via-transparent to-black/30"></div>
                    <div className="absolute top-3.5 left-3.5 rounded-full bg-black/75 backdrop-blur-md border border-luxury-gold/40 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-luxury-champagne inline-flex items-center gap-1.5 font-medium">
                      {review.badgeType === 'wedding' && <Heart className="w-3 h-3 text-luxury-gold" />}
                      {review.badgeType === 'maternity' && <Camera className="w-3 h-3 text-luxury-gold" />}
                      {review.badgeType === 'live' && <Radio className="w-3 h-3 text-luxury-gold" />}
                      <span>{review.badge}</span>
                    </div>
                  </div>

                  <div className="px-6 pt-5 pb-4">
                    <div className="flex items-center gap-1 text-luxury-gold mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-luxury-gold" />
                      ))}
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="font-serif text-4xl leading-none text-luxury-gold/80 select-none -mt-1">
                        “
                      </span>
                      <p className="font-serif text-base sm:text-[17px] text-luxury-ivory/90 italic leading-relaxed font-light">
                        {review.quote}”
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mx-6 mb-6 pt-4 border-t border-white/10 flex items-center gap-3.5">
                  <img
                    src={review.avatar}
                    alt={review.name}
                    className="w-11 h-11 rounded-full object-cover object-top border border-luxury-gold/60 shrink-0"
                  />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-luxury-ivory">
                      {review.name}
                    </div>
                    <div className="text-[10px] text-luxury-champagne/65 uppercase tracking-wider mt-0.5">
                      {review.location}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Review Carousel Controls */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              type="button"
              aria-label="Previous reviews"
              onClick={() => setReviewPage((prev) => (prev - 1 + REVIEW_PAGES.length) % REVIEW_PAGES.length)}
              className="w-8 h-8 rounded-full border border-white/20 text-luxury-champagne/80 hover:border-luxury-gold hover:text-luxury-gold flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {REVIEW_PAGES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Reviews page ${idx + 1}`}
                  onClick={() => setReviewPage(idx)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    reviewPage === idx ? 'bg-luxury-gold' : 'bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next reviews"
              onClick={() => setReviewPage((prev) => (prev + 1) % REVIEW_PAGES.length)}
              className="w-8 h-8 rounded-full border border-white/20 text-luxury-champagne/80 hover:border-luxury-gold hover:text-luxury-gold flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Trust Stats Bar */}
          <div className="mt-10 rounded-xl border border-luxury-gold/25 bg-[#12100d]/95 py-5 px-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 lg:divide-x lg:divide-white/10">
            <div className="flex items-center justify-center gap-3.5">
              <Users className="w-7 h-7 text-luxury-gold shrink-0" />
              <div>
                <div className="font-serif text-2xl sm:text-3xl text-luxury-gold leading-none">5000+</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-luxury-champagne/80 mt-1">Happy Clients</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3.5">
              <Camera className="w-7 h-7 text-luxury-gold shrink-0" />
              <div>
                <div className="font-serif text-2xl sm:text-3xl text-luxury-gold leading-none">1000+</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-luxury-champagne/80 mt-1">Events Captured</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3.5">
              <Award className="w-7 h-7 text-luxury-gold shrink-0" />
              <div>
                <div className="font-serif text-2xl sm:text-3xl text-luxury-gold leading-none">25+</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-luxury-champagne/80 mt-1">Years of Trust</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3.5">
              <Heart className="w-7 h-7 text-luxury-gold shrink-0" />
              <div>
                <div className="font-serif text-2xl sm:text-3xl text-luxury-gold leading-none">98%</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-luxury-champagne/80 mt-1">Client Satisfaction</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT & BOOKING ENQUIRY SUBMISSION */}
      <section id="contact" className="scroll-mt-24 py-24 md:py-28 px-6 bg-[#0a0908] border-t border-white/10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

            {/* Left Column: Studio Contact Details & Vignette */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-7">
              <div>
                <div className="inline-flex items-center gap-3 mb-3">
                  <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium">Direct Studio Booking</span>
                  <span className="w-12 h-[1px] bg-luxury-gold/40"></span>
                </div>
                <h2 className="font-serif text-3xl sm:text-5xl text-luxury-ivory font-normal tracking-tight leading-[1.1]">
                  Every Beautiful Story <br />
                  Begins With <span className="italic text-luxury-gold font-light">a Conversation.</span>
                </h2>
                <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light leading-relaxed mt-4">
                  Whether you're planning your wedding, welcoming a newborn, or celebrating a special milestone, we're here to make every detail memorable. Tell us what you're envisioning, and our team will help bring it to life.
                </p>
              </div>

              <div className="space-y-5 pt-2 text-xs">
                <div className="flex items-start gap-4 pb-5 border-b border-white/10">
                  <div className="w-11 h-11 rounded-lg bg-[#16130e] border border-luxury-gold/30 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.2em] text-luxury-ivory font-semibold">Visit Our Studio</h4>
                    <p className="text-luxury-champagne/80 font-light mt-1 leading-relaxed">
                      DS Photography Studio, Kattur, Trichy (Tiruchirappalli), Tamil Nadu – 620019
                    </p>
                    <a
                      href="https://maps.google.com/?q=DS+Photography+Kattur+Trichy"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-luxury-gold hover:text-luxury-goldLight font-semibold mt-2"
                    >
                      <span>Get Directions</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 pb-5 border-b border-white/10">
                  <div className="w-11 h-11 rounded-lg bg-[#16130e] border border-luxury-gold/30 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.2em] text-luxury-ivory font-semibold">Speak With Our Team</h4>
                    <p className="text-luxury-champagne font-semibold text-sm mt-1">
                      <a href="tel:9942619744" className="hover:text-luxury-gold transition-colors">99426 19744</a>
                    </p>
                    <a
                      href="tel:9942619744"
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-luxury-gold hover:text-luxury-goldLight font-semibold mt-2"
                    >
                      <span>Call The Studio</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-lg bg-[#16130e] border border-luxury-gold/30 flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.2em] text-luxury-ivory font-semibold">Follow Our Stories</h4>
                    <p className="text-luxury-champagne/80 font-light mt-1">@ds_photography_trichy</p>
                    <a
                      href="https://instagram.com/ds_photography_trichy"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-luxury-gold hover:text-luxury-goldLight font-semibold mt-2"
                    >
                      <span>Explore Instagram</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Instant WhatsApp Chat Card */}
              <div className="rounded-xl p-4 sm:p-5 bg-[#13110d] border border-luxury-gold/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#25D366]/15 border border-[#25D366]/40 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5 text-[#25D366]" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-luxury-ivory">Instant WhatsApp Chat</div>
                    <div className="text-[11px] text-luxury-champagne/70 font-light">Get quick responses & package details.</div>
                  </div>
                </div>
                <a
                  href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20event"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-[10px] inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
                >
                  <span>Chat on WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Subtle Studio Camera Accent */}
              <div className="hidden lg:block relative rounded-xl overflow-hidden border border-luxury-gold/25 h-44 bg-black">
                <img
                  src="/images/about/camera-craft.jpg"
                  alt="DS Photography Studio Camera"
                  className="w-full h-full object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/40 to-black/80"></div>
                <div className="absolute bottom-4 right-5 border border-luxury-gold/50 bg-black/75 backdrop-blur-sm px-4 py-2 text-right">
                  <div className="font-serif text-sm tracking-[0.2em] text-luxury-gold uppercase">DS</div>
                  <div className="text-[9px] tracking-[0.24em] text-luxury-champagne/85 uppercase">Photography Studio</div>
                </div>
              </div>
            </div>

            {/* Right Column: 3-Step Booking Form Card */}
            <div className="lg:col-span-7 rounded-xl bg-[#12100d]/95 p-7 sm:p-10 relative border border-luxury-gold/35 shadow-2xl">
              <div className="mb-7 pb-5 border-b border-white/10">
                <h3 className="font-serif text-3xl sm:text-4xl text-luxury-ivory font-normal">
                  Let's Plan Your <span className="italic text-luxury-gold font-light">Special Day</span>
                </h3>
                <p className="text-xs sm:text-sm text-luxury-champagne/70 font-light mt-2">
                  Share a few details about your celebration. Our team will get in touch with availability, packages and personalized recommendations.
                </p>
              </div>

              <form onSubmit={handleSubmitEnquiry} className="space-y-7">
                {/* Step 1: Your Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full border border-luxury-gold/60 text-luxury-gold text-[10px] font-semibold inline-flex items-center justify-center">
                      1
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.24em] text-luxury-gold font-semibold">
                      Your Details
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enquiry-name" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                        Your Full Name *
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="enquiry-name"
                          aria-label="Your Name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory placeholder:text-luxury-muted focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="enquiry-phone" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                        Mobile / WhatsApp Number *
                      </label>
                      <div className="relative">
                        <PhoneCall className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="enquiry-phone"
                          aria-label="Mobile / WhatsApp Number"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 99426 19744"
                          className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory placeholder:text-luxury-muted focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-email" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="enquiry-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email address"
                        className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory placeholder:text-luxury-muted focus:outline-none focus:border-luxury-gold transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Event Information */}
                <div className="space-y-4 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-2.5 pt-2">
                    <span className="w-5 h-5 rounded-full border border-luxury-gold/60 text-luxury-gold text-[10px] font-semibold inline-flex items-center justify-center">
                      2
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.24em] text-luxury-gold font-semibold">
                      Event Information
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enquiry-service" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                        What Are You Celebrating? *
                      </label>
                      <div className="relative">
                        <Calendar className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          id="enquiry-service"
                          aria-label="Service Required"
                          value={serviceType}
                          onChange={(e) => setServiceType(e.target.value)}
                          className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors"
                        >
                          {serviceOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="enquiry-date" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                        Event Date *
                      </label>
                      <div className="relative">
                        <CalendarCheck className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="enquiry-date"
                          aria-label="Event Date"
                          type="date"
                          required
                          value={weddingDate}
                          onChange={(e) => setWeddingDate(e.target.value)}
                          className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-venue" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                      Event Venue / Location *
                    </label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="enquiry-venue"
                        aria-label="Location / Mandapam"
                        type="text"
                        required
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="Enter venue, mandapam or location"
                        className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory placeholder:text-luxury-muted focus:outline-none focus:border-luxury-gold transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 3: Additional Details */}
                <div className="space-y-4 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-2.5 pt-2">
                    <span className="w-5 h-5 rounded-full border border-luxury-gold/60 text-luxury-gold text-[10px] font-semibold inline-flex items-center justify-center">
                      3
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.24em] text-luxury-gold font-semibold">
                      Additional Details
                    </span>
                  </div>

                  <div>
                    <label htmlFor="enquiry-notes" className="block text-[10px] uppercase tracking-[0.2em] text-luxury-champagne/85 mb-2 font-medium">
                      Additional Requirements & Timings
                    </label>
                    <div className="relative">
                      <Pencil className="w-3.5 h-3.5 text-luxury-gold/70 absolute left-3.5 top-3.5 pointer-events-none" />
                      <textarea
                        id="enquiry-notes"
                        rows={3}
                        value={story}
                        onChange={(e) => setStory(e.target.value)}
                        placeholder="Tell us about your preferred package, event timings, special requests, or any other details..."
                        className="w-full rounded-md bg-[#181612] border border-white/15 pl-10 pr-4 py-3 text-xs text-luxury-ivory placeholder:text-luxury-muted focus:outline-none focus:border-luxury-gold transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-md bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.22em] hover:bg-luxury-goldLight disabled:opacity-60 transition-all duration-300 flex items-center justify-center gap-2.5 shadow-lg shadow-luxury-gold/15"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting Inquiry...' : 'Request Booking Availability'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="mt-3 text-[11px] text-luxury-champagne/60 flex items-center justify-center gap-1.5 font-light">
                    <ShieldCheck className="w-3.5 h-3.5 text-luxury-gold/80 shrink-0" />
                    <span>Your enquiry will be reviewed by our studio team and we'll get back to you soon.</span>
                  </p>
                </div>

                {formError && (
                  <div role="alert" className="p-4 rounded-md bg-red-950/50 border border-red-500/60 text-center text-xs text-red-200">
                    {formError}
                  </div>
                )}

                {formSuccess && (
                  <div role="status" className="p-4 rounded-md bg-luxury-gold/15 border border-luxury-gold text-center text-xs text-luxury-champagne">
                    <span className="text-luxury-gold font-semibold block mb-1">
                      Booking Inquiry Received{submittedRef ? ` (${submittedRef})` : ''}!
                    </span>
                    We will review your inquiry immediately. You can also WhatsApp us directly on <strong>99426 19744</strong>.
                  </div>
                )}
              </form>
            </div>

          </div>

          {/* Bottom How It Works Strip */}
          <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-2">
              <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-semibold">How It Works?</span>
            </div>
            <div className="lg:col-span-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#16130e] border border-luxury-gold/30 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-luxury-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-luxury-ivory">Share Your Requirements</h4>
                  <p className="text-[11px] text-luxury-champagne/65 font-light mt-0.5">
                    Tell us about your event and photography needs.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#16130e] border border-luxury-gold/30 flex items-center justify-center shrink-0">
                  <Headset className="w-4 h-4 text-luxury-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-luxury-ivory">Receive a Personalised Response</h4>
                  <p className="text-[11px] text-luxury-champagne/65 font-light mt-0.5">
                    Our studio team reviews your enquiry and availability.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#16130e] border border-luxury-gold/30 flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-4 h-4 text-luxury-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-luxury-ivory">Confirm Your Booking</h4>
                  <p className="text-[11px] text-luxury-champagne/65 font-light mt-0.5">
                    Finalize your package and booking arrangements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
