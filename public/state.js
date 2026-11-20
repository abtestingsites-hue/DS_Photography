// DS Photography Studio - Unified Local State Management & Sample Data Engine

const DS_STORAGE_KEY = 'DS_STUDIO_ECOSYSTEM_DATA_V1';

const INITIAL_DATA = {
  // Current logged in session: null | { role: 'admin'|'client'|'staff'|'editor', user: {...} }
  auth: {
    currentUser: null
  },

  // Public Configuration
  settings: {
    studioName: 'DS Photography Studio',
    tagline: "Trichy's No.1 Photography Studio",
    location: 'Kattur, Trichy, Tamil Nadu',
    phone: '99426 19744',
    whatsapp: '919942619744',
    email: 'concierge@dsphotography.com',
    yearsExp: 25,
    established: 1999
  },

  // Users (for Authentication & Role-Based Access)
  users: [
    {
      id: 'USR-01',
      name: 'Ganesh Sharma',
      email: 'admin@dsphotography.com',
      password: 'admin',
      role: 'admin',
      title: 'Founder & Creative Director',
      phone: '99426 19744',
      avatar: './public/images/about/founder.jpg'
    },
    {
      id: 'USR-02',
      name: 'Radhika & Vikram Singhania',
      email: 'client@singhania.com',
      password: 'client',
      role: 'client',
      title: 'Patron',
      bookingId: 'BK-2026-089',
      phone: '+91 98765 43210',
      avatar: './public/images/gallery/g6.jpg'
    },
    {
      id: 'USR-03',
      name: 'Arjun K.',
      email: 'photographer@dsphotography.com',
      password: 'staff',
      role: 'staff',
      title: 'Principal Lead Photographer',
      phone: '99426 19745',
      avatar: './public/images/services/portrait.jpg'
    },
    {
      id: 'USR-04',
      name: 'Priya Sundaram',
      email: 'editor@dsphotography.com',
      password: 'editor',
      role: 'editor',
      title: 'Senior Colorist & Album Designer',
      phone: '99426 19746',
      avatar: './public/images/about/founder.jpg'
    }
  ],

  // 1. Enquiries
  enquiries: [
    {
      id: 'ENQ-104',
      name: 'Kavitha & Arvind Raj',
      email: 'kavitha.raj@gmail.com',
      phone: '98401 23456',
      eventType: 'Grand Royal Wedding',
      eventDate: '2026-12-14',
      venue: 'Srirangam Heritage Mahal, Trichy',
      budget: '₹2,80,000',
      source: 'Instagram (@ds_photography_trichy)',
      status: 'New', // New, Contacted, Quotation Sent, Converted, Lost
      createdDate: '2026-11-19',
      notes: 'Interested in complete 3-day coverage with instant photo sharing and drone film.'
    },
    {
      id: 'ENQ-103',
      name: 'Dr. Vignesh & Meenakshi',
      email: 'vignesh.doc@apollo.org',
      phone: '94431 87654',
      eventType: 'Maternity Photoshoot (50% Offer)',
      eventDate: '2026-11-28',
      venue: 'DS Studio & Home Session, Kattur',
      budget: '₹35,000',
      source: 'Festive Offer Poster',
      status: 'Quotation Sent',
      createdDate: '2026-11-16',
      notes: 'Requested digital maternity gown styling and makeup artist.'
    },
    {
      id: 'ENQ-102',
      name: 'Naveen & Shalini',
      email: 'naveen.biz@yahoo.com',
      phone: '99620 54321',
      eventType: 'Engagement & Baby Shower (15% Offer)',
      eventDate: '2026-12-05',
      venue: 'Hotel Sangam, Trichy',
      budget: '₹65,000',
      source: 'Friend Recommendation',
      status: 'Contacted',
      createdDate: '2026-11-14',
      notes: 'Wants YouTube Live stream for relatives living in Toronto and London.'
    },
    {
      id: 'ENQ-101',
      name: 'Radhika & Vikram Singhania',
      email: 'client@singhania.com',
      phone: '+91 98765 43210',
      eventType: 'Royal Wedding & Reception',
      eventDate: '2026-12-20',
      venue: 'The Leela Palace / Srirangam Riverfront',
      budget: '₹4,50,000',
      source: 'Vogue & Direct Referral',
      status: 'Converted',
      createdDate: '2026-10-02',
      notes: 'Converted to Booking BK-2026-089.'
    }
  ],

  // 2. Bookings
  bookings: [
    {
      id: 'BK-2026-089',
      clientId: 'USR-02',
      clientName: 'Radhika & Vikram Singhania',
      clientEmail: 'client@singhania.com',
      clientPhone: '+91 98765 43210',
      eventType: 'Royal 3-Day Wedding & Reception',
      packageId: 'PKG-ROYAL',
      packageName: 'Imperial Heritage 4K Suite',
      bookingDate: '2026-10-05',
      eventDates: 'Dec 19 - Dec 21, 2026',
      venue: 'Srirangam Riverfront & Morangam Palace, Trichy',
      totalPrice: 450000,
      paidAmount: 250000,
      paymentStatus: 'Partially Paid', // Paid, Partially Paid, Pending, Overdue
      status: 'In Progress', // Confirmed, In Progress, Completed, Cancelled
      assignedLead: 'Arjun K. (Lead Photographer)',
      assignedEditor: 'Priya Sundaram (Senior Colorist)',
      contractSigned: true,
      contractFile: 'DS_Contract_Radhika_Vikram.pdf',
      internalNotes: 'Client VIP family. Priority grading for Sangeet teaser within 24h of event.'
    },
    {
      id: 'BK-2026-077',
      clientId: 'USR-05',
      clientName: 'Suresh & Swathi Kumar',
      clientEmail: 'suresh.k@gmail.com',
      clientPhone: '97890 12345',
      eventType: 'Traditional Tamil Wedding',
      packageId: 'PKG-CLASSIC',
      packageName: 'Grand Muhurtham Elegance',
      bookingDate: '2026-09-12',
      eventDates: 'Nov 24 - Nov 25, 2026',
      venue: 'Vasantha Mandapam, Kattur, Trichy',
      totalPrice: 185000,
      paidAmount: 185000,
      paymentStatus: 'Paid',
      status: 'In Progress',
      assignedLead: 'Arjun K.',
      assignedEditor: 'Priya Sundaram',
      contractSigned: true,
      contractFile: 'DS_Contract_Suresh_Swathi.pdf',
      internalNotes: 'All advances cleared. Includes complimentary instant photo sharing.'
    },
    {
      id: 'BK-2026-065',
      clientId: 'USR-06',
      clientName: 'Priya & Ramesh',
      clientEmail: 'priya.ramesh@gmail.com',
      clientPhone: '98410 98765',
      eventType: 'Maternity & Newborn Suite',
      packageId: 'PKG-MATERNITY',
      packageName: 'Divine Motherhood Special (50% Off)',
      bookingDate: '2026-08-20',
      eventDates: 'Sep 15, 2026',
      venue: 'DS Studio Atelier, Kattur',
      totalPrice: 35000,
      paidAmount: 35000,
      paymentStatus: 'Paid',
      status: 'Completed',
      assignedLead: 'Karthik Raja',
      assignedEditor: 'Priya Sundaram',
      contractSigned: true,
      contractFile: 'DS_Contract_Priya_Ramesh.pdf',
      internalNotes: 'Album hand-delivered. Customer submitted glowing review.'
    }
  ],

  // 3. Detailed Event Timeline Stages (for Booking BK-2026-089)
  // 17-stage workflow configurable by Admin
  timelineStages: [
    { id: 1, title: 'Enquiry Submitted', date: '02 Oct 2026', status: 'completed', desc: 'Initial inquiry received via public concierge portal.', clientVisible: true },
    { id: 2, title: 'Private Consultation Scheduled', date: '04 Oct 2026', status: 'completed', desc: 'Vision and itinerary reviewed with Founder Ganesh Sharma.', clientVisible: true },
    { id: 3, title: 'Package Selected', date: '05 Oct 2026', status: 'completed', desc: 'Imperial Heritage 4K Suite with live stream & photo sharing.', clientVisible: true },
    { id: 4, title: 'Booking Confirmed', date: '05 Oct 2026', status: 'completed', desc: 'Dates Dec 19-21, 2026 reserved on master studio calendar.', clientVisible: true },
    { id: 5, title: 'Contract Signed', date: '08 Oct 2026', status: 'completed', desc: 'Archival copyright charter & coverage terms digitally executed.', clientVisible: true },
    { id: 6, title: 'Advance Payment Received', date: '10 Oct 2026', status: 'completed', desc: 'Initial deposit of ₹1,50,000 received with official receipt.', clientVisible: true },
    { id: 7, title: 'Pre-Event Consultation & Moodboard', date: '28 Oct 2026', status: 'completed', desc: 'Moodboard finalized: Warm gold undertones and candid documentary focus.', clientVisible: true },
    { id: 8, title: 'Sun-Path & Venue Scouting', date: '15 Nov 2026', status: 'completed', desc: 'Srirangam Riverfront location scouted for golden hour angles.', clientVisible: true },
    { id: 9, title: 'Event Photography & Film Shoot', date: '19-21 Dec 2026', status: 'current', desc: 'Shooting 3 days: Mehendi, Sangeet, Muhurtham & Reception.', clientVisible: true, deadline: '21 Dec 2026' },
    { id: 10, title: 'Editing & Master Color Grading', date: 'Pending', status: 'upcoming', desc: 'Selection and Leica/Hasselblad color science post-production.', clientVisible: true },
    { id: 11, title: 'Preview Gallery Ready', date: 'Pending', status: 'upcoming', desc: 'Curated 200+ watermarked preview frames uploaded for couple review.', clientVisible: true },
    { id: 12, title: 'Customer Photo Selection', date: 'Pending', status: 'upcoming', desc: 'Couple selects 120 signature frames for the fine art album.', clientVisible: true },
    { id: 13, title: 'Album Design & Spread Layout', date: 'Pending', status: 'upcoming', desc: 'Custom 40-spread editorial layout crafted by senior bookbinders.', clientVisible: true },
    { id: 14, title: 'Album Approval & Revisions', date: 'Pending', status: 'upcoming', desc: 'Digital flipbook approval or fine adjustments by client.', clientVisible: true },
    { id: 15, title: 'Italian Leather Printing & Binding', date: 'Pending', status: 'upcoming', desc: 'Museum-grade archival printing with foil-embossed gold lettering.', clientVisible: true },
    { id: 16, title: 'Final Master Delivery', date: 'Pending', status: 'upcoming', desc: 'Physical heirloom album box and ultra-high-definition digital vault.', clientVisible: true },
    { id: 17, title: 'Project Completed & Archive Stored', date: 'Pending', status: 'upcoming', desc: 'Master RAW backups placed in 10-year cloud vault.', clientVisible: true }
  ],

  // 4. Multi-Event Schedule under Booking BK-2026-089
  eventsSchedule: [
    {
      id: 'EVT-01',
      bookingId: 'BK-2026-089',
      title: 'Mehendi & Sangeet Soirée',
      date: '19 Dec 2026',
      time: '05:00 PM – 11:30 PM IST',
      venue: 'Srirangam Riverfront Courtyard, Trichy',
      coverage: '3 Candid Photographers + 2 Cinematographers + Instant Photo Sharing',
      team: 'Arjun K. (Lead), Karthik R., Vignesh M.',
      status: 'Ready',
      notes: 'Floral decor backdrop lighting needs 3500K warm fills.'
    },
    {
      id: 'EVT-02',
      bookingId: 'BK-2026-089',
      title: 'Traditional Muhurtham Ceremony',
      date: '20 Dec 2026',
      time: '06:30 AM – 11:30 AM IST',
      venue: 'Morangam Palace Royal Mandapam, Trichy',
      coverage: '4 Photographers + 3 Cinematographers + 4K YouTube Live Stream',
      team: 'Arjun K., Ganesh Sharma (Director), Divya N., Priya S.',
      status: 'Ready',
      notes: 'Sacred fire rituals require silent shutter prime optics.'
    },
    {
      id: 'EVT-03',
      bookingId: 'BK-2026-089',
      title: 'Grand Gala Reception',
      date: '21 Dec 2026',
      time: '06:30 PM – Midnight IST',
      venue: 'Grand Chola Ballroom, Trichy',
      coverage: 'Full Studio Crew + Aerial Drone + Guest Photo Kiosk',
      team: 'Full DS Production Squad (8 members)',
      status: 'Ready',
      notes: 'Stage entrance pyro fireworks scheduled for 07:15 PM sharp.'
    }
  ],

  // 5. Payments & Invoices (for Booking BK-2026-089)
  payments: [
    {
      id: 'PAY-1001',
      bookingId: 'BK-2026-089',
      receiptNo: 'DS-REC-2026-042',
      amount: 150000,
      date: '10 Oct 2026',
      method: 'Bank Transfer (NEFT)',
      status: 'Paid',
      title: 'Initial Booking Advance (33%)',
      notes: 'Confirmed by accounts director.'
    },
    {
      id: 'PAY-1002',
      bookingId: 'BK-2026-089',
      receiptNo: 'DS-REC-2026-079',
      amount: 100000,
      date: '18 Nov 2026',
      method: 'UPI / Direct NetBanking',
      status: 'Paid',
      title: 'Pre-Event Installment',
      notes: 'Received prior to final equipment allocation.'
    },
    {
      id: 'PAY-1003',
      bookingId: 'BK-2026-089',
      receiptNo: 'DS-REC-PENDING',
      amount: 150000,
      dueDate: '18 Dec 2026',
      method: 'Pending',
      status: 'Pending',
      title: 'Event Commencement Payment',
      notes: 'Due 24 hours prior to Mehendi shoot.'
    },
    {
      id: 'PAY-1004',
      bookingId: 'BK-2026-089',
      receiptNo: 'DS-REC-FINAL',
      amount: 50000,
      dueDate: 'On Album Delivery',
      method: 'Pending',
      status: 'Pending',
      title: 'Final Handover Balance',
      notes: 'Payable upon receiving the physical leather heirloom album.'
    }
  ],

  // 6. Client Specific Gallery & Album Proofing
  clientGallery: [
    {
      id: 'CG-01',
      title: 'Pre-Wedding Sunset Reverie',
      category: 'Pre-Wedding',
      src: './public/images/services/prewedding.jpg',
      favorite: true,
      selectedForAlbum: true,
      resolution: '45.7 MP RAW',
      lens: '85mm f/1.4 Art'
    },
    {
      id: 'CG-02',
      title: 'Bridal Kanchipuram Silk Elegance',
      category: 'Bridal Portraits',
      src: './public/images/gallery/g6.jpg',
      favorite: true,
      selectedForAlbum: true,
      resolution: '45.7 MP RAW',
      lens: '50mm f/1.2 L'
    },
    {
      id: 'CG-03',
      title: 'Royal Mandapam Lighting Scout',
      category: 'Ceremony Prep',
      src: './public/images/gallery/g1.jpg',
      favorite: false,
      selectedForAlbum: true,
      resolution: '45.7 MP RAW',
      lens: '24-70mm f/2.8 GM'
    },
    {
      id: 'CG-04',
      title: 'Intricate Temple Jewelry & Henna',
      category: 'Details',
      src: './public/images/gallery/g8.jpg',
      favorite: true,
      selectedForAlbum: false,
      resolution: '45.7 MP RAW',
      lens: '105mm f/2.8 Macro'
    },
    {
      id: 'CG-05',
      title: 'Sunset Walk by the Riverfront',
      category: 'Pre-Wedding',
      src: './public/images/gallery/g7.jpg',
      favorite: false,
      selectedForAlbum: true,
      resolution: '45.7 MP RAW',
      lens: '35mm f/1.4'
    },
    {
      id: 'CG-06',
      title: 'Emotional Blessing from Grandfather',
      category: 'Family Moments',
      src: './public/images/gallery/g10.jpg',
      favorite: true,
      selectedForAlbum: true,
      resolution: '45.7 MP RAW',
      lens: '70-200mm f/2.8'
    }
  ],

  // 7. Album Approval Spreads
  albumSpreads: [
    {
      spreadNo: 1,
      title: 'Spread 01: The Sacred Inception',
      preview: './public/images/gallery/g1.jpg',
      status: 'Approved',
      clientComment: 'Love the monochrome tone on the left page. Perfect layout!'
    },
    {
      spreadNo: 2,
      title: 'Spread 02: Adornment & Heritage Weaves',
      preview: './public/images/gallery/g8.jpg',
      status: 'Revision Requested',
      clientComment: 'Could we swap the secondary photo with the close-up of my grandmother placing the necklace?'
    },
    {
      spreadNo: 3,
      title: 'Spread 03: The Vow by the River',
      preview: './public/images/services/prewedding.jpg',
      status: 'Pending Review',
      clientComment: ''
    }
  ],

  // 8. Studio Staff Members
  staff: [
    { id: 'STF-01', name: 'Arjun K.', role: 'Principal Lead Photographer', experience: '12 Years', phone: '99426 19745', activeProjects: 4, availability: 'Booked Dec 19-21' },
    { id: 'STF-02', name: 'Karthik Raja', role: 'Senior Cinematographer & Drone Pilot', experience: '9 Years', phone: '99426 19747', activeProjects: 3, availability: 'Available' },
    { id: 'STF-03', name: 'Priya Sundaram', role: 'Lead Colorist & Album Art Designer', experience: '8 Years', phone: '99426 19746', activeProjects: 6, availability: 'Studio Post-Production' },
    { id: 'STF-04', name: 'Vignesh Murugan', role: 'Live Streaming & Broadcast Engineer', experience: '6 Years', phone: '99426 19748', activeProjects: 2, availability: 'Available' }
  ],

  // 9. Production Workflow Tracker
  productionTasks: [
    { id: 'PRD-01', project: 'Radhika & Vikram Singhania', stage: 'Pre-Shoot Location Prep', assignee: 'Arjun K.', deadline: 'Dec 18, 2026', status: 'In Progress', progress: 85 },
    { id: 'PRD-02', project: 'Suresh & Swathi Kumar', stage: 'Color Grading & Teaser Cut', assignee: 'Priya Sundaram', deadline: 'Dec 02, 2026', status: 'In Progress', progress: 60 },
    { id: 'PRD-03', project: 'Priya & Ramesh Maternity', stage: 'Archival Print Handover', assignee: 'Karthik Raja', deadline: 'Completed', status: 'Delivered', progress: 100 }
  ]
};

