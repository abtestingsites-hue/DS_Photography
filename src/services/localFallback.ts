import type { GalleryPortfolioItem } from '../data/galleryData';
import type {
  Package,
  Enquiry,
  Booking,
  Customer,
  TimelineStage,
  EventSchedule,
  Payment,
  GalleryImage,
  AlbumSpread,
  ProductionTask,
  StaffMember,
  Quotation,
  PaymentInstallment
} from '../types/database';

const LOCAL_DB_KEY = 'ds_studio_local_fallback_v1';

export interface ClientCredential {
  id: string;
  booking_id: string;
  booking_number: string;
  customer_name: string;
  email: string;
  phone?: string;
  access_code: string;
  issued_at: string;
}

interface LocalStudioDb {
  packages: Package[];
  customers: Customer[];
  enquiries: Enquiry[];
  bookings: Booking[];
  events: EventSchedule[];
  timeline_stages: TimelineStage[];
  payments: Payment[];
  gallery_images: GalleryImage[];
  public_gallery: GalleryPortfolioItem[];
  album_pages: AlbumSpread[];
  production_tasks: ProductionTask[];
  staff: StaffMember[];
  client_credentials: ClientCredential[];
  quotations: Quotation[];
  payment_installments: PaymentInstallment[];
}

const DEFAULT_PACKAGES: Package[] = [
  {
    id: 'c0000000-0000-0000-0000-000000000001',
    package_code: 'PKG-ROYAL',
    name: 'Imperial Heritage 4K Suite',
    category: 'Weddings',
    description:
      'Comprehensive multi-day wedding coverage documenting intricate rituals, candid emotional tears, family heritage, and celebratory dances with multi-camera mastery.',
    pricing: 450000,
    offer_pricing: 380000,
    included_services: [
      'Full Crew 4K Cinematography',
      'Instant Photo Sharing Free',
      'YouTube 4K Live Broadcast',
      'Hand-Bound Italian Leather Album',
      'Master Drone Cinematography'
    ],
    image_url: '/images/services/wedding.jpg',
    badge: 'Signature',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000008',
    package_code: 'PKG-RITUALS',
    name: 'Sacred Rituals & Temple Weddings',
    category: 'Traditional',
    description:
      'Deep expertise in South Indian wedding rituals documented with religious sanctity and respect.',
    pricing: 160000,
    offer_pricing: 140000,
    included_services: [
      'Traditional Muhurtham Coverage',
      'Silent Shutter Prime Lenses',
      'Family Heritage Portraits',
      'Deluxe Velvet Heirloom Album'
    ],
    image_url: '/images/services/editorial.jpg',
    badge: 'Tradition',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000007',
    package_code: 'PKG-FILMS',
    name: 'Cinematic Wedding Films',
    category: 'Motion Film',
    description:
      'Cinema-grade Hollywood cameras, aerial drone artistry, studio sound recording, and bespoke musical scores.',
    pricing: 120000,
    offer_pricing: 95000,
    included_services: [
      'Teaser + Feature Film',
      '4K HDR Master Color Science',
      'High Fidelity Audio Mastering',
      'Digital Vault Access'
    ],
    image_url: '/images/services/cinematography.jpg',
    badge: 'Motion Film',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000006',
    package_code: 'PKG-PREWED',
    name: 'Pre-Wedding & Love Stories',
    category: 'Pre-Wedding',
    description:
      'Stylized couple sessions set in bespoke architectural monuments, misty coastlines, or ancestral estates with styling direction.',
    pricing: 85000,
    offer_pricing: 75000,
    included_services: [
      'Full Day Destination Shoot',
      'Styling & Moodboard Direction',
      'Cinematic Music Teaser (4K)',
      'Drone Establishing Shots'
    ],
    image_url: '/images/services/prewedding.jpg',
    badge: 'Editorial',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000002',
    package_code: 'PKG-MATERNITY',
    name: 'Divine Motherhood Special',
    category: 'Maternity',
    description:
      'Celebrate the divine transition into motherhood. Studio & comfortable home sessions, professional makeup included, and custom digital gown transformation editing.',
    pricing: 70000,
    offer_pricing: 35000,
    included_services: [
      '50% Special Discount',
      'Professional Makeup Artist Included',
      'Home and Studio Sessions',
      'High-End Digital Gown Retouching',
      'Archival Mini Photobook'
    ],
    image_url: '/images/services/maternity.jpg',
    badge: '50% OFF',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000004',
    package_code: 'PKG-LIVESTREAM',
    name: 'YouTube 4K Multi-Camera Broadcast',
    category: 'Live Stream',
    description:
      'Buffer-free, high-definition multi-camera live streaming for Weddings, Receptions, Birthdays, and Corporate Conferences so loved ones worldwide never miss a moment.',
    pricing: 50000,
    offer_pricing: 42000,
    included_services: [
      'Buffer-Free 1080p / 4K Broadcast',
      'Multi-Camera Audio Switching',
      'Global Family Reach',
      'Private Cloud Recording Link'
    ],
    image_url: '/images/services/livestream.jpg',
    badge: '4K Broadcast',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000003',
    package_code: 'PKG-INSTANT',
    name: 'Instant Guest Photo Sharing Kiosk',
    category: 'Tech',
    description:
      'Photo eduthacha... Phone-ku vandhacha! Guests receive high-res photos on mobile phones instantaneously via QR scan or AI face recognition.',
    pricing: 45000,
    offer_pricing: 0,
    included_services: [
      'Real-Time Delivery',
      'AI Facial Recognition',
      'Instant Social Media Sharing',
      'Complimentary with Wedding Packages'
    ],
    image_url: '/images/services/photosharing.jpg',
    badge: 'Exclusive Tech',
    active: true
  },
  {
    id: 'c0000000-0000-0000-0000-000000000005',
    package_code: 'PKG-NEWBORN',
    name: 'Newborn & Little Smiles',
    category: 'Kids',
    description:
      'Gentle, temperature-controlled studio shoots with sanitized designer props, mythological themes, and candid smiles.',
    pricing: 40000,
    offer_pricing: 32000,
    included_services: [
      'Sanitized Designer Props',
      'Mythological Themes',
      'Safe & Warm Studio Setup',
      'Keepsake Accordion Album'
    ],
    image_url: '/images/services/newborn.jpg',
    badge: 'Newborn',
    active: true
  }
];

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'd0000000-0000-0000-0000-000000000001',
    customer_number: 'CUST-2026-089',
    full_name: 'Radhika & Vikram Singhania',
    email: 'client@singhania.com',
    phone: '+91 98765 43210',
    address: 'Srirangam Riverfront & Trichy Heritage Boulevard',
    profile_id: 'a0000000-0000-0000-0000-000000000002'
  },
  {
    id: 'd0000000-0000-0000-0000-000000000002',
    customer_number: 'CUST-2026-077',
    full_name: 'Suresh & Swathi Kumar',
    email: 'suresh.k@gmail.com',
    phone: '97890 12345',
    address: 'Kattur Main Road, Trichy'
  }
];

