export interface GalleryPortfolioItem {
  src: string;
  title: string;
  category: 'weddings' | 'maternity' | 'editorial' | 'rituals';
  subtitle: string;
  objectPos: 'object-center' | 'object-top';
}

export const GALLERY_ITEMS: GalleryPortfolioItem[] = [
  { src: '/images/gallery/g1.jpg', title: 'Golden Hour Bouquet', category: 'weddings', subtitle: 'Bridal Portrait • Weddings', objectPos: 'object-center' },
  { src: '/images/services/maternity.jpg', title: 'Whispers of a New Dawn', category: 'maternity', subtitle: 'Motherhood Keepsakes • Maternity', objectPos: 'object-center' },
  { src: '/images/gallery/g3.jpg', title: 'Petal Shower Celebration', category: 'weddings', subtitle: 'Outdoor Ceremony • Weddings', objectPos: 'object-top' },
  { src: '/images/services/newborn.jpg', title: 'Little Blessing in Slumber', category: 'maternity', subtitle: 'Pure Innocence • Newborn', objectPos: 'object-center' },
  { src: '/images/gallery/g5.jpg', title: 'Vows in Every Touch', category: 'rituals', subtitle: 'Couple Details • Rituals', objectPos: 'object-center' },
  { src: '/images/gallery/g6.jpg', title: 'Forever & Always by the Water', category: 'weddings', subtitle: 'Ceremony Styling • Weddings', objectPos: 'object-center' },
  { src: '/images/services/prewedding.jpg', title: 'Sunset Shore Altar', category: 'editorial', subtitle: 'Destination Vista • Editorial', objectPos: 'object-center' },
  { src: '/images/gallery/g7.jpg', title: 'Rings & Rose Promises', category: 'rituals', subtitle: 'Sacred Exchange • Rituals', objectPos: 'object-center' },
  { src: '/images/gallery/g9.jpg', title: 'Botanical Reception Table', category: 'weddings', subtitle: 'Reception Decor • Weddings', objectPos: 'object-center' },
  { src: '/images/gallery/g10.jpg', title: 'Horizon of Two Hearts', category: 'editorial', subtitle: 'Destination Portraits • Editorial', objectPos: 'object-center' },
  { src: '/images/gallery/g2.jpg', title: 'Coastal Veil Embrace', category: 'weddings', subtitle: 'Seaside Portraits • Weddings', objectPos: 'object-top' },
  { src: '/images/gallery/g11.jpg', title: 'Draped Floral Mandapam Arch', category: 'rituals', subtitle: 'Ceremony Altar • Rituals', objectPos: 'object-center' },
  { src: '/images/gallery/g8.jpg', title: 'Golden Lake Reverie', category: 'editorial', subtitle: 'Couple Portraits • Editorial', objectPos: 'object-top' },
  { src: '/images/gallery/g12.jpg', title: 'Golden Hour Muse', category: 'editorial', subtitle: 'Natural Light • Editorial', objectPos: 'object-top' }
];

export const GALLERY_CATEGORIES: Array<'all' | GalleryPortfolioItem['category']> = [
  'all',
  'weddings',
  'maternity',
  'editorial',
  'rituals'
];