// State Store Functions
const DS_STORE = {
  get: function() {
    const data = localStorage.getItem(DS_STORAGE_KEY);
    if (!data) {
      localStorage.setItem(DS_STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    try {
      return JSON.parse(data);
    } catch(e) {
      return INITIAL_DATA;
    }
  },

  save: function(data) {
    localStorage.setItem(DS_STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('ds_state_updated', { detail: data }));
  },

  reset: function() {
    localStorage.setItem(DS_STORAGE_KEY, JSON.stringify(INITIAL_DATA));
    window.dispatchEvent(new CustomEvent('ds_state_updated', { detail: INITIAL_DATA }));
    return INITIAL_DATA;
  },

  // Auth Helpers
  login: function(email, password) {
    const state = this.get();
    const user = state.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password);
    if (user) {
      state.auth.currentUser = user;
      this.save(state);
      return { success: true, user: user };
    }
    return { success: false, message: 'Invalid email or password.' };
  },

  logout: function() {
    const state = this.get();
    state.auth.currentUser = null;
    this.save(state);
  },

  getCurrentUser: function() {
    const state = this.get();
    return state.auth.currentUser;
  },

  // Enquiry Submission (from Public Website)
  addEnquiry: function(enquiryData) {
    const state = this.get();
    const newEnq = {
      id: 'ENQ-' + (state.enquiries.length + 105),
      name: enquiryData.name,
      email: enquiryData.email,
      phone: enquiryData.phone,
      eventType: enquiryData.eventType,
      eventDate: enquiryData.eventDate,
      venue: enquiryData.venue,
      budget: enquiryData.budget || 'Not specified',
      source: enquiryData.source || 'Website Contact Form',
      status: 'New',
      createdDate: new Date().toISOString().split('T')[0],
      notes: enquiryData.notes || ''
    };
    state.enquiries.unshift(newEnq);
    this.save(state);
    return newEnq;
  },

  // Convert Enquiry to Confirmed Booking
  convertEnquiryToBooking: function(enquiryId) {
    const state = this.get();
    const enq = state.enquiries.find(e => e.id === enquiryId);
    if (!enq) return null;

    enq.status = 'Converted';

    const newBookingId = 'BK-2026-' + String(Math.floor(100 + Math.random() * 900));
    const newBooking = {
      id: newBookingId,
      clientId: 'USR-AUTO-' + Date.now(),
      clientName: enq.name,
      clientEmail: enq.email,
      clientPhone: enq.phone,
      eventType: enq.eventType,
      packageId: 'PKG-CUSTOM',
      packageName: 'Tailored Heritage Celebration Package',
      bookingDate: new Date().toISOString().split('T')[0],
      eventDates: enq.eventDate,
      venue: enq.venue,
      totalPrice: 250000,
      paidAmount: 50000,
      paymentStatus: 'Partially Paid',
      status: 'Confirmed',
      assignedLead: 'Arjun K. (Lead Photographer)',
      assignedEditor: 'Priya Sundaram',
      contractSigned: true,
      contractFile: `DS_Contract_${enq.name.replace(/\s+/g, '_')}.pdf`,
      internalNotes: `Auto-converted from enquiry ${enquiryId}. ${enq.notes}`
    };

    state.bookings.unshift(newBooking);
    this.save(state);
    return newBooking;
  },

  // Update Timeline Stage (Admin)
  updateTimelineStage: function(stageId, updates) {
    const state = this.get();
    const stage = state.timelineStages.find(s => s.id === stageId);
    if (stage) {
      Object.assign(stage, updates);
      this.save(state);
      return stage;
    }
    return null;
  },

  // Record Payment (Admin)
  recordPayment: function(paymentData) {
    const state = this.get();
    const newPayment = {
      id: 'PAY-' + (state.payments.length + 1005),
      bookingId: paymentData.bookingId || 'BK-2026-089',
      receiptNo: 'DS-REC-2026-' + Math.floor(100 + Math.random() * 900),
      amount: Number(paymentData.amount),
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      method: paymentData.method || 'Bank Transfer',
      status: 'Paid',
      title: paymentData.title || 'Studio Installment',
      notes: paymentData.notes || 'Recorded by Authorized Admin.'
    };

    state.payments.unshift(newPayment);

    // Update corresponding booking paidAmount
    const booking = state.bookings.find(b => b.id === newPayment.bookingId);
    if (booking) {
      booking.paidAmount += newPayment.amount;
      if (booking.paidAmount >= booking.totalPrice) {
        booking.paymentStatus = 'Paid';
      } else {
        booking.paymentStatus = 'Partially Paid';
      }
    }

    this.save(state);
    return newPayment;
  },

  // Client Album Review feedback
  submitAlbumFeedback: function(spreadNo, status, comment) {
    const state = this.get();
    const spread = state.albumSpreads.find(s => s.spreadNo === spreadNo);
    if (spread) {
      spread.status = status;
      if (comment) spread.clientComment = comment;
      this.save(state);
      return spread;
    }
    return null;
  },

  // Toggle favorite in Client Gallery
  toggleGalleryFavorite: function(photoId) {
    const state = this.get();
    const photo = state.clientGallery.find(p => p.id === photoId);
    if (photo) {
      photo.favorite = !photo.favorite;
      this.save(state);
      return photo.favorite;
    }
    return false;
  },

  // Toggle album selection in Client Gallery
  toggleAlbumSelection: function(photoId) {
    const state = this.get();
    const photo = state.clientGallery.find(p => p.id === photoId);
    if (photo) {
      photo.selectedForAlbum = !photo.selectedForAlbum;
      this.save(state);
      return photo.selectedForAlbum;
    }
    return false;
  }
};

// Initialize if not present
if (!localStorage.getItem(DS_STORAGE_KEY)) {
  DS_STORE.reset();
}
