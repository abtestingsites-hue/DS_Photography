import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  MessageCircle, 
  User, 
  Shield, 
  Menu, 
  X, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  ChevronDown, 
  Check, 
  Maximize2, 
  Send,
  Camera,
  Aperture,
  ShieldCheck,
  Star,
  MapPin,
  Mail,
  Video,
  Smartphone,
  Heart,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { dsApi } from '../../services/api';
import type { Package } from '../../types/database';

export const HomePage: React.FC = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [heroSlide, setHeroSlide] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [venue, setVenue] = useState('');
  const [serviceType, setServiceType] = useState('complete');
  const [story, setStory] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    dsApi.getPackages().then(setPackages).catch(console.error);
    const interval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 3);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  const galleryItems = [
    { src: '/public/images/gallery/g1.jpg', title: 'A Royal Vow in Amber', category: 'weddings', subtitle: 'Grand Kalyana Mandapam • Weddings' },
    { src: '/public/images/services/maternity.jpg', title: 'Whispers of a New Dawn', category: 'maternity', subtitle: 'Motherhood • Maternity Shoot' },
    { src: '/public/images/gallery/g3.jpg', title: 'Sacred Flame Blessings', category: 'rituals', subtitle: 'Saptapadi • Rituals' },
    { src: '/public/images/services/newborn.jpg', title: 'Little Blessing in Slumber', category: 'maternity', subtitle: 'Pure Innocence • Newborn' },
    { src: '/public/images/gallery/g5.jpg', title: 'Symphony of The First Waltz', category: 'weddings', subtitle: 'Grand Reception • Weddings' },
    { src: '/public/images/gallery/g6.jpg', title: 'Golden Hour Adornment', category: 'rituals', subtitle: 'Bridal Dressing • Rituals' },
    { src: '/public/images/services/prewedding.jpg', title: 'Sunset by the Waterways', category: 'editorial', subtitle: 'Romantic Vista • Editorial' },
    { src: '/public/images/gallery/g8.jpg', title: 'Intricate Henna Poetry', category: 'editorial', subtitle: 'Kanchipuram Silk • Editorial' },
    { src: '/public/images/gallery/g9.jpg', title: 'The Botanical Walkway', category: 'weddings', subtitle: 'Grand Mandapam • Weddings' },
    { src: '/public/images/gallery/g10.jpg', title: 'Tears of Pure Blessing', category: 'rituals', subtitle: 'Family Blessings • Rituals' },
    { src: '/public/images/gallery/g2.jpg', title: 'Graceful Maternity Silhouette', category: 'maternity', subtitle: 'Maternity Gown • Editorial' },
    { src: '/public/images/gallery/g12.jpg', title: 'Gilded Monochrome Majesty', category: 'editorial', subtitle: 'Haute Couture • Editorial' }
  ];

  const filteredGallery = selectedFilter === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedFilter);

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await dsApi.createEnquiry({
        customer_name: fullName,
        email: fullName.toLowerCase().replace(/[^a-z]/g, '') + '@gmail.com',
        phone,
        event_type: serviceType,
        event_date: weddingDate,
        venue,
        budget: '₹2,50,000',
        source: 'React Public Website Enquiry Form',
        notes: story
      });
      setFormSuccess(true);
      setFullName('');
      setPhone('');
      setWeddingDate('');
      setVenue('');
      setStory('');
    } catch (err) {
      console.error(err);
      alert('Error submitting inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-luxury-noir text-luxury-ivory selection:bg-luxury-gold selection:text-black">
      {/* Film grain texture */}
      <div className="film-grain"></div>

      {/* TOP HERITAGE STRIP */}
      <div className="bg-[#0e0e0e] border-b border-white/10 py-2 px-4 text-xs tracking-widest uppercase text-luxury-champagne/80 font-light flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
          <span className="tracking-widest font-medium text-white">Trichy's No.1 Photography Studio</span>
          <span className="text-white/30 hidden sm:inline">•</span>
          <span className="text-luxury-champagne/70 hidden sm:inline">Kattur, Trichy • 25 Years of Visual Excellence</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-luxury-champagne/70 font-sans">
          <a href="/portal" className="hover:text-luxury-gold text-luxury-gold transition-colors flex items-center gap-1 font-medium px-2 py-0.5 bg-luxury-gold/10 border border-luxury-gold/30 rounded">
            <User className="w-3.5 h-3.5" />
            <span>Client Portal</span>
          </a>
          <a href="/admin" className="hover:text-white text-luxury-champagne transition-colors flex items-center gap-1 font-medium px-2 py-0.5 bg-white/5 border border-white/10 rounded hidden sm:flex">
            <Shield className="w-3.5 h-3.5 text-luxury-gold" />
            <span>Studio Admin</span>
          </a>
          <span className="text-white/20">|</span>
          <a href="https://instagram.com/ds_photography_trichy" target="_blank" rel="noreferrer" className="hover:text-luxury-gold transition-colors flex items-center gap-1.5 font-medium">
            <Camera className="w-3.5 h-3.5 text-luxury-gold" />
            <span>@ds_photography_trichy</span>
          </a>
          <span className="hidden md:inline text-white/30">•</span>
          <a href="tel:9942619744" className="hover:text-luxury-gold transition-colors flex items-center gap-1 font-semibold text-white">
            <PhoneCall className="w-3.5 h-3.5 text-luxury-gold" />
            <span>99426 19744</span>
          </a>
        </div>
      </div>

      {/* STICKY HEADER */}
      <header className="sticky top-0 z-50 glass-nav border-b border-white/[0.08] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 md:h-24">
            
            <a href="#home" className="flex items-center gap-3.5 group">
              <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden p-0.5 border border-luxury-gold/50 group-hover:border-luxury-gold transition-colors bg-black flex items-center justify-center shadow-lg shadow-black/80">
                <img src="/public/ds_logo_circle.png" alt="DS Photography Studio Logo" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl md:text-2xl tracking-[0.16em] font-medium uppercase text-luxury-ivory group-hover:text-luxury-gold transition-colors">
                  DS Photography
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] uppercase tracking-[0.25em] text-luxury-gold font-sans font-bold">Trichy, Kattur</span>
                  <span className="text-[8px] text-white/30">•</span>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-luxury-champagne/70 font-sans">Est. 1999 • 25 Yrs</span>
                </div>
              </div>
            </a>

            <nav className="hidden lg:flex items-center space-x-7 text-[12px] uppercase tracking-[0.22em] font-medium text-luxury-champagne/90">
              <a href="#home" className="hover:text-luxury-gold transition-colors py-1">Home</a>
              <a href="#about" className="hover:text-luxury-gold transition-colors py-1">About DS</a>
              <a href="#services" className="hover:text-luxury-gold transition-colors py-1">Services</a>
              <a href="#specials" className="hover:text-luxury-gold text-luxury-gold transition-colors py-1 flex items-center gap-1">
                <span>Special Offers</span>
                <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-pulse"></span>
              </a>
              <a href="#gallery" className="hover:text-luxury-gold transition-colors py-1">Gallery</a>
              <a href="#testimonials" className="hover:text-luxury-gold transition-colors py-1">Reviews</a>
              <a href="#contact" className="hover:text-luxury-gold transition-colors py-1">Contact</a>
              <a href="/portal" className="text-luxury-gold border-b border-luxury-gold/50 hover:text-white transition-colors py-1 flex items-center gap-1 font-semibold">
                Client Login
              </a>
              <a href="/admin" className="text-luxury-champagne/70 hover:text-luxury-gold transition-colors py-1 flex items-center gap-1 font-medium">
                Admin ERP
              </a>
            </nav>

            <div className="flex items-center gap-3">
              <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20would%20like%20to%20inquire%20about%20booking" target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-luxury-gold text-black hover:bg-luxury-goldLight transition-all duration-300 text-xs uppercase tracking-[0.18em] font-semibold">
                <MessageCircle className="w-4 h-4" />
                <span>Chat: 99426 19744</span>
              </a>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-luxury-ivory hover:text-luxury-gold">
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0c0c0c] border-b border-white/10 px-6 py-8 space-y-4 text-xs uppercase tracking-widest">
            <a href="#home" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-luxury-gold">01. Home</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-luxury-gold">02. About Studio</a>
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-luxury-gold">03. Services & Live Streaming</a>
            <a href="#specials" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-luxury-gold">04. Special Offers</a>
            <a href="#gallery" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-luxury-gold">05. Gallery</a>
            <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-luxury-gold">06. Reviews</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-luxury-gold">07. Contact</a>
            <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
              <a href="/portal" className="py-2.5 text-center bg-luxury-gold text-black font-semibold uppercase">Client Portal Suite</a>
              <a href="/admin" className="py-2.5 text-center border border-white/20 text-luxury-champagne uppercase">Studio Admin ERP</a>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="home" className="relative min-h-[92vh] md:min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className={`slide-bg absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${heroSlide === 0 ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: "url('/public/images/hero/hero-1.jpg')" }}></div>
          <div className={`slide-bg absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${heroSlide === 1 ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: "url('/public/images/hero/hero-2.jpg')" }}></div>
          <div className={`slide-bg absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${heroSlide === 2 ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: "url('/public/images/hero/hero-3.jpg')" }}></div>
          <div className="absolute inset-0 bg-gradient-to-t from-luxury-noir via-luxury-noir/50 to-luxury-noir/65"></div>
          <div className="absolute inset-0 bg-radial from-transparent via-black/40 to-black/85"></div>
        </div>

        <div className="absolute bottom-8 right-8 z-20 hidden md:flex items-center gap-3 text-[11px] tracking-widest uppercase bg-black/75 backdrop-blur-md px-4 py-2 border border-white/15 text-luxury-champagne">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 live-pulse"></span>
          <span className="font-medium text-white">YouTube Live Streaming & Instant Photo Sharing Enabled</span>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center py-20 flex flex-col items-center">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 mb-6 border border-luxury-gold/40 bg-black/60 backdrop-blur-md">
            <span className="w-1.5 h-1.5 bg-luxury-gold rounded-full"></span>
            <span className="text-[11px] md:text-xs uppercase tracking-[0.3em] text-luxury-gold font-medium">
              Trichy's No.1 Photography Studio • Kattur • 25 Years of Trust
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal tracking-tight text-luxury-ivory leading-[1.08] mb-6 max-w-4xl">
            Capturing Soul in <br className="hidden sm:inline" />
            <span className="italic font-light text-luxury-gold font-serif">Timeless Elegance</span>
          </h1>

          <p className="max-w-2xl text-sm sm:text-base md:text-lg text-luxury-champagne/85 font-light leading-relaxed tracking-wide mb-10 font-sans">
            Specializing in <strong>Luxury Weddings, Newborn & Maternity Photoshoots, High-Definition YouTube Live Streaming</strong>, and revolutionary <strong>Instant Photo Sharing</strong> directly to guest mobile phones.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
            <a href="#services" className="w-full sm:w-auto px-8 py-4 bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.22em] hover:bg-luxury-goldLight transition-all duration-300 shadow-xl shadow-luxury-gold/15 flex items-center justify-center gap-2">
              <span>Explore Services & Packages</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>
            <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20would%20like%20to%20book%20a%20shoot%20or%20inquire%20about%20packages" target="_blank" rel="noreferrer" className="w-full sm:w-auto px-8 py-4 border border-luxury-gold/60 text-luxury-ivory hover:border-luxury-gold hover:text-luxury-gold transition-all duration-300 text-xs uppercase tracking-[0.22em] backdrop-blur-sm flex items-center justify-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-luxury-gold" />
              <span>Call / WhatsApp 99426 19744</span>
            </a>
          </div>

          <div className="flex items-center gap-3 mt-14">
            <button onClick={() => setHeroSlide(0)} className={`w-8 h-[2px] transition-all duration-300 ${heroSlide === 0 ? 'bg-luxury-gold' : 'bg-white/20'}`} />
            <button onClick={() => setHeroSlide(1)} className={`w-8 h-[2px] transition-all duration-300 ${heroSlide === 1 ? 'bg-luxury-gold' : 'bg-white/20'}`} />
            <button onClick={() => setHeroSlide(2)} className={`w-8 h-[2px] transition-all duration-300 ${heroSlide === 2 ? 'bg-luxury-gold' : 'bg-white/20'}`} />
          </div>
        </div>

        <a href="#about" className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-luxury-champagne/60 hover:text-luxury-gold transition-colors">
          <span className="text-[9px] uppercase tracking-[0.3em] mb-2">Scroll</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* REAL STUDIO STATS */}
      <section className="border-y border-white/10 bg-[#101010] py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
          <div className="pt-4 md:pt-0">
            <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-luxury-gold mb-1 font-light">25+</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90">Years of Master Artistry</div>
            <div className="text-[10px] text-luxury-muted mt-1 font-light">Trichy • Kattur • Tamil Nadu</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="font-serif text-3xl sm:text-4xl md:text-5xl text-luxury-gold mb-1 font-light">No. 1</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90">Photography Studio in Trichy</div>
            <div className="text-[10px] text-luxury-muted mt-1 font-light">Weddings • Maternity • Kids</div>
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
      <section id="about" className="py-24 md:py-32 px-6 relative overflow-hidden bg-luxury-noir">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">Our Heritage & Community</span>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              A Legacy Crafted in <span className="italic text-luxury-gold font-light">Trichy for 25 Years</span>
            </h2>
            <div className="w-16 h-[1px] bg-luxury-gold mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 grid grid-cols-12 gap-4 relative">
              <div className="col-span-8 relative overflow-hidden shadow-2xl">
                <img src="/public/images/about/studio.jpg" alt="DS Photography Studio Trichy Kattur" className="w-full aspect-[4/5] object-cover filter brightness-95 contrast-105" />
                <div className="absolute -bottom-4 -left-4 bg-[#141414] border border-luxury-gold/50 p-4 shadow-xl hidden sm:block">
                  <span className="block font-serif text-2xl text-luxury-gold">Kattur, Trichy</span>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-luxury-champagne/80">Flagship Studio Location</span>
                </div>
              </div>
              <div className="col-span-4 self-end -ml-6 z-10 shadow-2xl border-2 border-luxury-noir overflow-hidden">
                <img src="/public/images/about/founder.jpg" alt="DS Photography Founder Ganesh Sharma" className="w-full aspect-[3/4] object-cover filter brightness-90" />
                <div className="bg-black/90 p-3 text-center border-t border-white/10">
                  <p className="text-[11px] font-serif text-luxury-ivory italic">Ganesh Sharma</p>
                  <p className="text-[8px] uppercase tracking-widest text-luxury-gold">Lead Visionary • DS</p>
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
      <section id="specials" className="py-20 px-6 bg-[#0f0e0d] border-y border-luxury-gold/30 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-semibold block mb-2">Exclusive Studio Promotions</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-luxury-ivory font-normal">
              Festive Privileges & <span className="italic text-luxury-gold font-light">Client Offers</span>
            </h2>
            <p className="text-xs sm:text-sm text-luxury-champagne/80 font-light mt-3">
              Special booking promotions for upcoming celebrations in Trichy and across Tamil Nadu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#181512] border border-luxury-gold/50 p-8 relative flex flex-col justify-between shadow-xl">
              <div className="absolute -top-3.5 right-6 bg-luxury-gold text-black px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
                Special 50% OFF
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-luxury-champagne/60 mb-2">Mom-to-be Special</div>
                <h3 className="font-serif text-2xl text-luxury-ivory mb-3">Maternity Photoshoot</h3>
                <p className="text-xs text-luxury-champagne/70 leading-relaxed font-light mb-6">
                  Enjoy 50% OFF your maternity session! Professional makeup included. Comfortable home sessions or studio sessions available.
                </p>
                <ul className="text-xs text-luxury-champagne/80 space-y-2 mb-6 font-light">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Makeup Artist Included</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Studio & Home Options</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Digital Gown Retouching</li>
                </ul>
              </div>
              <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography,%20Inquiring%20about%2050%25%20Maternity%20Offer" target="_blank" rel="noreferrer" className="w-full py-3 bg-luxury-gold text-black font-semibold uppercase tracking-widest text-[11px] text-center flex items-center justify-center gap-2">
                <MessageCircle className="w-3.5 h-3.5" /> Claim Maternity Offer
              </a>
            </div>

            <div className="bg-[#181512] border border-luxury-gold/50 p-8 relative flex flex-col justify-between shadow-xl">
              <div className="absolute -top-3.5 right-6 bg-luxury-gold text-black px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
                15% DISCOUNT
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-luxury-champagne/60 mb-2">Festive Privileges</div>
                <h3 className="font-serif text-2xl text-luxury-ivory mb-3">Engagement & Baby Shower</h3>
                <p className="text-xs text-luxury-champagne/70 leading-relaxed font-light mb-6">
                  Celebrate your special day with 15% OFF packages on Engagement and Baby Shower (Valaikappu) shoots.
                </p>
                <ul className="text-xs text-luxury-champagne/80 space-y-2 mb-6 font-light">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Traditional Ritual Coverage</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Candid Couple Moments</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Premium Photobook</li>
                </ul>
              </div>
              <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography,%20Inquiring%20about%2015%25%20Engagement%20Offer" target="_blank" rel="noreferrer" className="w-full py-3 bg-luxury-gold text-black font-semibold uppercase tracking-widest text-[11px] text-center flex items-center justify-center gap-2">
                <MessageCircle className="w-3.5 h-3.5" /> Claim 15% Offer
              </a>
            </div>

            <div className="bg-[#181512] border border-luxury-gold/50 p-8 relative flex flex-col justify-between shadow-xl">
              <div className="absolute -top-3.5 right-6 bg-red-600 text-white px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
                Complimentary Bonus
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-luxury-champagne/60 mb-2">Wedding Celebration Special</div>
                <h3 className="font-serif text-2xl text-luxury-ivory mb-3">Instant Photo Sharing Free</h3>
                <p className="text-xs text-luxury-champagne/70 leading-relaxed font-light mb-6">
                  Book your Wedding Photography with DS Photography Studio and receive <strong>Complimentary Instant Photo Sharing</strong>!
                </p>
                <ul className="text-xs text-luxury-champagne/80 space-y-2 mb-6 font-light">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Free for All Wedding Guests</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Scan QR & Receive Images Fast</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-luxury-gold" /> Instant Social Media Ready</li>
                </ul>
              </div>
              <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography,%20Inquiring%20about%20Wedding%20booking" target="_blank" rel="noreferrer" className="w-full py-3 bg-luxury-gold text-black font-semibold uppercase tracking-widest text-[11px] text-center flex items-center justify-center gap-2">
                <MessageCircle className="w-3.5 h-3.5" /> Reserve Wedding Package
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC SERVICES FROM SUPABASE */}
      <section id="services" className="py-24 md:py-32 px-6 bg-[#0c0c0c] border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">Studio Expertise</span>
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
                Curated Services & <span className="italic text-luxury-gold font-light">Innovations</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-luxury-champagne/70 max-w-md font-light leading-relaxed">
              Connected live to Supabase. Grand weddings, cutting-edge broadcast live streaming, and instant guest delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packages.map((pkg) => (
              <div key={pkg.id} className="glass-card group flex flex-col justify-between transition-all duration-500 overflow-hidden">
                <div className="aspect-[4/3] overflow-hidden bg-black relative">
                  <img src={pkg.image_url || '/public/images/services/wedding.jpg'} alt={pkg.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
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
                    <a href="#contact" className="text-luxury-gold hover:text-white uppercase text-[10px] font-medium tracking-wider flex items-center gap-1">
                      Inquire <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section id="gallery" className="py-24 md:py-32 px-6 bg-luxury-noir relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">Portfolio Anthology</span>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Selected Gallery of <span className="italic text-luxury-gold font-light">Timeless Works</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-14">
            {['all', 'weddings', 'maternity', 'editorial', 'rituals'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFilter(cat)}
                className={`px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium transition-all duration-300 ${
                  selectedFilter === cat
                    ? 'bg-luxury-gold text-black'
                    : 'border border-white/20 text-luxury-champagne hover:border-luxury-gold hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All Works' : cat.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGallery.map((item, idx) => (
              <div 
                key={idx}
                onClick={() => setLightboxIndex(idx)}
                className="cursor-pointer group relative overflow-hidden bg-black/40 border border-white/10 aspect-[4/5]"
              >
                <img src={item.src} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-400 p-6 flex flex-col justify-end">
                  <span className="text-[9px] uppercase tracking-widest text-luxury-gold font-medium">{item.subtitle}</span>
                  <h4 className="font-serif text-xl text-luxury-ivory font-normal">{item.title}</h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-luxury-champagne/80 mt-2 font-light">
                    <Maximize2 className="w-3 h-3 text-luxury-gold" /> Expand Image
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div 
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
        >
          <button 
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 text-white hover:text-luxury-gold p-2"
          >
            <X className="w-8 h-8" />
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length); }}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-luxury-gold p-3"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % filteredGallery.length); }}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-luxury-gold p-3"
          >
            <ChevronRight className="w-8 h-8" />
          </button>

          <div className="max-w-5xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img 
              src={filteredGallery[lightboxIndex].src} 
              alt={filteredGallery[lightboxIndex].title} 
              className="max-h-[75vh] w-auto object-contain border border-white/10 shadow-2xl" 
            />
            <div className="mt-4 text-center">
              <div className="text-[10px] uppercase tracking-[0.3em] text-luxury-gold font-medium mb-1">
                {filteredGallery[lightboxIndex].subtitle}
              </div>
              <div className="font-serif text-2xl text-luxury-ivory">
                {filteredGallery[lightboxIndex].title}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEWS & TESTIMONIALS */}
      <section id="testimonials" className="py-24 md:py-32 px-6 bg-[#0e0e0e] border-t border-white/5 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">Client Happiness</span>
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Words from <span className="italic text-luxury-gold font-light">Our Patrons</span>
            </h2>
            <div className="w-16 h-[1px] bg-luxury-gold mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 sm:p-10 flex flex-col justify-between border-t-2 border-t-luxury-gold/50">
              <div>
                <div className="flex items-center gap-1 text-luxury-gold mb-6">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-luxury-gold" />)}
                </div>
                <p className="font-serif text-lg text-luxury-ivory/90 italic leading-relaxed mb-6 font-light">
                  "The Instant Photo Sharing technology was the biggest hit at our wedding in Trichy! Our relatives were amazed that they could download their photos directly on their phones within minutes. And the album quality is beyond stunning."
                </p>
              </div>
              <div className="pt-6 border-t border-white/10 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full border border-luxury-gold/50 bg-black flex items-center justify-center font-serif text-luxury-gold">
                  SS
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-luxury-ivory">Suresh & Swathi</div>
                  <div className="text-[10px] text-luxury-champagne/60 uppercase tracking-wider">Morangam Hall, Trichy • Wedding</div>
                </div>
              </div>
            </div>

            <div className="glass-card p-8 sm:p-10 flex flex-col justify-between border-t-2 border-t-luxury-gold/50">
              <div>
                <div className="flex items-center gap-1 text-luxury-gold mb-6">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-luxury-gold" />)}
                </div>
                <p className="font-serif text-lg text-luxury-ivory/90 italic leading-relaxed mb-6 font-light">
                  "We booked DS Photography for our maternity shoot at home with their 50% discount offer. The makeup artist they provided was fantastic, and the photo edit made me look and feel like a queen. Truly Trichy's No.1 studio!"
                </p>
              </div>
              <div className="pt-6 border-t border-white/10 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full border border-luxury-gold/50 bg-black flex items-center justify-center font-serif text-luxury-gold">
                  PR
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-luxury-ivory">Priya & Ramesh</div>
                  <div className="text-[10px] text-luxury-champagne/60 uppercase tracking-wider">Kattur, Trichy • Maternity Shoot</div>
                </div>
              </div>
            </div>

            <div className="glass-card p-8 sm:p-10 flex flex-col justify-between border-t-2 border-t-luxury-gold/50">
              <div>
                <div className="flex items-center gap-1 text-luxury-gold mb-6">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-luxury-gold" />)}
                </div>
                <p className="font-serif text-lg text-luxury-ivory/90 italic leading-relaxed mb-6 font-light">
                  "Our family in Singapore and the US was able to watch our entire daughter's wedding live in crystal-clear 4K on YouTube thanks to the DS Photography crew. Zero buffering and professional multi-camera angles."
                </p>
              </div>
              <div className="pt-6 border-t border-white/10 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full border border-luxury-gold/50 bg-black flex items-center justify-center font-serif text-luxury-gold">
                  MN
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-luxury-ivory">M. Natarajan</div>
                  <div className="text-[10px] text-luxury-champagne/60 uppercase tracking-wider">Thillai Nagar, Trichy • Live Stream</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT & SUPABASE ENQUIRY SUBMISSION */}
      <section id="contact" className="py-24 md:py-32 px-6 bg-[#070707] border-t border-white/10 relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            
            <div className="lg:col-span-5 space-y-8">
              <div>
                <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">Direct Studio Booking</span>
                <h2 className="font-serif text-3xl sm:text-5xl text-luxury-ivory font-normal tracking-tight">
                  Get in Touch with <span className="italic text-luxury-gold font-light">DS Studio</span>
                </h2>
                <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light leading-relaxed mt-4">
                  Reserve your wedding date, book a newborn or maternity session, or arrange YouTube live streaming for your event in Trichy. Submissions directly record into our Supabase ERP.
                </p>
              </div>

              <div className="space-y-6 pt-4 border-t border-white/10 text-xs">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-luxury-gold/10 border border-luxury-gold/40 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.16em] text-luxury-ivory font-medium">Studio Location</h4>
                    <p className="text-luxury-champagne/90 font-light mt-1">DS Photography Studio, Kattur, Trichy (Tiruchirappalli), Tamil Nadu – 620019</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-luxury-gold/10 border border-luxury-gold/40 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.16em] text-luxury-ivory font-medium">Direct Phone & WhatsApp</h4>
                    <p className="text-luxury-champagne font-semibold text-sm mt-1">
                      <a href="tel:9942619744" className="hover:text-luxury-gold transition-colors">99426 19744</a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-luxury-gold/10 border border-luxury-gold/40 flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4 text-luxury-gold" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.16em] text-luxury-ivory font-medium">Instagram & Social Channels</h4>
                    <p className="text-luxury-champagne/90 font-light mt-1">
                      <a href="https://instagram.com/ds_photography_trichy" target="_blank" rel="noreferrer" className="hover:text-luxury-gold underline">@ds_photography_trichy</a>
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-[#121212] border border-luxury-gold/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#25D366]/20 border border-[#25D366]/40 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-[#25D366]" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-luxury-ivory">Direct WhatsApp Chat</div>
                    <div className="text-[11px] text-luxury-champagne/70 font-light">99426 19744 • Fast Quote</div>
                  </div>
                </div>
                <a href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20event" target="_blank" rel="noreferrer" className="w-full sm:w-auto px-5 py-2.5 bg-[#25D366] text-black font-semibold uppercase tracking-widest text-[11px] hover:bg-[#20ba5a] transition-colors text-center">
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 glass-card p-8 sm:p-12 relative border border-luxury-gold/30">
              <div className="mb-8 pb-6 border-b border-white/10">
                <h3 className="font-serif text-2xl sm:text-3xl text-luxury-ivory">Booking & Package Inquiry</h3>
                <p className="text-xs text-luxury-champagne/70 font-light mt-1">Directly records to Supabase PostgreSQL database.</p>
              </div>

              <form onSubmit={handleSubmitEnquiry} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90 mb-2 font-medium">Your Name *</label>
                    <input 
                      type="text" 
                      required 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar" 
                      className="w-full bg-[#141414] border border-white/15 px-4 py-3.5 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors" 
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90 mb-2 font-medium">Mobile / WhatsApp Number *</label>
                    <input 
                      type="tel" 
                      required 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="99426 19744" 
                      className="w-full bg-[#141414] border border-white/15 px-4 py-3.5 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90 mb-2 font-medium">Event Date *</label>
                    <input 
                      type="date" 
                      required 
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="w-full bg-[#141414] border border-white/15 px-4 py-3.5 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors" 
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90 mb-2 font-medium">Location / Mandapam *</label>
                    <input 
                      type="text" 
                      required 
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="e.g. Kattur, Thillai Nagar, Trichy" 
                      className="w-full bg-[#141414] border border-white/15 px-4 py-3.5 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90 mb-2 font-medium">Service Required *</label>
                  <select 
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full bg-[#141414] border border-white/15 px-4 py-3.5 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors"
                  >
                    <option value="Wedding & Reception Package (Free Instant Sharing)">Wedding & Reception Package (Free Instant Sharing)</option>
                    <option value="Maternity Photoshoot (50% OFF Special)">Maternity Photoshoot (50% OFF Special)</option>
                    <option value="Engagement / Baby Shower (15% OFF)">Engagement / Baby Shower (15% OFF)</option>
                    <option value="YouTube 4K Multi-Camera Live Streaming">YouTube 4K Multi-Camera Live Streaming</option>
                    <option value="Newborn & Children Shoot">Newborn & Children Shoot</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-luxury-champagne/90 mb-2 font-medium">Additional Requirements & Timings</label>
                  <textarea 
                    rows={3} 
                    value={story}
                    onChange={(e) => setStory(e.target.value)}
                    placeholder="Tell us about the celebration schedule, special requests, or questions..." 
                    className="w-full bg-[#141414] border border-white/15 px-4 py-3 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold transition-colors" 
                  />
                </div>

                <div>
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="w-full py-4 bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.22em] hover:bg-luxury-goldLight transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span>{submitting ? 'Transmitting to Supabase...' : 'Send Booking Inquiry'}</span>
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {formSuccess && (
                  <div className="p-4 bg-luxury-gold/15 border border-luxury-gold text-center text-xs text-luxury-champagne">
                    <span className="text-luxury-gold font-semibold block mb-1">Inquiry Recorded in Supabase!</span>
                    We will review your inquiry immediately. You can also WhatsApp us directly on <strong>99426 19744</strong>.
                  </div>
                )}
              </form>
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#050505] border-t border-white/10 pt-20 pb-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-luxury-champagne/60">
          <div className="flex items-center gap-3">
            <img src="/public/ds_logo_circle.png" alt="DS Logo" className="w-10 h-10 rounded-full border border-luxury-gold/50" />
            <div>
              <span className="font-serif text-lg uppercase tracking-wider text-white">DS Photography Studio</span>
              <span className="block text-[9px] uppercase tracking-widest text-luxury-gold">Trichy's No.1 Photography Studio • Kattur</span>
            </div>
          </div>
          <div>© 1999 – 2026 DS Photography Studio, Trichy. All Rights Reserved.</div>
        </div>
      </footer>
    </div>
  );
};
