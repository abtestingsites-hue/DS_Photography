import React, { useState, useEffect } from 'react';
import { 
  Bookmark, 
  Calendar, 
  CreditCard, 
  Camera, 
  ArrowRight, 
  Video, 
  Download, 
  BookOpen, 
  MessageCircle, 
  Clock, 
  MapPin, 
  Heart, 
  Check, 
  FileText, 
  FileCheck, 
  CheckCircle, 
  LogOut,
  Shield
} from 'lucide-react';
import { dsApi } from '../../services/api';
import type { Booking, TimelineStage, EventSchedule, GalleryImage, AlbumSpread, Payment } from '../../types/database';

export const ClientPortalPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'schedule' | 'gallery' | 'album' | 'payments' | 'documents'>('overview');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [timeline, setTimeline] = useState<TimelineStage[]>([]);
  const [events, setEvents] = useState<EventSchedule[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [albumSpreads, setAlbumSpreads] = useState<AlbumSpread[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  // Load first booking from Supabase
  useEffect(() => {
    async function loadData() {
      try {
        const bookings = await dsApi.getBookings();
        if (bookings.length > 0) {
          const b = bookings[0];
          setBooking(b);
          const [tStages, evts, imgs, spreads, pays] = await Promise.all([
            dsApi.getTimelineStages(b.id),
            dsApi.getEvents(b.id),
            dsApi.getGalleryImages(),
            dsApi.getAlbumSpreads(),
            dsApi.getPayments(b.id)
          ]);
          setTimeline(tStages);
          setEvents(evts);
          setGallery(imgs);
          setAlbumSpreads(spreads);
          setPayments(pays);
        }
      } catch (err) {
        console.error('Error loading client portal data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleApproveSpread = async (spreadId: string) => {
    try {
      await dsApi.updateAlbumSpread(spreadId, { approval_status: 'Approved' });
      setAlbumSpreads(prev => prev.map(s => s.id === spreadId ? { ...s, approval_status: 'Approved' } : s));
      alert('Spread approved in Supabase for fine art printing!');
    } catch (err) {
      console.error(err);
      alert('Failed to update album spread.');
    }
  };

  const handleRequestRevision = async (spreadId: string) => {
    const comment = prompt('Please describe requested modifications for Senior Bookbinder Priya Sundaram:');
    if (!comment) return;
    try {
      await dsApi.updateAlbumSpread(spreadId, { 
        approval_status: 'Revision Requested',
        customer_comments: comment 
      });
      setAlbumSpreads(prev => prev.map(s => s.id === spreadId ? { ...s, approval_status: 'Revision Requested', customer_comments: comment } : s));
      alert('Revision recorded in Supabase.');
    } catch (err) {
      console.error(err);
      alert('Failed to submit revision.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-noir flex items-center justify-center text-luxury-gold font-serif text-xl">
        Accessing Secure Private Vault via Supabase...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-noir text-luxury-ivory flex flex-col font-sans">
      {/* TOP CLIENT STRIP */}
      <div className="bg-[#0f0f0f] border-b border-white/10 py-2.5 px-4 sm:px-8 text-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/" className="flex items-center gap-2 text-luxury-champagne hover:text-luxury-gold transition-colors">
            <span>&larr; Return to Public Website</span>
          </a>
          <span className="text-white/20">|</span>
          <span className="text-luxury-champagne/60 hidden sm:inline">Trichy's No.1 Photography Studio Client Suite</span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-luxury-champagne/90">{booking?.customer?.full_name || 'Radhika & Vikram Singhania'}</span>
            <span className="text-[10px] bg-luxury-gold/20 text-luxury-gold px-2 py-0.5 rounded border border-luxury-gold/40 uppercase">Patron</span>
          </div>
          <a href="/admin" className="hidden md:inline-flex items-center gap-1.5 text-luxury-gold/80 hover:text-luxury-gold text-[11px] uppercase tracking-wider underline">
            <Shield className="w-3.5 h-3.5" /> Switch to Admin ERP
          </a>
          <a href="/" className="text-luxury-champagne/60 hover:text-red-400 text-xs flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </a>
        </div>
      </div>

      {/* PORTAL HEADER */}
      <header className="glass-nav border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-luxury-gold/50 bg-black flex items-center justify-center p-0.5">
                <img src="/public/ds_logo_circle.png" alt="DS Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="font-serif text-xl tracking-[0.15em] uppercase text-luxury-ivory font-medium">DS Photography</h1>
                <span className="text-[9px] uppercase tracking-[0.25em] text-luxury-gold block">
                  Private Client Portal • Booking {booking?.booking_number || 'BK-2026-089'}
                </span>
              </div>
            </div>

            <nav className="hidden lg:flex items-center space-x-6 text-xs uppercase tracking-[0.16em] font-medium text-luxury-champagne/80">
              {(['overview', 'timeline', 'schedule', 'gallery', 'album', 'payments', 'documents'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-6 transition-colors ${
                    activeTab === tab
                      ? 'text-luxury-gold border-b-2 border-luxury-gold'
                      : 'hover:text-luxury-gold'
                  }`}
                >
                  {tab === 'overview' ? 'Overview' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>

            <a href="https://wa.me/919942619744" target="_blank" rel="noreferrer" className="px-4 py-2 bg-[#25D366] text-black text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow">
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Concierge Support</span>
            </a>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden border-t border-white/10 px-4 py-2.5 overflow-x-auto flex items-center space-x-4 text-xs uppercase tracking-wider text-luxury-champagne">
          {(['overview', 'timeline', 'schedule', 'gallery', 'album', 'payments', 'documents'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap ${activeTab === tab ? 'text-luxury-gold font-bold' : ''}`}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      {/* PORTAL MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden glass-card p-8 sm:p-10 border-luxury-gold/30 bg-gradient-to-r from-[#171512] to-[#111111]">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-[11px] uppercase tracking-widest text-luxury-gold mb-3 font-medium">
                    <span className="w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
                    <span>Live Supabase Connected • Stage 09 Ready</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-5xl text-luxury-ivory font-normal">
                    Welcome, <span className="text-luxury-gold italic">{booking?.customer?.full_name || 'Radhika & Vikram'}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-luxury-champagne/80 font-light mt-2 max-w-2xl">
                    Your celebration is <strong>30 days away</strong>. Sun-path analysis and venue scouting at Srirangam Riverfront has been synchronized.
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-black/60 border border-white/10 p-4 shrink-0">
                  <div className="text-center px-3">
                    <div className="font-serif text-3xl text-luxury-gold font-light">30</div>
                    <div className="text-[9px] uppercase tracking-widest text-luxury-champagne/60">Days</div>
                  </div>
                  <span className="text-xl text-white/20">:</span>
                  <div className="text-center px-3">
                    <div className="font-serif text-3xl text-luxury-gold font-light">14</div>
                    <div className="text-[9px] uppercase tracking-widest text-luxury-champagne/60">Hours</div>
                  </div>
                  <span className="text-xl text-white/20">:</span>
                  <div className="text-center px-3">
                    <div className="font-serif text-3xl text-luxury-gold font-light">22</div>
                    <div className="text-[9px] uppercase tracking-widest text-luxury-champagne/60">Mins</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card p-6 border-t-2 border-t-luxury-gold">
                <div className="flex items-center justify-between text-xs text-luxury-champagne/70 mb-2">
                  <span>Booking Ref</span>
                  <Bookmark className="w-4 h-4 text-luxury-gold" />
                </div>
                <div className="font-serif text-2xl text-luxury-ivory font-medium">{booking?.booking_number}</div>
                <div className="text-[11px] text-luxury-gold font-medium mt-1">{booking?.package?.name || 'Imperial Heritage 4K Suite'}</div>
              </div>

              <div className="glass-card p-6 border-t-2 border-t-luxury-gold">
                <div className="flex items-center justify-between text-xs text-luxury-champagne/70 mb-2">
                  <span>Celebration Dates</span>
                  <Calendar className="w-4 h-4 text-luxury-gold" />
                </div>
                <div className="font-serif text-2xl text-luxury-ivory font-medium">{booking?.event_dates}</div>
                <div className="text-[11px] text-luxury-champagne/60 mt-1">{booking?.venue}</div>
              </div>

              <div className="glass-card p-6 border-t-2 border-t-luxury-gold">
                <div className="flex items-center justify-between text-xs text-luxury-champagne/70 mb-2">
                  <span>Investment Status</span>
                  <CreditCard className="w-4 h-4 text-luxury-gold" />
                </div>
                <div className="font-serif text-2xl text-luxury-ivory font-medium">
                  ₹{Number(booking?.paid_amount || 0).toLocaleString('en-IN')} / ₹{Number(booking?.total_amount || 0).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-emerald-400 font-medium mt-1">
                  ₹{(Number(booking?.total_amount || 0) - Number(booking?.paid_amount || 0)).toLocaleString('en-IN')} Outstanding
                </div>
              </div>

              <div className="glass-card p-6 border-t-2 border-t-luxury-gold">
                <div className="flex items-center justify-between text-xs text-luxury-champagne/70 mb-2">
                  <span>Assigned Master Lead</span>
                  <Camera className="w-4 h-4 text-luxury-gold" />
                </div>
                <div className="font-serif text-2xl text-luxury-ivory font-medium">Arjun K.</div>
                <div className="text-[11px] text-luxury-champagne/60 mt-1">Lead Director + 7 Crew Members</div>
              </div>
            </div>

            {/* Production Progress Bar */}
            <div className="glass-card p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-2xl text-luxury-ivory">Production Status</h3>
                  <p className="text-xs text-luxury-champagne/70 font-light mt-0.5">Stage 9 of 17 • 53% Project Milestones Completed</p>
                </div>
                <button onClick={() => setActiveTab('timeline')} className="text-xs text-luxury-gold hover:underline flex items-center gap-1 font-medium">
                  View Full 17 Stages <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full bg-[#1b1b1b] h-3 rounded-full overflow-hidden border border-white/10">
                <div className="bg-gradient-to-r from-luxury-goldDark via-luxury-gold to-luxury-goldLight h-full rounded-full w-[53%] transition-all duration-500"></div>
              </div>

              {/* YouTube Live Stream */}
              <div className="p-4 bg-[#111111] border border-white/10 flex items-start gap-4">
                <div className="w-9 h-9 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Video className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-luxury-ivory">4K YouTube Live Streaming Setup Activated</h4>
                  <p className="text-xs text-luxury-champagne/70 font-light mt-0.5">
                    Your private YouTube broadcast link has been configured in Supabase. Share this URL with relatives globally.
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-[11px] font-mono bg-black/60 px-2 py-1 text-luxury-gold border border-white/10">
                      {booking?.live_stream_url || 'https://youtube.com/live/ds-radhika-vikram-2026'}
                    </span>
                    <button 
                      onClick={() => { navigator.clipboard.writeText(booking?.live_stream_url || ''); alert('Copied stream URL!'); }} 
                      className="text-[10px] uppercase tracking-wider text-luxury-gold hover:underline"
                    >
                      Copy Link
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Chronological Journey</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Master 17-Stage Project Workflow</h2>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Completed</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-luxury-gold animate-pulse"></span> In Progress</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-white/20"></span> Upcoming</span>
              </div>
            </div>

            <div className="relative border-l-2 border-white/15 ml-4 sm:ml-8 space-y-8 py-4">
              {timeline.map((stage) => {
                let badgeColor = 'bg-white/10 text-white/50 border-white/10';
                let dotClass = 'bg-white/30';
                let statusText = 'Upcoming';

                if (stage.status === 'completed') {
                  badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
                  dotClass = 'bg-emerald-500 ring-4 ring-emerald-500/20';
                  statusText = 'Completed';
                } else if (stage.status === 'current') {
                  badgeColor = 'bg-luxury-gold/20 text-luxury-gold border-luxury-gold/40 animate-pulse';
                  dotClass = 'bg-luxury-gold ring-4 ring-luxury-gold/30';
                  statusText = 'In Progress';
                }

                return (
                  <div key={stage.id} className="relative pl-6 sm:pl-8">
                    <span className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full ${dotClass}`}></span>
                    <div className="glass-card p-5 sm:p-6 transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-serif text-luxury-gold/60">
                            Stage {stage.stage_number < 10 ? '0' + stage.stage_number : stage.stage_number}
                          </span>
                          <h4 className="font-serif text-xl text-luxury-ivory font-medium">{stage.stage_name}</h4>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-luxury-champagne/60">{stage.start_date || 'Upcoming'}</span>
                          <span className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded border ${badgeColor}`}>
                            {statusText}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-luxury-champagne/70 font-light leading-relaxed">{stage.customer_notes}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EVENTS SCHEDULE TAB */}
        {activeTab === 'schedule' && (
          <div className="space-y-8">
            <div className="pb-6 border-b border-white/10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Coverage Itinerary</span>
              <h2 className="font-serif text-3xl text-luxury-ivory">Event Schedule & Coverage Logistics</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.map((evt) => (
                <div key={evt.id} className="glass-card p-6 flex flex-col justify-between border-t-2 border-t-luxury-gold">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-luxury-gold font-medium mb-1">{evt.event_date}</div>
                    <h3 className="font-serif text-xl text-luxury-ivory mb-2">{evt.event_name}</h3>
                    <div className="text-xs text-luxury-champagne/80 font-light space-y-2 mb-4">
                      <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-luxury-gold" /> {evt.start_time} - {evt.end_time}</div>
                      <div className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-luxury-gold mt-0.5" /> {evt.venue}</div>
                      <div className="flex items-start gap-2"><Camera className="w-3.5 h-3.5 text-luxury-gold mt-0.5" /> {evt.coverage_details}</div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10 text-[11px] text-luxury-champagne/60">
                    <strong>Assigned Crew:</strong> {evt.assigned_team}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Archival Vault</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Client Photography Gallery</h2>
              </div>
              <button onClick={() => alert('Generating high-res ZIP package...')} className="px-4 py-2 border border-luxury-gold text-luxury-gold text-xs uppercase tracking-wider hover:bg-luxury-gold hover:text-black transition-colors flex items-center gap-2">
                <Download className="w-4 h-4" /> Download Selected High-Res
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallery.map((img) => (
                <div key={img.id} className="glass-card group overflow-hidden relative aspect-[4/5]">
                  <img src={img.storage_path} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black to-transparent">
                    <span className="text-[9px] uppercase tracking-wider text-luxury-gold font-medium">{img.category}</span>
                    <h4 className="font-serif text-lg text-white">{img.title}</h4>
                    <div className="text-[10px] text-luxury-champagne/60 mt-1">
                      {img.metadata?.resolution || '45.7 MP RAW'} • {img.metadata?.lens || '35mm Prime'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ALBUM APPROVAL TAB */}
        {activeTab === 'album' && (
          <div className="space-y-8">
            <div className="pb-6 border-b border-white/10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Fine Art Heirlooms</span>
              <h2 className="font-serif text-3xl text-luxury-ivory">Italian Leather Album Proofing</h2>
            </div>

            <div className="space-y-8">
              {albumSpreads.map((spread) => (
                <div key={spread.id} className="glass-card p-6 sm:p-8 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-medium">Spread Proofing</span>
                      <h3 className="font-serif text-2xl text-luxury-ivory">{spread.title}</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs uppercase tracking-wider px-3 py-1 border rounded ${
                        spread.approval_status === 'Approved' 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : spread.approval_status === 'Revision Requested'
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          : 'bg-white/10 text-white/70 border-white/10'
                      }`}>
                        {spread.approval_status}
                      </span>
                      <button onClick={() => handleApproveSpread(spread.id)} className="px-3.5 py-1.5 bg-emerald-600 text-white text-xs uppercase tracking-wider hover:bg-emerald-500 transition-colors">
                        Approve
                      </button>
                      <button onClick={() => handleRequestRevision(spread.id)} className="px-3.5 py-1.5 border border-amber-500 text-amber-400 text-xs uppercase tracking-wider hover:bg-amber-500 hover:text-black transition-colors">
                        Request Change
                      </button>
                    </div>
                  </div>

                  <div className="aspect-[21/9] bg-black overflow-hidden border border-white/10">
                    <img src={spread.preview_path} alt={spread.title} className="w-full h-full object-cover" />
                  </div>

                  {spread.customer_comments && (
                    <div className="p-3 bg-black/60 border border-white/10 text-xs text-luxury-champagne/80">
                      <strong className="text-luxury-gold">Your Feedback:</strong> "{spread.customer_comments}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAYMENTS TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Financial Ledger</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Invoices, Receipts & Installments</h2>
              </div>
              <a href="https://wa.me/919942619744" target="_blank" rel="noreferrer" className="px-4 py-2 bg-luxury-gold text-black text-xs font-semibold uppercase tracking-wider hover:bg-luxury-goldLight transition-colors flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Make An Installment
              </a>
            </div>

            <div className="glass-card overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                  <tr>
                    <th className="p-4">Receipt</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-mono text-luxury-gold">{p.receipt_number}</td>
                      <td className="p-4">{p.title}</td>
                      <td className="p-4">{p.payment_date}</td>
                      <td className="p-4 font-serif text-base text-luxury-ivory font-medium">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                      <td className="p-4">{p.payment_method}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {p.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 'documents' && (
          <div className="space-y-8">
            <div className="pb-6 border-b border-white/10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Legal & Archival Records</span>
              <h2 className="font-serif text-3xl text-luxury-ivory">Contracts & Official Agreements</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded bg-luxury-gold/15 border border-luxury-gold/40 flex items-center justify-center text-luxury-gold">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg text-luxury-ivory">Master Photography Agreement</h4>
                    <p className="text-xs text-luxury-champagne/60 font-light mt-0.5">Signed • Archival rights & multi-camera coverage</p>
                    <div className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Digitally Signed in Supabase
                    </div>
                  </div>
                </div>
                <button onClick={() => alert('Downloading contract...')} className="p-2 border border-white/20 hover:border-luxury-gold text-luxury-champagne hover:text-white transition-colors">
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="glass-card p-6 flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded bg-luxury-gold/15 border border-luxury-gold/40 flex items-center justify-center text-luxury-gold">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg text-luxury-ivory">Tax Invoice & Receipts</h4>
                    <p className="text-xs text-luxury-champagne/60 font-light mt-0.5">GST Invoice DS-INV-2026-089</p>
                    <div className="text-[10px] text-luxury-gold mt-2 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Verified by Accounts
                    </div>
                  </div>
                </div>
                <button onClick={() => alert('Downloading invoice...')} className="p-2 border border-white/20 hover:border-luxury-gold text-luxury-champagne hover:text-white transition-colors">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-[#050505] border-t border-white/10 py-8 px-6 text-center text-xs text-luxury-champagne/50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>DS Photography Studio • Dedicated Client Experience Concierge • Kattur, Trichy</div>
          <div>Need Immediate Assistance? Call Studio Concierge: <a href="tel:9942619744" className="text-luxury-gold font-medium">99426 19744</a></div>
        </div>
      </footer>
    </div>
  );
};