const DEFAULT_ENQUIRIES: Enquiry[] = [
  {
    id: 'e0000000-0000-0000-0000-000000000001',
    enquiry_number: 'ENQ-104',
    customer_name: 'Kavitha & Arvind Raj',
    email: 'kavitha.raj@gmail.com',
    phone: '98401 23456',
    event_type: 'Grand Royal Wedding',
    event_date: '2026-12-14',
    venue: 'Srirangam Heritage Mahal, Trichy',
    budget: '₹2,80,000',
    source: 'Instagram (@ds_photography_trichy)',
    status: 'New',
    notes: 'Interested in complete 3-day coverage with instant photo sharing and drone film.',
    created_at: '2026-11-19T10:00:00Z'
  },
  {
    id: 'e0000000-0000-0000-0000-000000000002',
    enquiry_number: 'ENQ-103',
    customer_name: 'Dr. Vignesh & Meenakshi',
    email: 'vignesh.doc@apollo.org',
    phone: '94431 87654',
    event_type: 'Maternity Photoshoot (50% Offer)',
    event_date: '2026-11-28',
    venue: 'DS Studio & Home Session, Kattur',
    budget: '₹35,000',
    source: 'Festive Offer Poster',
    status: 'Quotation Sent',
    notes: 'Requested digital maternity gown styling and makeup artist.',
    created_at: '2026-11-16T10:00:00Z'
  },
  {
    id: 'e0000000-0000-0000-0000-000000000003',
    enquiry_number: 'ENQ-102',
    customer_name: 'Naveen & Shalini',
    email: 'naveen.biz@yahoo.com',
    phone: '99620 54321',
    event_type: 'Engagement & Baby Shower (15% Offer)',
    event_date: '2026-12-05',
    venue: 'Hotel Sangam, Trichy',
    budget: '₹65,000',
    source: 'Friend Recommendation',
    status: 'Contacted',
    notes: 'Wants YouTube Live stream for relatives living in Toronto and London.',
    created_at: '2026-11-14T10:00:00Z'
  }
];

