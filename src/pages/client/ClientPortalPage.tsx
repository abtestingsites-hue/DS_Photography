import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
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
  User,
  Bell,
  Menu,
  GitCommit,
  LayoutDashboard,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { dsApi } from '../../services/api';
import { downloadQuotationDocument, openQuotationPdfPrint } from '../../utils/quotationDocument';
import { useAuthStore } from '../../stores/authStore';
import type { Booking, TimelineStage, EventSchedule, GalleryImage, AlbumSpread, Payment, PaymentInstallment, Quotation } from '../../types/database';

export const ClientPortalPage: React.FC = () => {
  const { subpage, bookingId } = useParams();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'schedule' | 'gallery' | 'album' | 'payments' | 'documents' | 'notifications' | 'profile'>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedStream, setCopiedStream] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [timeline, setTimeline] = useState<TimelineStage[]>([]);
  const [events, setEvents] = useState<EventSchedule[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [albumSpreads, setAlbumSpreads] = useState<AlbumSpread[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [installments, setInstallments] = useState<PaymentInstallment[]>([]);
  const [approvedQuotation, setApprovedQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Client Installment Payment Modal State
  const [installmentModalOpen, setInstallmentModalOpen] = useState(false);
  const [payInstallmentId, setPayInstallmentId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Bank Transfer' | 'Card' | 'Cash'>('UPI');
  const [payRef, setPayRef] = useState('');
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [payMessage, setPayMessage] = useState('');

  // Sync route param with active tab
  useEffect(() => {
    if (subpage === 'bookings' || !subpage) setActiveTab('overview');
    else if (subpage === 'timeline') setActiveTab('timeline');
    else if (subpage === 'events') setActiveTab('schedule');
    else if (subpage === 'gallery') setActiveTab('gallery');
    else if (subpage === 'albums') setActiveTab('album');
    else if (subpage === 'payments') setActiveTab('payments');
    else if (subpage === 'documents') setActiveTab('documents');
    else if (subpage === 'notifications') setActiveTab('notifications');
    else if (subpage === 'profile') setActiveTab('profile');
  }, [subpage]);

  // Load data from Supabase
  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const bookings = await dsApi.getBookings();
      if (bookings.length > 0) {
        let target: Booking | undefined;
        if (bookingId) {
          target = bookings.find(b => b.booking_number === bookingId || b.id === bookingId);
        }
        if (!target && currentUser?.role === 'CLIENT') {
          target = bookings.find(
            b => b.customer?.email?.toLowerCase() === currentUser.email.toLowerCase()
          );
        }
        if (!target) {
          target = bookings[0];
        }
        setBooking(target);
        const [tStages, evts, imgs, spreads, pays, insts, quotes] = await Promise.all([
          dsApi.getTimelineStages(target.id),
          dsApi.getEvents(target.id),
          dsApi.getGalleryImages(target.id),
          dsApi.getAlbumSpreads(target.id),
          dsApi.getPayments(target.id),
          dsApi.getInstallments(target.id).catch(() => []),
          target.enquiry_id || target.quotation_id
            ? dsApi.getQuotations(target.enquiry_id).catch(() => [])
            : Promise.resolve([])
        ]);
        setTimeline(tStages);
        setEvents(evts);
        setGallery(imgs);
        setAlbumSpreads(spreads);
        setPayments(pays);
        setInstallments(insts);
        const matchedQuote =
          quotes.find((q) => q.id === target?.quotation_id) ||
          quotes.find((q) => q.status === 'Accepted') ||
          quotes[0] ||
          null;
        setApprovedQuotation(matchedQuote);
      } else {
        setBooking(null);
      }
    } catch (err) {
      console.error('Error loading client portal data:', err);
      setLoadError('Unable to connect to the studio vault right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [bookingId, currentUser?.email, currentUser?.role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openInstallmentModal = (inst?: PaymentInstallment) => {
    const outstanding = Math.max(0, Number(booking?.total_amount || 0) - Number(booking?.paid_amount || 0));
    const firstPending = inst || installments.find((i) => i.status !== 'Paid');
    setPayInstallmentId(firstPending?.id || '');
    setPayAmount(String(firstPending ? firstPending.amount : outstanding));
    setPayMethod('UPI');
    setPayRef('');
    setPayMessage('');
    setInstallmentModalOpen(true);
  };

  const handleClientInstallmentPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    const amountNum = Number(payAmount || 0);
    if (amountNum <= 0) {
      setPayMessage('Please enter a valid payment amount.');
      return;
    }
    setPaySubmitting(true);
    setPayMessage('');
    try {
      const selectedInst = installments.find((i) => i.id === payInstallmentId);
      await dsApi.recordPayment({
        booking_id: booking.id,
        customer_id: booking.customer_id,
        installment_id: payInstallmentId || undefined,
        amount: amountNum,
        payment_method: payMethod,
        title: selectedInst ? selectedInst.installment_name : 'Client Portal Installment',
        notes: payRef.trim() ? `Ref: ${payRef.trim()}` : 'Submitted via Client Portal'
      });
      setInstallmentModalOpen(false);
      await loadData();
    } catch (err) {
      console.error(err);
      setPayMessage('Unable to process payment right now. Please try again.');
    } finally {
      setPaySubmitting(false);
    }
  };

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    const suffix = bookingId ? `/${bookingId}` : '';
    if (tab === 'overview') navigate(`/client-portal/bookings${suffix}`);
    else if (tab === 'timeline') navigate(`/client-portal/timeline${suffix}`);
    else if (tab === 'schedule') navigate(`/client-portal/events${suffix}`);
    else if (tab === 'gallery') navigate(`/client-portal/gallery${suffix}`);
    else if (tab === 'album') navigate(`/client-portal/albums${suffix}`);
    else if (tab === 'payments') navigate(`/client-portal/payments${suffix}`);
    else if (tab === 'documents') navigate(`/client-portal/documents${suffix}`);
    else if (tab === 'notifications') navigate(`/client-portal/notifications${suffix}`);
    else if (tab === 'profile') navigate(`/client-portal/profile${suffix}`);
  };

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

  const handleCopyStreamLink = async () => {
    const url = booking?.live_stream_url || 'https://youtube.com/live/ds-radhika-vikram-2026';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedStream(true);
      setTimeout(() => setCopiedStream(false), 2500);
    } catch {
      alert(`Live Stream URL: ${url}`);
    }
  };

  const triggerTextDownload = (filename: string, content: string) => {
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert(`Prepared ${filename}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-noir flex items-center justify-center text-luxury-gold font-serif text-xl">
        Accessing Secure Private Vault via Supabase...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-luxury-noir text-luxury-ivory flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="font-serif text-2xl text-luxury-gold">Client Portal Connection Issue</p>
        <p className="text-xs text-luxury-champagne/70 max-w-md">{loadError}</p>
        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="px-5 py-2.5 bg-luxury-gold text-black text-xs font-semibold uppercase tracking-wider hover:bg-luxury-goldLight"
          >
            Retry Connection
          </button>
          <Link to="/" className="px-5 py-2.5 border border-white/20 text-xs uppercase tracking-wider hover:border-luxury-gold">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-luxury-noir text-luxury-ivory flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="font-serif text-2xl text-luxury-gold">No Active Booking Found</p>
        <p className="text-xs text-luxury-champagne/70 max-w-md">
          We could not locate an active booking linked to {currentUser?.email || 'your account'}.
        </p>
        <div className="flex items-center gap-3">
          {currentUser?.role !== 'CLIENT' && (
            <Link to="/studio-admin" className="px-5 py-2.5 bg-luxury-gold text-black text-xs font-semibold uppercase tracking-wider">
              Back to Studio Admin
            </Link>
          )}
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="px-5 py-2.5 border border-white/20 text-xs uppercase tracking-wider hover:border-luxury-gold"
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  const totalStages = timeline.length || 17;
  const completedStages = timeline.filter(s => s.status === 'completed').length;
  const currentStage = timeline.find(s => s.status === 'current');
  const progressPercent = timeline.length > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

  const nextEventDate = events
    .map(e => e.event_date ? new Date(e.event_date) : null)
    .filter((d): d is Date => d !== null && !Number.isNaN(d.getTime()) && d.getTime() > Date.now())
    .sort((a, b) => a.getTime() - b.getTime())[0];
  const diffMs = nextEventDate ? Math.max(0, nextEventDate.getTime() - Date.now()) : null;
  const countdownDays = diffMs !== null ? Math.floor(diffMs / (1000 * 60 * 60 * 24)) : null;
  const countdownHours = diffMs !== null ? Math.floor((diffMs / (1000 * 60 * 60)) % 24) : null;
  const countdownMins = diffMs !== null ? Math.floor((diffMs / (1000 * 60)) % 60) : null;

  return (
    <div className="bg-[#080808] text-luxury-ivory min-h-screen flex font-sans">
      {/* LEFT SIDEBAR (Matches Studio Admin UI) */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0d0d0d] border-r border-white/10 flex flex-col justify-between shrink-0 transition-all duration-300 z-30`}>
        <div>
          <div className="h-20 border-b border-white/10 px-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-luxury-gold/50 bg-black overflow-hidden flex items-center justify-center p-0.5 shrink-0">
              <img src="/ds_logo_circle.png" alt="DS Logo" className="w-full h-full object-cover" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <span className="font-serif text-lg tracking-wider uppercase text-luxury-ivory font-medium block truncate">DS Studio</span>
                <span className="text-[9px] uppercase tracking-widest text-luxury-gold block truncate">
                  Client • {booking?.booking_number || 'BK-2026-089'}
                </span>
              </div>
            )}
          </div>

          <nav aria-label="Client Portal Navigation" className="py-6 px-3 space-y-1 text-xs">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'timeline', label: '17-Stage Timeline', icon: GitCommit },
              { id: 'schedule', label: 'Events Schedule', icon: Calendar },
              { id: 'gallery', label: 'Client Gallery', icon: ImageIcon, count: gallery.length },
              { id: 'album', label: 'Album Proofing', icon: BookOpen, count: albumSpreads.length },
              { id: 'payments', label: 'Payments & Ledger', icon: CreditCard },
              { id: 'documents', label: 'Documents', icon: FileText },
              { id: 'notifications', label: 'Notifications', icon: Bell },
              { id: 'profile', label: 'Client Profile', icon: User }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id as any)}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-r transition-colors ${
                    activeTab === item.id
                      ? 'bg-luxury-gold/15 text-luxury-gold border-l-2 border-luxury-gold font-semibold'
                      : 'text-luxury-champagne hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {sidebarOpen && <span className="truncate">{item.label}</span>}
                  </div>
                  {sidebarOpen && item.count !== undefined && (
                    <span className="bg-luxury-gold/20 text-luxury-gold px-1.5 py-0.5 rounded text-[10px] font-bold">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {sidebarOpen && (
          <div className="p-4 border-t border-white/10 bg-[#0a0a0a] space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={currentUser?.avatar || '/images/gallery/g6.jpg'}
                alt={booking.customer?.full_name || currentUser?.full_name || 'Client'}
                className="w-9 h-9 rounded-full object-cover border border-luxury-gold/50 shrink-0"
              />
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-luxury-ivory truncate">
                  {booking.customer?.full_name || currentUser?.full_name || 'Patron'}
                </div>
                <div className="text-[10px] text-luxury-gold uppercase tracking-wider">
                  {currentUser?.role === 'CLIENT' ? 'Client Vault' : 'Admin Preview'}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-white/5">
              <Link to="/" className="text-luxury-champagne/70 hover:text-luxury-gold text-[11px] transition-colors">
                &larr; Back to Website
              </Link>
              <button
                type="button"
                onClick={() => { logout(); navigate('/login'); }}
                className="text-luxury-champagne/60 hover:text-red-400 flex items-center gap-1 text-[11px] transition-colors"
              >
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Bar */}
        <header className="h-20 bg-[#0b0b0b] border-b border-white/10 px-6 sm:px-10 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-luxury-champagne hover:text-white shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block truncate">
              <div className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold font-medium">
                Private Client Portal
              </div>
              <div className="text-xs text-luxury-champagne/80 truncate">
                {booking?.booking_number} • {booking?.package?.name || booking?.event_type}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://wa.me/919942619744"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#25D366] hover:bg-[#20ba5a] text-black text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Chat on WhatsApp</span>
            </a>
          </div>
        </header>

        {/* PORTAL MAIN CONTENT */}
        <main className="p-6 sm:p-10 space-y-10 flex-1">
        {/* OVERVIEW / BOOKINGS TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden glass-card p-8 sm:p-10 border-luxury-gold/30 bg-gradient-to-r from-[#171512] to-[#111111]">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-luxury-gold/15 border border-luxury-gold/40 text-[11px] uppercase tracking-widest text-luxury-gold mb-3 font-medium">
                    <span className="w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
                    <span>
                      Live Supabase Connected • {currentStage ? `Stage ${String(currentStage.stage_number).padStart(2, '0')}: ${currentStage.stage_name}` : `${booking.booking_status}`}
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-5xl text-luxury-ivory font-normal">
                    Welcome, <span className="text-luxury-gold italic">{booking.customer?.full_name || 'Patron'}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-luxury-champagne/80 font-light mt-2 max-w-2xl">
                    {countdownDays !== null
                      ? <>Your celebration is <strong>{countdownDays} days away</strong> at {booking.venue}.</>
                      : <>Celebration schedule: <strong>{booking.event_dates}</strong> at {booking.venue}.</>}
                  </p>
                </div>

                {countdownDays !== null && (
                  <div className="flex items-center gap-3 bg-black/60 border border-white/10 p-4 shrink-0">
                    <div className="text-center px-3">
                      <div className="font-serif text-3xl text-luxury-gold font-light">{countdownDays}</div>
                      <div className="text-[9px] uppercase tracking-widest text-luxury-champagne/60">Days</div>
                    </div>
                    <span className="text-xl text-white/20">:</span>
                    <div className="text-center px-3">
                      <div className="font-serif text-3xl text-luxury-gold font-light">{countdownHours}</div>
                      <div className="text-[9px] uppercase tracking-widest text-luxury-champagne/60">Hours</div>
                    </div>
                    <span className="text-xl text-white/20">:</span>
                    <div className="text-center px-3">
                      <div className="font-serif text-3xl text-luxury-gold font-light">{countdownMins}</div>
                      <div className="text-[9px] uppercase tracking-widest text-luxury-champagne/60">Mins</div>
                    </div>
                  </div>
                )}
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
                <div className="font-serif text-2xl text-luxury-ivory font-medium">{booking.assigned_team || 'Arjun K. & Senior Crew'}</div>
                <div className="text-[11px] text-luxury-champagne/60 mt-1">Assigned Production Squad</div>
              </div>
            </div>

            {/* Production Progress Bar */}
            <div className="glass-card p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-2xl text-luxury-ivory">Production Status</h3>
                  <p className="text-xs text-luxury-champagne/70 font-light mt-0.5">
                    {completedStages} of {totalStages} Stages Completed • {progressPercent}% Project Milestones Completed
                  </p>
                </div>
                <button onClick={() => handleTabChange('timeline')} className="text-xs text-luxury-gold hover:underline flex items-center gap-1 font-medium">
                  View Full {totalStages} Stages <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full bg-[#1b1b1b] h-3 rounded-full overflow-hidden border border-white/10">
                <div
                  className="bg-gradient-to-r from-luxury-goldDark via-luxury-gold to-luxury-goldLight h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                ></div>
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
                      type="button"
                      onClick={handleCopyStreamLink}
                      className="text-[10px] uppercase tracking-wider text-luxury-gold hover:underline"
                    >
                      {copiedStream ? 'Copied!' : 'Copy Link'}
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

            {events.length === 0 ? (
              <div className="glass-card p-8 text-center text-xs text-luxury-champagne/60">
                No event schedule entries added for this booking yet.
              </div>
            ) : (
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
            )}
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
              <button
                type="button"
                onClick={() =>
                  triggerTextDownload(
                    `DS_Gallery_${booking.booking_number}.txt`,
                    `DS Photography Studio - Gallery Selection\nBooking: ${booking.booking_number}\n\n` +
                      gallery.map((g, i) => `${i + 1}. ${g.title} (${g.storage_path})`).join('\n')
                  )
                }
                className="px-4 py-2 border border-luxury-gold text-luxury-gold text-xs uppercase tracking-wider hover:bg-luxury-gold hover:text-black transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Download Selected High-Res
              </button>
            </div>

            {gallery.length === 0 ? (
              <div className="glass-card p-8 text-center text-xs text-luxury-champagne/60">
                Your archival gallery images will appear here once uploaded by the studio team.
              </div>
            ) : (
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
            )}
          </div>
        )}

        {/* ALBUM APPROVAL TAB */}
        {activeTab === 'album' && (
          <div className="space-y-8">
            <div className="pb-6 border-b border-white/10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Fine Art Heirlooms</span>
              <h2 className="font-serif text-3xl text-luxury-ivory">Italian Leather Album Proofing</h2>
            </div>

            {albumSpreads.length === 0 ? (
              <div className="glass-card p-8 text-center text-xs text-luxury-champagne/60">
                No album proofing spreads are ready for this booking yet.
              </div>
            ) : (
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
            )}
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
              <button
                type="button"
                onClick={() => openInstallmentModal()}
                disabled={Math.max(0, Number(booking.total_amount) - Number(booking.paid_amount)) <= 0}
                className="px-4 py-2 bg-luxury-gold text-black text-xs font-semibold uppercase tracking-wider hover:bg-luxury-goldLight transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" /> Make An Installment
              </button>
            </div>

            {/* Balance Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-card p-4">
                <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Total Package</div>
                <div className="font-serif text-2xl text-luxury-ivory mt-1">₹{Number(booking.total_amount).toLocaleString('en-IN')}</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Amount Paid</div>
                <div className="font-serif text-2xl text-emerald-400 mt-1">₹{Number(booking.paid_amount).toLocaleString('en-IN')}</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Outstanding Balance</div>
                <div className="font-serif text-2xl text-luxury-gold mt-1">
                  ₹{Math.max(0, Number(booking.total_amount) - Number(booking.paid_amount)).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Payment Installment Schedule */}
            {installments.length > 0 && (
              <div className="glass-card overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 bg-white/5 flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold">Scheduled Payment Milestones</span>
                  <span className="text-[11px] text-luxury-champagne/60">
                    {installments.filter((i) => i.status === 'Paid').length} of {installments.length} Paid
                  </span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                    <tr>
                      <th className="p-4">Milestone</th>
                      <th className="p-4">Due Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                    {installments.map((inst) => (
                      <tr key={inst.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4 text-luxury-ivory font-medium">{inst.installment_name}</td>
                        <td className="p-4">{inst.due_date || 'Upon Milestone'}</td>
                        <td className="p-4 font-serif text-base text-luxury-ivory">₹{Number(inst.amount).toLocaleString('en-IN')}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-medium border ${
                            inst.status === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : inst.status === 'Overdue'
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          }`}>
                            {inst.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {inst.status !== 'Paid' ? (
                            <button
                              type="button"
                              onClick={() => openInstallmentModal(inst)}
                              className="px-3 py-1 bg-luxury-gold hover:bg-luxury-goldLight text-black text-[10px] font-semibold uppercase tracking-wider"
                            >
                              Pay Now
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-400">Paid</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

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
                <button
                  type="button"
                  aria-label="Download Master Photography Agreement"
                  onClick={() =>
                    triggerTextDownload(
                      `DS_Contract_${booking.booking_number}.txt`,
                      `DS PHOTOGRAPHY STUDIO - MASTER PHOTOGRAPHY AGREEMENT\nBooking: ${booking.booking_number}\nClient: ${booking.customer?.full_name || ''}\nEvent Dates: ${booking.event_dates}\nVenue: ${booking.venue}\nTotal Investment: ₹${Number(booking.total_amount).toLocaleString('en-IN')}\nStatus: ${booking.contract_status}\n`
                    )
                  }
                  className="p-2 border border-white/20 hover:border-luxury-gold text-luxury-champagne hover:text-white transition-colors"
                >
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
                <button
                  type="button"
                  aria-label="Download Tax Invoice and Receipts"
                  onClick={() =>
                    triggerTextDownload(
                      `DS_Invoice_${booking.booking_number}.txt`,
                      `DS PHOTOGRAPHY STUDIO - TAX INVOICE & RECEIPTS\nBooking: ${booking.booking_number}\nClient: ${booking.customer?.full_name || ''}\nTotal: ₹${Number(booking.total_amount).toLocaleString('en-IN')}\nPaid: ₹${Number(booking.paid_amount).toLocaleString('en-IN')}\n` +
                        payments.map((p) => `- ${p.receipt_number}: ₹${Number(p.amount).toLocaleString('en-IN')} (${p.payment_method})`).join('\n')
                    )
                  }
                  className="p-2 border border-white/20 hover:border-luxury-gold text-luxury-champagne hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

              {approvedQuotation && (
                <div className="glass-card p-6 md:col-span-2 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded bg-luxury-gold/15 border border-luxury-gold/40 flex items-center justify-center text-luxury-gold">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-serif text-lg text-luxury-ivory">
                          Approved Studio Quotation ({approvedQuotation.quotation_number})
                        </h4>
                        <p className="text-xs text-luxury-champagne/60 font-light mt-0.5">
                          Final Package Investment: ₹{Number(approvedQuotation.final_amount).toLocaleString('en-IN')} • Status: {approvedQuotation.status}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Save Approved Quotation as PDF"
                        onClick={() => openQuotationPdfPrint(approvedQuotation)}
                        className="px-3 py-1.5 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black text-[11px] uppercase tracking-wider font-semibold transition-colors"
                      >
                        Save PDF
                      </button>
                      <button
                        type="button"
                        aria-label="Download Approved Quotation"
                        onClick={() => downloadQuotationDocument(approvedQuotation)}
                        className="p-2 border border-white/20 hover:border-luxury-gold text-luxury-champagne hover:text-white transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-white/10 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-luxury-champagne/80">
                    {approvedQuotation.line_items.map((li) => (
                      <div key={li.id} className="flex justify-between bg-white/5 px-3 py-2">
                        <span>{li.title}</span>
                        <span className="font-mono text-luxury-ivory">₹{Number(li.total).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-white/10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Studio Announcements</span>
              <h2 className="font-serif text-3xl text-luxury-ivory">Client Alerts & Notifications</h2>
            </div>
            <div className="space-y-4">
              <div className="glass-card p-5 border-l-4 border-l-luxury-gold flex items-start gap-4">
                <Bell className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif text-lg text-luxury-ivory">Venue Sun-Path Scouting Completed</h4>
                  <p className="text-xs text-luxury-champagne/70 font-light mt-1">Lead Photographer Arjun K. scouted Srirangam Riverfront courtyard. 3500K warm fills confirmed for Sangeet evening.</p>
                  <span className="text-[10px] text-luxury-champagne/50 mt-2 block">15 Nov 2026</span>
                </div>
              </div>
              <div className="glass-card p-5 border-l-4 border-l-emerald-500 flex items-start gap-4">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif text-lg text-luxury-ivory">Installment Receipt Issued (₹1,00,000)</h4>
                  <p className="text-xs text-luxury-champagne/70 font-light mt-1">Pre-event payment processed and logged into accounts ledger. Receipt DS-REC-2026-079 generated.</p>
                  <span className="text-[10px] text-luxury-champagne/50 mt-2 block">18 Nov 2026</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-white/10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-luxury-gold font-medium block">Account Details</span>
              <h2 className="font-serif text-3xl text-luxury-ivory">Client Profile &amp; Preferences</h2>
            </div>
            <div className="glass-card p-8 max-w-2xl space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1">Client / Patron Names</label>
                <input type="text" readOnly value={booking.customer?.full_name || currentUser?.full_name || 'Patron'} className="w-full bg-[#161616] border border-white/10 p-3 text-xs text-luxury-ivory" />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1">Registered Email</label>
                <input type="text" readOnly value={booking.customer?.email || currentUser?.email || ''} className="w-full bg-[#161616] border border-white/10 p-3 text-xs text-luxury-ivory" />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1">Contact Phone</label>
                <input type="text" readOnly value={booking.customer?.phone || currentUser?.phone || ''} className="w-full bg-[#161616] border border-white/10 p-3 text-xs text-luxury-ivory" />
              </div>
              <div className="pt-2 text-xs text-luxury-champagne/60">
                To update registered details or family phone numbers, please contact our studio concierge on 99426 19744.
              </div>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <Link
                  to="/"
                  className="text-xs text-luxury-champagne/75 hover:text-luxury-gold transition-colors"
                >
                  &larr; Back to Website
                </Link>
                <button
                  type="button"
                  onClick={() => { logout(); navigate('/login'); }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/15 text-xs text-luxury-champagne/80 hover:border-red-400/60 hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      </div>

      {/* CLIENT INSTALLMENT PAYMENT MODAL */}
      {installmentModalOpen && booking && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">Studio Payment Settlement</span>
                <h3 className="font-serif text-2xl text-luxury-ivory">Make An Installment</h3>
              </div>
              <button type="button" onClick={() => setInstallmentModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {payMessage && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300">{payMessage}</div>
            )}

            <form onSubmit={handleClientInstallmentPayment} className="space-y-4">
              {installments.some((i) => i.status !== 'Paid') && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Select Milestone</label>
                  <select
                    value={payInstallmentId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setPayInstallmentId(id);
                      const inst = installments.find((i) => i.id === id);
                      if (inst) setPayAmount(String(inst.amount));
                    }}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  >
                    <option value="">Custom Installment Amount</option>
                    {installments
                      .filter((i) => i.status !== 'Paid')
                      .map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.installment_name} — ₹{Number(inst.amount).toLocaleString('en-IN')} {inst.due_date ? `(Due ${inst.due_date})` : ''}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Amount (₹) *</label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, Number(booking.total_amount) - Number(booking.paid_amount))}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Payment Method *</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as any)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                >
                  <option value="UPI">UPI / GPay (99426 19744)</option>
                  <option value="Bank Transfer">Bank Transfer (NEFT / IMPS / RTGS)</option>
                  <option value="Card">Credit / Debit Card</option>
                  <option value="Cash">Studio Cash Receipt</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Transaction / UTR Reference (Optional)</label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="e.g. UPI Ref / UTR Number"
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={paySubmitting}
                className="w-full py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs transition-colors disabled:opacity-60"
              >
                {paySubmitting ? 'Recording Payment...' : 'Confirm Payment & Generate Receipt'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
