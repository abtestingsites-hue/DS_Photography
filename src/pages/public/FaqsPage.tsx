import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, MessageCircle, ArrowRight } from 'lucide-react';
import { PublicHeader, PublicFooter } from '../../components/public/PublicChrome';

interface FaqItem {
  id: string;
  category: 'Bookings & Pricing' | 'Weddings & Rituals' | 'Live Streaming & Tech' | 'Maternity & Newborn';
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Bookings & Pricing',
    question: 'How far in advance should we book DS Photography Studio for our wedding?',
    answer:
      'For auspicious Muhurtham dates in Trichy and across Tamil Nadu, we recommend reserving 3 to 6 months in advance. Last-minute dates may still be available—reach out via our booking form or WhatsApp 99426 19744 for instant calendar confirmation.'
  },
  {
    id: 'faq-2',
    category: 'Bookings & Pricing',
    question: 'What is the booking advance and payment schedule?',
    answer:
      'Dates are locked on our studio calendar with an initial booking advance (typically 30% of the selected package), followed by an installment prior to the event and the final balance upon album layout approval or delivery.'
  },
  {
    id: 'faq-3',
    category: 'Live Streaming & Tech',
    question: 'How does Instant Photo Sharing work for wedding guests?',
    answer:
      'Guests scan a venue QR code and take a quick selfie. Our AI facial recognition system matches and delivers their high-resolution event photos straight to their mobile phone within minutes—and it is complimentary with our Wedding Photography packages.'
  },
  {
    id: 'faq-4',
    category: 'Live Streaming & Tech',
    question: 'Can relatives abroad watch our wedding live without buffering?',
    answer:
      'Yes. Our 4K Multi-Camera YouTube Live Streaming setup uses dedicated broadcast encoders, multi-camera switching, direct mandapam audio feeds, and redundant internet uplinks so family members worldwide can watch smoothly.'
  },
  {
    id: 'faq-5',
    category: 'Weddings & Rituals',
    question: 'Do you travel outside Kattur and Trichy for destination weddings?',
    answer:
      'Yes. While our flagship studio is in Kattur, Trichy, our full photography and cinematography crew regularly covers weddings across Chennai, Coimbatore, Madurai, Tanjore, and destination venues.'
  },
  {
    id: 'faq-6',
    category: 'Weddings & Rituals',
    question: 'When do we receive our edited photos, wedding film, and printed album?',
    answer:
      'Instant guest highlights are delivered live during the event. Curated preview galleries are shared within 10 to 14 days, cinematic films within 3 to 4 weeks, and hand-bound Italian leather albums after your spread approval in the Client Portal.'
  },
  {
    id: 'faq-7',
    category: 'Maternity & Newborn',
    question: 'Is makeup and gown styling included in the 50% OFF Maternity Photoshoot?',
    answer:
      'Yes! Our Mom-to-be special includes a professional makeup artist, digital gown retouching, and your choice of a comfortable home session in Trichy or a controlled studio session at Kattur.'
  },
  {
    id: 'faq-8',
    category: 'Maternity & Newborn',
    question: 'How do you keep newborn photoshoots safe and hygienic?',
    answer:
      'All wraps, props, and backdrops are sanitized before every session, and our studio shooting area is temperature-controlled for newborn comfort, with unhurried breaks for feeding and soothing.'
  }
];

const CATEGORIES: Array<'All' | FaqItem['category']> = [
  'All',
  'Bookings & Pricing',
  'Live Streaming & Tech',
  'Weddings & Rituals',
  'Maternity & Newborn'
];

export const FaqsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqItem['category']>('All');
  const [openId, setOpenId] = useState<string>('faq-1');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const visibleFaqs =
    selectedCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-luxury-noir text-luxury-ivory selection:bg-luxury-gold selection:text-black flex flex-col">
      <div className="film-grain"></div>
      <PublicHeader activeKey="none" />

      <main className="flex-1 py-20 md:py-28 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">
              Concierge Answers
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Frequently Asked <span className="italic text-luxury-gold font-light">Questions</span>
            </h1>
            <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light mt-4 leading-relaxed">
              Everything you need to know about bookings, 4K YouTube live streaming, instant photo sharing, and maternity & newborn sessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-luxury-gold text-black'
                    : 'border border-white/20 text-luxury-champagne hover:border-luxury-gold hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {visibleFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-[#121212] border border-white/10 transition-colors hover:border-luxury-gold/40"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : faq.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[9px] uppercase tracking-[0.25em] text-luxury-gold block mb-1">
                        {faq.category}
                      </span>
                      <span className="font-serif text-lg sm:text-xl text-luxury-ivory">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-luxury-gold shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-luxury-champagne/80 font-light leading-relaxed border-t border-white/5">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-14 p-8 bg-[#121212] border border-luxury-gold/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-serif text-2xl text-luxury-ivory">Still have a question?</h2>
              <p className="text-xs text-luxury-champagne/70 font-light mt-1">
                Speak directly with our Kattur studio team for custom itineraries or package quotes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="https://wa.me/919942619744?text=Hello%20DS%20Photography%20Trichy,%20I%20have%20a%20question%20about%20booking"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-luxury-gold/60 text-luxury-ivory hover:text-luxury-gold text-xs uppercase tracking-[0.18em]"
              >
                <MessageCircle className="w-4 h-4 text-luxury-gold" />
                <span>WhatsApp</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.18em] hover:bg-luxury-goldLight"
              >
                <span>Book Inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