function createTimelineForBooking(bookingId: string, eventDates: string): TimelineStage[] {
  const names = [
    ['Enquiry Submitted', 'completed', 'Completed', 'Initial inquiry received via public concierge portal.'],
    ['Private Consultation Scheduled', 'completed', 'Completed', 'Vision and celebration itinerary reviewed with studio director.'],
    ['Package Selected', 'completed', 'Completed', 'Photography package & cinematography suite chosen.'],
    ['Booking Confirmed', 'completed', 'Completed', 'Celebration dates confirmed on master studio calendar.'],
    ['Contract Signed', 'completed', 'Completed', 'Archival copyright charter & coverage terms digitally executed.'],
    ['Advance Payment Received', 'completed', 'Completed', 'Initial booking deposit received with official numbered receipt.'],
    ['Pre-Event Consultation & Moodboard', 'completed', 'Completed', 'Moodboard finalized: Warm gold undertones and candid documentary focus.'],
    ['Sun-Path & Venue Scouting', 'completed', 'Completed', 'Venue scouting and golden hour angle analysis completed.'],
    ['Event Photography & Film Shoot', 'current', eventDates || 'Scheduled', 'Multi-camera team deployed on location.'],
    ['Editing & Master Color Grading', 'upcoming', 'Scheduled', 'Culling & fine art color grading post-production.'],
    ['Preview Gallery Ready', 'upcoming', 'Scheduled', 'Curated watermarked preview gallery uploaded for couple review.'],
    ['Customer Photo Selection', 'upcoming', 'Scheduled', 'Couple selects signature frames for fine art album.'],
    ['Album Design & Spread Layout', 'upcoming', 'Scheduled', 'Bespoke 40-spread editorial layout crafted by senior bookbinders.'],
    ['Album Approval & Revisions', 'upcoming', 'Scheduled', 'Digital flipbook approval or fine adjustments by client.'],
    ['Italian Leather Printing & Binding', 'upcoming', 'Scheduled', 'Museum-grade archival printing with foil-embossed gold lettering.'],
    ['Final Master Delivery', 'upcoming', 'Scheduled', 'Physical heirloom album box and ultra-high-definition digital vault handover.'],
    ['Project Completed & Archive Stored', 'upcoming', 'Scheduled', 'Master RAW backups placed in 10-year cloud vault.']
  ] as const;

  return names.map(([stage_name, status, start_date, customer_notes], idx) => ({
    id: `${bookingId}-stage-${idx + 1}`,
    booking_id: bookingId,
    stage_number: idx + 1,
    stage_name,
    status,
    start_date,
    customer_visible: true,
    customer_notes
  }));
}

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'f0000000-0000-0000-0000-000000000001',
    booking_number: 'BK-2026-089',
    customer_id: 'd0000000-0000-0000-0000-000000000001',
    quotation_id: 'qtn-demo-001',
    package_id: 'c0000000-0000-0000-0000-000000000001',
    event_type: 'Royal 3-Day Wedding & Reception',
    booking_date: '2026-10-05',
    event_dates: 'Dec 19 - Dec 21, 2026',
    venue: 'Srirangam Riverfront & Morangam Palace, Trichy',
    total_amount: 450000,
    advance_amount: 150000,
    paid_amount: 250000,
    payment_status: 'Partially Paid',
    booking_status: 'In Progress',
    contract_status: 'Signed',
    contract_file: 'DS_Contract_Radhika_Vikram.pdf',
    assigned_team: 'Arjun K. (Lead) + 7 Crew Members',
    live_stream_url: 'https://youtube.com/live/ds-radhika-vikram-2026',
    internal_notes: 'VIP family. Priority grading for Sangeet teaser within 24h.',
    customer: DEFAULT_CUSTOMERS[0],
    package: DEFAULT_PACKAGES[0]
  }
];

