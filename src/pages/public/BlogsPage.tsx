import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, X, BookOpen } from 'lucide-react';
import { PublicHeader, PublicFooter } from '../../components/public/PublicChrome';

interface BlogPost {
  id: string;
  category: string;
  readTime: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  paragraphs: string[];
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'instant-photo-sharing-guide',
    category: 'Wedding Tech',
    readTime: '4 min read',
    date: 'November 2026',
    title: 'How Instant AI Photo Sharing Transforms Guest Experience at Trichy Weddings',
    excerpt:
      'Guests no longer have to wait weeks for wedding portraits. Discover how our on-site QR & facial recognition kiosk delivers high-resolution images directly to phones in minutes.',
    image: '/images/services/photosharing.jpg',
    paragraphs: [
      'Traditional wedding photography often meant guests waited months before seeing candid photos of themselves celebrating with the couple. At DS Photography Studio, our Instant Photo Sharing workflow bridges that gap in real time.',
      'During the Muhurtham, Sangeet, and Reception, selected frames are synced directly from our cameras to a private event gallery. Guests simply scan a venue QR code and take a quick selfie—AI facial recognition immediately surfaces every photo they appear in.',
      'Best of all, Instant Photo Sharing is included complimentary with our Wedding & Reception packages so every relative and friend leaves with studio-grade memories already on their phone.'
    ]
  },
  {
    id: 'youtube-4k-livestreaming',
    category: 'Broadcast & Film',
    readTime: '5 min read',
    date: 'November 2026',
    title: '4K Multi-Camera YouTube Live Streaming: Connecting Families Worldwide',
    excerpt:
      'From Srirangam mandapams to relatives watching in Singapore, London, and the US—how we engineer buffer-free multi-angle wedding broadcasts.',
    image: '/images/services/livestream.jpg',
    paragraphs: [
      'When loved ones live abroad, a shaky smartphone video call rarely does justice to sacred wedding rituals. Our dedicated broadcast crew deploys multiple cinema cameras, clean audio feeds from the mandapam, and bonded high-speed internet links.',
      'We switch seamlessly between wide ceremonial angles, close-up couple expressions, and family blessings—streaming in crisp HD/4K to a private or unlisted YouTube link that relatives can watch on any TV or phone.',
      'After the celebration concludes, the complete broadcast remains available as an instant replay link for the family.'
    ]
  },
  {
    id: 'maternity-newborn-comfort',
    category: 'Maternity & Kids',
    readTime: '3 min read',
    date: 'October 2026',
    title: 'Preparing for Your Maternity & Newborn Photoshoot: Studio vs. Home Sessions',
    excerpt:
      'Tips on timing, wardrobe styling, makeup, and creating a calm, temperature-controlled environment for expectant mothers and newborns.',
    image: '/images/services/maternity.jpg',
    paragraphs: [
      'The ideal window for a maternity session is between 28 and 34 weeks, when the bump is beautifully defined and you still feel comfortable moving between poses. For newborns, days 7 to 18 offer the calmest, sleepiest studio portraits.',
      'Whether you prefer our Kattur studio setup with sanitized props and controlled lighting, or the comfort of your own home in Trichy, our team brings professional makeup artistry and bespoke digital gown styling.',
      'We pace every session gently around feeding, rest breaks, and family comfort so the experience feels as joyful as the final album.'
    ]
  },
  {
    id: 'golden-hour-storytelling',
    category: 'Editorial Craft',
    readTime: '4 min read',
    date: 'October 2026',
    title: 'Chasing Golden Hour: Timing Outdoor Couple Portraits Around Muhurtham Schedules',
    excerpt:
      'How a 25-minute sunset window after your ceremony can produce timeless editorial portraits without keeping guests waiting.',
    image: '/images/about/studio-setup.jpg',
    paragraphs: [
      'South Indian wedding mornings move quickly from auspicious Muhurtham timings to family group portraits and dining. Planning a brief 20-to-25-minute golden hour walk right before reception twilight gives us the softest directional light of the day.',
      'Our lead photographers scout the venue sun-path in advance so we know exact angles, shaded courtyards, and floral backdrops before you even step outside.',
      'With minimal posing and natural movement, those quiet twenty minutes often become the centerpiece spreads of your Italian leather heirloom album.'
    ]
  }
];

export const BlogsPage: React.FC = () => {
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen bg-luxury-noir text-luxury-ivory selection:bg-luxury-gold selection:text-black flex flex-col">
      <div className="film-grain"></div>
      <PublicHeader activeKey="none" />

      <main className="flex-1 py-20 md:py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">
              DS Studio Journal
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Stories, Guides & <span className="italic text-luxury-gold font-light">Insights</span>
            </h1>
            <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light mt-4 leading-relaxed">
              Practical wedding planning guides, behind-the-scenes craft notes, and photography insights from our Kattur, Trichy studio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {BLOG_POSTS.map((post) => (
              <article
                key={post.id}
                className="glass-card border border-white/10 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-black relative">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4 bg-black/80 border border-luxury-gold/40 px-3 py-1 text-[10px] uppercase tracking-widest text-luxury-gold">
                      {post.category}
                    </div>
                  </div>
                  <div className="p-7 sm:p-8">
                    <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-luxury-champagne/60 mb-3">
                      <span>{post.date}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-luxury-gold" />
                        {post.readTime}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-luxury-ivory group-hover:text-luxury-gold transition-colors leading-snug mb-3">
                      {post.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-7 sm:px-8 pb-7 pt-4 border-t border-white/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-luxury-gold hover:text-white font-semibold transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Article</span>
                  </button>
                  <Link
                    to="/contact"
                    className="text-[11px] uppercase tracking-wider text-luxury-champagne/60 hover:text-luxury-gold transition-colors"
                  >
                    Book Consultation →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      {activePost && (
        <div
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-[#121212] border border-luxury-gold/40 p-6 sm:p-10 relative shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close article"
              className="absolute top-5 right-5 text-luxury-champagne/70 hover:text-luxury-gold p-1"
            >
              <X className="w-6 h-6" />
            </button>

            <span className="text-[10px] uppercase tracking-[0.28em] text-luxury-gold font-semibold block mb-2">
              {activePost.category} • {activePost.readTime}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-luxury-ivory leading-snug mb-6">
              {activePost.title}
            </h2>
            <img
              src={activePost.image}
              alt={activePost.title}
              className="w-full aspect-[16/9] object-cover border border-white/10 mb-6"
            />
            <div className="space-y-4 text-sm text-luxury-champagne/85 font-light leading-relaxed">
              {activePost.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bg-luxury-gold text-black text-xs uppercase tracking-[0.2em] font-semibold hover:bg-luxury-goldLight transition-colors"
              >
                <span>Inquire About This Service</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="text-xs uppercase tracking-widest text-luxury-champagne/70 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
};
