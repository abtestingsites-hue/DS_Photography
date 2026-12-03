import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Maximize2, X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PublicHeader, PublicFooter } from '../../components/public/PublicChrome';
import { GALLERY_ITEMS, GALLERY_CATEGORIES } from '../../data/galleryData';
import { dsApi } from '../../services/api';

export const GalleryPage: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | (typeof GALLERY_ITEMS)[number]['category']>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const allItems = dsApi.getPublicGalleryItems();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const filteredGallery =
    selectedFilter === 'all'
      ? allItems
      : allItems.filter((item) => item.category === selectedFilter);

  return (
    <div className="min-h-screen bg-luxury-noir text-luxury-ivory selection:bg-luxury-gold selection:text-black flex flex-col">
      <div className="film-grain"></div>
      <PublicHeader activeKey="none" />

      <main className="flex-1 py-20 md:py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.35em] text-luxury-gold font-medium block mb-3">
              Portfolio Anthology
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-luxury-ivory font-normal tracking-tight">
              Selected Gallery of <span className="italic text-luxury-gold font-light">Timeless Works</span>
            </h1>
            <p className="text-xs sm:text-sm text-luxury-champagne/75 font-light mt-4 leading-relaxed">
              Curated frames from celebrations, sacred rituals, maternity milestones, and editorial couple stories captured by DS Photography Studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-14">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedFilter(cat);
                  setLightboxIndex(null);
                }}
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
                key={item.src}
                onClick={() => setLightboxIndex(idx)}
                className="cursor-pointer group relative overflow-hidden bg-black/40 border border-white/10 aspect-[4/3]"
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className={`w-full h-full object-cover ${item.objectPos} group-hover:scale-105 transition-transform duration-700`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-90 group-hover:opacity-100 transition-all duration-300 p-5 flex flex-col justify-end">
                  <span className="text-[9px] uppercase tracking-widest text-luxury-gold font-medium">{item.subtitle}</span>
                  <h2 className="font-serif text-lg sm:text-xl text-luxury-ivory font-normal leading-snug">{item.title}</h2>
                  <div className="flex items-center gap-1.5 text-[10px] text-luxury-champagne/80 mt-1.5 font-light opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Maximize2 className="w-3 h-3 text-luxury-gold" /> Expand Image
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.22em] hover:bg-luxury-goldLight transition-colors"
            >
              <span>Book Your Celebration</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      {lightboxIndex !== null && (
        <div
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 text-white hover:text-luxury-gold p-2"
            aria-label="Close lightbox"
          >
            <X className="w-8 h-8" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length);
            }}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-luxury-gold p-3"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % filteredGallery.length);
            }}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-luxury-gold p-3"
            aria-label="Next image"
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

      <PublicFooter />
    </div>
  );
};