const DEFAULT_DB: LocalStudioDb = {
  packages: DEFAULT_PACKAGES,
  customers: DEFAULT_CUSTOMERS,
  enquiries: DEFAULT_ENQUIRIES,
  bookings: DEFAULT_BOOKINGS,
  events: [
    {
      id: 'evt-1',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      event_name: 'Mehendi & Sangeet Soirée',
      event_type: 'Sangeet',
      event_date: '2026-12-19',
      start_time: '05:00 PM',
      end_time: '11:30 PM',
      venue: 'Srirangam Riverfront Courtyard',
      location: 'Trichy',
      coverage_details: '3 Candid Photographers + 2 Cinematographers + Instant Photo Sharing',
      assigned_team: 'Arjun K. (Lead), Karthik R., Vignesh M.',
      status: 'Ready'
    },
    {
      id: 'evt-2',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      event_name: 'Traditional Muhurtham Ceremony',
      event_type: 'Muhurtham',
      event_date: '2026-12-20',
      start_time: '06:30 AM',
      end_time: '11:30 AM',
      venue: 'Morangam Palace Royal Mandapam',
      location: 'Trichy',
      coverage_details: '4 Photographers + 3 Cinematographers + 4K YouTube Live Stream',
      assigned_team: 'Arjun K., Ganesh Sharma (Director), Divya N., Priya S.',
      status: 'Ready'
    }
  ],
  timeline_stages: createTimelineForBooking('f0000000-0000-0000-0000-000000000001', 'Dec 19 - Dec 21, 2026'),
  payments: [
    {
      id: 'pay-1',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      customer_id: 'd0000000-0000-0000-0000-000000000001',
      receipt_number: 'DS-REC-2026-042',
      amount: 150000,
      payment_method: 'Bank Transfer',
      payment_date: '2026-10-10',
      payment_status: 'Paid',
      title: 'Initial Booking Advance (33%)'
    },
    {
      id: 'pay-2',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      customer_id: 'd0000000-0000-0000-0000-000000000001',
      receipt_number: 'DS-REC-2026-079',
      amount: 100000,
      payment_method: 'UPI',
      payment_date: '2026-11-18',
      payment_status: 'Paid',
      title: 'Pre-Event Installment'
    }
  ],
  gallery_images: [
    {
      id: 'img-1',
      gallery_id: '90000000-0000-0000-0000-000000000001',
      storage_path: '/images/services/prewedding.jpg',
      title: 'Pre-Wedding Sunset Reverie',
      category: 'Pre-Wedding',
      metadata: { resolution: '45.7 MP RAW', lens: '85mm f/1.4 Art' }
    },
    {
      id: 'img-2',
      gallery_id: '90000000-0000-0000-0000-000000000001',
      storage_path: '/images/gallery/g6.jpg',
      title: 'Bridal Kanchipuram Silk Elegance',
      category: 'Bridal Portraits',
      metadata: { resolution: '45.7 MP RAW', lens: '50mm f/1.2 L' }
    }
  ],
  album_pages: [
    {
      id: 'alb-1',
      album_id: '80000000-0000-0000-0000-000000000001',
      page_number: 1,
      title: 'Grand Entrance & Floral Shower',
      preview_path: '/images/gallery/g1.jpg',
      approval_status: 'Approved'
    },
    {
      id: 'alb-2',
      album_id: '80000000-0000-0000-0000-000000000001',
      page_number: 2,
      title: 'Sacred Muhurtham Blessings',
      preview_path: '/images/gallery/g3.jpg',
      approval_status: 'Pending'
    }
  ],
  production_tasks: [
    {
      id: 'task-1',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      task_name: 'Sangeet Teaser 4K Color Grading',
      task_category: 'Video Editing',
      deadline: '2026-12-22',
      status: 'In Progress',
      progress: 65
    }
  ],
  staff: [
    {
      id: 'b0000000-0000-0000-0000-000000000001',
      profile_id: 'a0000000-0000-0000-0000-000000000003',
      role: 'Principal Lead Photographer',
      specialization: 'Traditional & Candid Portraits',
      experience: '12 Years',
      phone: '99426 19745',
      availability: 'Booked Dec 19-21',
      active_projects: 4,
      profile: {
        id: 'a0000000-0000-0000-0000-000000000003',
        full_name: 'Arjun K.',
        email: 'photographer@dsphotography.com',
        role: 'PHOTOGRAPHER'
      }
    },
    {
      id: 'b0000000-0000-0000-0000-000000000003',
      profile_id: 'a0000000-0000-0000-0000-000000000004',
      role: 'Lead Colorist & Album Designer',
      specialization: 'Leica Skin Tones & Bookbinding',
      experience: '8 Years',
      phone: '99426 19746',
      availability: 'Studio Post-Production',
      active_projects: 6,
      profile: {
        id: 'a0000000-0000-0000-0000-000000000004',
        full_name: 'Priya Sundaram',
        email: 'editor@dsphotography.com',
        role: 'EDITOR'
      }
    }
  ],
  public_gallery: [],
  client_credentials: [
    {
      id: 'cred-demo-client',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      booking_number: 'BK-2026-089',
      customer_name: 'Radhika & Vikram Singhania',
      email: 'client@singhania.com',
      phone: '+91 98765 43210',
      access_code: 'DS-202689',
      issued_at: '2026-10-05T10:00:00Z'
    }
  ],
  quotations: [
    {
      id: 'qtn-demo-001',
      quotation_number: 'QTN-2026-089',
      enquiry_id: 'e0000000-0000-0000-0000-000000000001',
      package_id: 'c0000000-0000-0000-0000-000000000001',
      customer_name: 'Radhika & Vikram Singhania',
      customer_email: 'client@singhania.com',
      customer_phone: '+91 98765 43210',
      event_type: 'Royal 3-Day Wedding & Reception',
      event_date: '2026-12-19',
      venue: 'Srirangam Riverfront & Morangam Palace, Trichy',
      line_items: [
        {
          id: 'li-1',
          title: 'Imperial Heritage 4K Suite',
          description: '3-day wedding & reception coverage with 4K cinematography and drone',
          category: 'package',
          quantity: 1,
          unit_price: 450000,
          total: 450000
        }
      ],
      subtotal: 450000,
      discount_amount: 0,
      final_amount: 450000,
      valid_until: '2026-11-15',
      notes: 'Includes 4K YouTube Live Stream & Italian Leather Heirloom Album.',
      status: 'Accepted',
      share_token: 'ds-quote-demo-089',
      approved_at: '2026-10-05T09:30:00Z',
      created_at: '2026-10-02T10:00:00Z'
    }
  ],
  payment_installments: [
    {
      id: 'inst-demo-1',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      installment_name: 'Booking Advance',
      amount: 150000,
      due_date: '2026-10-05',
      status: 'Paid',
      paid_at: '2026-10-05T10:15:00Z'
    },
    {
      id: 'inst-demo-2',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      installment_name: 'Pre-Shoot Milestone',
      amount: 100000,
      due_date: '2026-11-15',
      status: 'Paid',
      paid_at: '2026-11-14T14:20:00Z'
    },
    {
      id: 'inst-demo-3',
      booking_id: 'f0000000-0000-0000-0000-000000000001',
      installment_name: 'Final Delivery Balance',
      amount: 200000,
      due_date: '2026-12-15',
      status: 'Pending'
    }
  ]
};

function cloneDefaults(): LocalStudioDb {
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}

export function readLocalDb(): LocalStudioDb {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(LOCAL_DB_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalStudioDb>;
      const defaults = cloneDefaults();
      return {
        ...defaults,
        ...parsed,
        public_gallery: parsed.public_gallery ?? defaults.public_gallery,
        client_credentials: parsed.client_credentials ?? defaults.client_credentials,
        quotations: parsed.quotations ?? defaults.quotations,
        payment_installments: parsed.payment_installments ?? defaults.payment_installments
      };
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  const seeded = cloneDefaults();
  writeLocalDb(seeded);
  return seeded;
}

export function writeLocalDb(db: LocalStudioDb): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function isBackendUnavailableError(err: unknown): boolean {
  const message =
    typeof err === 'string'
      ? err
      : err && typeof err === 'object' && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : String(err ?? '');
  const lower = message.toLowerCase();
  return (
    lower.includes('failed to fetch') ||
    lower.includes('fetch failed') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('enotfound') ||
    lower.includes('econnrefused') ||
    lower.includes('err_name_not_resolved') ||
    lower.includes('request timeout')
  );
}

export function createLocalTimelineStages(bookingId: string, eventDates: string, hasInitialPayment = true): TimelineStage[] {
  const stages = createTimelineForBooking(bookingId, eventDates);
  if (!hasInitialPayment) {
    return stages.map((stage) =>
      stage.stage_number === 6
        ? { ...stage, status: 'upcoming', start_date: 'Scheduled' }
        : stage
    );
  }
  return stages;
}
