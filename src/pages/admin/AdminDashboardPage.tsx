import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Inbox, 
  CalendarCheck, 
  GitCommit, 
  CreditCard, 
  Film, 
  Image as ImageIcon, 
  Users, 
  BarChart2, 
  Sliders, 
  Menu, 
  Search, 
  PlusCircle, 
  Plus, 
  X, 
  BookOpen,
  LogOut,
  KeyRound,
  Copy,
  Upload,
  Trash2,
  MessageCircle,
  FileText,
  CheckCircle2,
  Download,
  Printer
} from 'lucide-react';
import { dsApi } from '../../services/api';
import { downloadQuotationDocument, openQuotationPdfPrint } from '../../utils/quotationDocument';
import type { ClientCredential } from '../../services/localFallback';
import type { GalleryPortfolioItem } from '../../data/galleryData';
import { useAuthStore } from '../../stores/authStore';
import type {
  Enquiry,
  Booking,
  TimelineStage,
  Payment,
  ProductionTask,
  StaffMember,
  GalleryImage,
  AlbumSpread,
  Package,
  Quotation,
  QuotationLineItem,
  PaymentInstallment,
  PaymentPlanMode,
  ConvertBookingInstallmentInput
} from '../../types/database';

export const AdminDashboardPage: React.FC = () => {
  const { section, id } = useParams();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuthStore();

  const [activeSection, setActiveSection] = useState<'dashboard' | 'enquiries' | 'bookings' | 'customers' | 'calendar' | 'events' | 'timelines' | 'payments' | 'production' | 'galleries' | 'albums' | 'staff' | 'reports' | 'settings'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Live Data State
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [timelineStages, setTimelineStages] = useState<TimelineStage[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [productionTasks, setProductionTasks] = useState<ProductionTask[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [publicGalleryItems, setPublicGalleryItems] = useState<GalleryPortfolioItem[]>([]);
  const [albumSpreads, setAlbumSpreads] = useState<AlbumSpread[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [installments, setInstallments] = useState<PaymentInstallment[]>([]);
  const [clientCredentials, setClientCredentials] = useState<ClientCredential[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Client Credential Modal
  const [activeCredential, setActiveCredential] = useState<ClientCredential | null>(null);
  const [copiedCred, setCopiedCred] = useState(false);

  // Upload Photo Modal
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState<'weddings' | 'maternity' | 'editorial' | 'rituals'>('weddings');
  const [uploadTarget, setUploadTarget] = useState<'public' | 'client'>('public');
  const [uploadImageUrl, setUploadImageUrl] = useState('');

  // Website Package Editor Modal
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | undefined>(undefined);
  const [pkgName, setPkgName] = useState('');
  const [pkgCategory, setPkgCategory] = useState('Weddings');
  const [pkgPrice, setPkgPrice] = useState('50000');
  const [pkgBadge, setPkgBadge] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgImageUrl, setPkgImageUrl] = useState('/images/services/wedding.jpg');

  // Payment Recording Modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [selectedInstallmentId, setSelectedInstallmentId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI' | 'Bank Transfer' | 'Card'>('Bank Transfer');
  const [payTitle, setPayTitle] = useState('');

  // Booking Confirmation & Payment Plan Modal
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [convertEnquiry, setConvertEnquiry] = useState<Enquiry | null>(null);
  const [convertQuotationId, setConvertQuotationId] = useState<string | undefined>(undefined);
  const [convertPkgId, setConvertPkgId] = useState('');
  const [convertTotalAmount, setConvertTotalAmount] = useState('250000');
  const [convertEventDates, setConvertEventDates] = useState('');
  const [convertVenue, setConvertVenue] = useState('');
  const [convertTeam, setConvertTeam] = useState('Arjun K. & Senior Crew');
  const [convertStreamUrl, setConvertStreamUrl] = useState('');
  const [convertNotes, setConvertNotes] = useState('');
  const [convertPlanMode, setConvertPlanMode] = useState<PaymentPlanMode>('advance');
  const [convertAdvancePaid, setConvertAdvancePaid] = useState('50000');
  const [convertBalanceDueDate, setConvertBalanceDueDate] = useState('');
  const [convertPayMethod, setConvertPayMethod] = useState<'Cash' | 'UPI' | 'Bank Transfer' | 'Card'>('Bank Transfer');
  const [convertPayTitle, setConvertPayTitle] = useState('Initial Booking Advance');
  const [convertFirstInstPaid, setConvertFirstInstPaid] = useState(true);
  const [convertInstallments, setConvertInstallments] = useState<ConvertBookingInstallmentInput[]>([]);
  const [convertError, setConvertError] = useState('');

  // New Enquiry Modal
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [newEnqName, setNewEnqName] = useState('');
  const [newEnqPhone, setNewEnqPhone] = useState('');
  const [newEnqEmail, setNewEnqEmail] = useState('');
  const [newEnqEventType, setNewEnqEventType] = useState('Wedding & Reception Package (Free Instant Sharing)');
  const [newEnqDate, setNewEnqDate] = useState('');
  const [newEnqVenue, setNewEnqVenue] = useState('');
  const [newEnqNotes, setNewEnqNotes] = useState('');

  // Quotation Builder Modal State
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteEnquiry, setQuoteEnquiry] = useState<Enquiry | null>(null);
  const [editingQuoteId, setEditingQuoteId] = useState<string | undefined>(undefined);
  const [quotePkgId, setQuotePkgId] = useState('');
  const [quoteItems, setQuoteItems] = useState<QuotationLineItem[]>([]);
  const [quoteDiscount, setQuoteDiscount] = useState('0');
  const [quoteDiscountReason, setQuoteDiscountReason] = useState('');
  const [quoteValidUntil, setQuoteValidUntil] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [savedQuoteLink, setSavedQuoteLink] = useState('');
  const [savedQuoteObj, setSavedQuoteObj] = useState<Quotation | null>(null);
  const [copiedQuoteLink, setCopiedQuoteLink] = useState(false);

  // Sync route param with active section
  useEffect(() => {
    if (section && [
      'dashboard', 'enquiries', 'bookings', 'customers', 'calendar', 'events', 
      'timelines', 'payments', 'production', 'galleries', 'albums', 'staff', 'reports', 'settings'
    ].includes(section)) {
      setActiveSection(section as any);
    } else if (!section) {
      setActiveSection('dashboard');
    }
  }, [section]);

  // Load all operational data
  const loadData = async () => {
    try {
      const [enqs, bks, pays, prods, stf, imgs, spreads, pkgs, qts, insts] = await Promise.all([
        dsApi.getEnquiries().catch(() => []),
        dsApi.getBookings().catch(() => []),
        dsApi.getPayments().catch(() => []),
        dsApi.getProductionTasks().catch(() => []),
        dsApi.getStaff().catch(() => []),
        dsApi.getGalleryImages().catch(() => []),
        dsApi.getAlbumSpreads().catch(() => []),
        dsApi.getPackages().catch(() => []),
        dsApi.getQuotations().catch(() => []),
        dsApi.getInstallments().catch(() => [])
      ]);
      setEnquiries(enqs);
      setBookings(bks);
      setPayments(pays);
      setProductionTasks(prods);
      setStaff(stf);
      setGalleryImages(imgs);
      setAlbumSpreads(spreads);
      setPackages(pkgs);
      setQuotations(qts);
      setInstallments(insts);
      setPublicGalleryItems(dsApi.getPublicGalleryItems());
      setClientCredentials(dsApi.getClientCredentials());

      if (bks.length > 0) {
        const activeBkId = selectedBookingId && bks.some((b) => b.id === selectedBookingId)
          ? selectedBookingId
          : bks[0].id;
        setSelectedBookingId(activeBkId);
        const tms = await dsApi.getTimelineStages(activeBkId);
        setTimelineStages(tms);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleNav = (sec: typeof activeSection) => {
    setActiveSection(sec);
    if (sec === 'dashboard') navigate('/studio-admin');
    else navigate(`/studio-admin/${sec}`);
  };

  const handleUpdateEnquiryStatus = async (enquiryId: string, status: Enquiry['status']) => {
    try {
      await dsApi.updateEnquiryStatus(enquiryId, status);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Failed to update enquiry status.');
    }
  };

  const openQuotationModal = (enq: Enquiry) => {
    const existing = quotations.find((q) => q.enquiry_id === enq.id);
    setQuoteEnquiry(enq);
    setSavedQuoteLink('');
    setSavedQuoteObj(null);
    setCopiedQuoteLink(false);

    if (existing) {
      setEditingQuoteId(existing.id);
      setQuotePkgId(existing.package_id || '');
      setQuoteItems(existing.line_items.length > 0 ? existing.line_items : []);
      setQuoteDiscount(String(existing.discount_amount || 0));
      setQuoteDiscountReason(existing.discount_reason || '');
      setQuoteValidUntil(existing.valid_until || '');
      setQuoteNotes(existing.notes || '');
      setSavedQuoteObj(existing);
      setSavedQuoteLink(`${window.location.origin}/quote/${existing.share_token}`);
    } else {
      const matchedPkg = packages.find(
        (p) =>
          p.name.toLowerCase().includes(enq.event_type.toLowerCase()) ||
          enq.event_type.toLowerCase().includes(p.name.toLowerCase())
      ) || packages[0];
      const basePrice = Number(matchedPkg?.offer_pricing || matchedPkg?.pricing || 150000);
      setEditingQuoteId(undefined);
      setQuotePkgId(matchedPkg?.id || '');
      setQuoteItems([
        {
          id: `li-${Date.now()}`,
          title: matchedPkg ? matchedPkg.name : enq.event_type,
          description: matchedPkg?.description || `Custom coverage for ${enq.event_type}`,
          category: 'package',
          quantity: 1,
          unit_price: basePrice,
          total: basePrice
        }
      ]);
      setQuoteDiscount('0');
      setQuoteDiscountReason('');
      setQuoteValidUntil(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
      setQuoteNotes(enq.notes || 'Includes archival high-resolution digital delivery & studio color grading.');
    }
    setQuoteModalOpen(true);
  };

  const handleQuotePackageSelect = (packageId: string) => {
    setQuotePkgId(packageId);
    const pkg = packages.find((p) => p.id === packageId);
    if (!pkg) return;
    const unitPrice = Number(pkg.offer_pricing || pkg.pricing || 0);
    setQuoteItems((prev) => {
      const nonPackage = prev.filter((item) => item.category !== 'package');
      return [
        {
          id: `li-pkg-${Date.now()}`,
          title: pkg.name,
          description: pkg.description || pkg.category,
          category: 'package',
          quantity: 1,
          unit_price: unitPrice,
          total: unitPrice
        },
        ...nonPackage
      ];
    });
  };

  const handleAddQuoteItem = () => {
    setQuoteItems((prev) => [
      ...prev,
      {
        id: `li-${Date.now()}-${prev.length}`,
        title: 'Additional Cinematography / Drone / Album',
        description: '',
        category: 'addon',
        quantity: 1,
        unit_price: 25000,
        total: 25000
      }
    ]);
  };

  const handleUpdateQuoteItem = (id: string, patch: Partial<QuotationLineItem>) => {
    setQuoteItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch };
        next.total = Number(next.quantity || 1) * Number(next.unit_price || 0);
        return next;
      })
    );
  };

  const handleSaveQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteEnquiry) return;
    try {
      const saved = await dsApi.saveQuotation({
        id: editingQuoteId,
        enquiry_id: quoteEnquiry.id,
        package_id: quotePkgId || undefined,
        customer_name: quoteEnquiry.customer_name,
        customer_email: quoteEnquiry.email,
        customer_phone: quoteEnquiry.phone,
        event_type: quoteEnquiry.event_type,
        event_date: quoteEnquiry.event_date,
        venue: quoteEnquiry.venue,
        line_items: quoteItems,
        discount_amount: Number(quoteDiscount || 0),
        discount_reason: quoteDiscountReason || undefined,
        valid_until: quoteValidUntil || undefined,
        notes: quoteNotes || undefined,
        status: 'Sent'
      });
      setEditingQuoteId(saved.id);
      setSavedQuoteObj(saved);
      setSavedQuoteLink(`${window.location.origin}/quote/${saved.share_token}`);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Failed to save quotation.');
    }
  };

  const handleConvertEnquiry = (enquiryId: string) => {
    const enq = enquiries.find((e) => e.id === enquiryId);
    if (!enq) return;
    const linkedQuote = quotations.find((q) => q.enquiry_id === enquiryId);
    const matchedPkg =
      (linkedQuote?.package_id ? packages.find((p) => p.id === linkedQuote.package_id) : undefined) ||
      packages.find(
        (p) =>
          p.name.toLowerCase().includes(enq.event_type.toLowerCase()) ||
          enq.event_type.toLowerCase().includes(p.name.toLowerCase())
      );
    const total = Number(linkedQuote?.final_amount || matchedPkg?.offer_pricing || matchedPkg?.pricing || 250000);
    const defaultAdvance = Math.round(total * 0.25);
    const dueDefault = enq.event_date || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    setConvertEnquiry(enq);
    setConvertQuotationId(linkedQuote?.id);
    setConvertPkgId(matchedPkg?.id || '');
    setConvertTotalAmount(String(total));
    setConvertEventDates(enq.event_date || 'Upcoming');
    setConvertVenue(enq.venue || 'TBD');
    setConvertTeam('Arjun K. & Senior Crew');
    setConvertStreamUrl('');
    setConvertNotes(enq.notes || '');
    setConvertPlanMode('advance');
    setConvertAdvancePaid(String(defaultAdvance));
    setConvertBalanceDueDate(dueDefault);
    setConvertPayMethod('Bank Transfer');
    setConvertPayTitle('Initial Booking Advance');
    setConvertFirstInstPaid(true);
    setConvertInstallments([
      { installment_name: 'Booking Advance (30%)', amount: Math.round(total * 0.3), due_date: new Date().toISOString().slice(0, 10) },
      { installment_name: 'Pre-Shoot Milestone (40%)', amount: Math.round(total * 0.4), due_date: dueDefault },
      { installment_name: 'Final Delivery Balance (30%)', amount: total - Math.round(total * 0.3) - Math.round(total * 0.4), due_date: dueDefault }
    ]);
    setConvertError('');
    setConvertModalOpen(true);
  };

  const handleConfirmBookingConversion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertEnquiry) return;
    setConvertError('');

    const total = Math.max(0, Number(convertTotalAmount || 0));
    if (total <= 0) {
      setConvertError('Total package amount must be greater than ₹0.');
      return;
    }

    let initialPaid = 0;
    let installmentsPayload: ConvertBookingInstallmentInput[] = [];

    if (convertPlanMode === 'full') {
      initialPaid = total;
      installmentsPayload = [
        { installment_name: 'Full Package Settlement', amount: total, due_date: new Date().toISOString().slice(0, 10) }
      ];
    } else if (convertPlanMode === 'advance') {
      initialPaid = Math.max(0, Math.min(total, Number(convertAdvancePaid || 0)));
      const balance = Math.max(0, total - initialPaid);
      installmentsPayload = [
        ...(initialPaid > 0
          ? [{ installment_name: 'Booking Advance', amount: initialPaid, due_date: new Date().toISOString().slice(0, 10) }]
          : []),
        ...(balance > 0
          ? [{ installment_name: 'Remaining Balance', amount: balance, due_date: convertBalanceDueDate || undefined }]
          : [])
      ];
    } else if (convertPlanMode === 'installments') {
      const sum = convertInstallments.reduce((acc, item) => acc + Number(item.amount || 0), 0);
      if (convertInstallments.length === 0) {
        setConvertError('Please add at least one installment row.');
        return;
      }
      if (Math.abs(sum - total) > 1) {
        setConvertError(`Installments total (₹${sum.toLocaleString('en-IN')}) must equal Total Package Amount (₹${total.toLocaleString('en-IN')}).`);
        return;
      }
      installmentsPayload = convertInstallments;
      initialPaid = convertFirstInstPaid ? Number(convertInstallments[0]?.amount || 0) : 0;
    } else {
      initialPaid = 0;
      installmentsPayload = [
        { installment_name: 'Package Balance Due', amount: total, due_date: convertBalanceDueDate || undefined }
      ];
    }

    try {
      const newBooking = await dsApi.convertEnquiryToBooking(convertEnquiry.id, {
        package_id: convertPkgId || undefined,
        quotation_id: convertQuotationId,
        event_type: convertEnquiry.event_type,
        event_dates: convertEventDates,
        venue: convertVenue,
        assigned_team: convertTeam,
        live_stream_url: convertStreamUrl || undefined,
        internal_notes: convertNotes || undefined,
        total_amount: total,
        payment_mode: convertPlanMode,
        initial_paid_amount: initialPaid,
        payment_method: convertPayMethod,
        payment_title: convertPayTitle || (convertPlanMode === 'full' ? 'Full Package Settlement' : 'Initial Booking Advance'),
        installments: installmentsPayload
      });
      setConvertModalOpen(false);
      const cred = await dsApi.issueClientCredentials(newBooking.id, newBooking);
      setActiveCredential(cred);
      await loadData();
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'Error converting enquiry.';
      setConvertError(msg);
    }
  };

  const handleIssueCredentials = async (bookingId: string) => {
    try {
      const cred = await dsApi.issueClientCredentials(bookingId);
      setClientCredentials(dsApi.getClientCredentials());
      setActiveCredential(cred);
    } catch (err) {
      console.error(err);
      alert('Failed to issue client credentials.');
    }
  };

  const handleCopyCredential = async (cred: ClientCredential) => {
    const text = `DS Photography Studio Client Portal Login\nURL: ${window.location.origin}/login\nEmail: ${cred.email}\nAccess Code: ${cred.access_code}\nBooking: ${cred.booking_number}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedCred(true);
      setTimeout(() => setCopiedCred(false), 2500);
    } catch {
      alert(text);
    }
  };

  const handleFileToDataUrl = (file: File | undefined, onLoaded: (url: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadGalleryImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !uploadImageUrl.trim()) return;
    try {
      await dsApi.addGalleryImage({
        title: uploadTitle.trim(),
        category: uploadCategory,
        storage_path: uploadImageUrl.trim(),
        target: uploadTarget
      });
      setUploadModalOpen(false);
      setUploadTitle('');
      setUploadImageUrl('');
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Error uploading photo.');
    }
  };

  const openPackageEditor = (pkg?: Package) => {
    if (pkg) {
      setEditingPkgId(pkg.id);
      setPkgName(pkg.name);
      setPkgCategory(pkg.category);
      setPkgPrice(String(pkg.pricing));
      setPkgBadge(pkg.badge || '');
      setPkgDesc(pkg.description || '');
      setPkgImageUrl(pkg.image_url || '/images/services/wedding.jpg');
    } else {
      setEditingPkgId(undefined);
      setPkgName('');
      setPkgCategory('Weddings');
      setPkgPrice('50000');
      setPkgBadge('');
      setPkgDesc('');
      setPkgImageUrl('/images/services/wedding.jpg');
    }
    setPkgModalOpen(true);
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) return;
    try {
      await dsApi.savePackage({
        id: editingPkgId,
        name: pkgName.trim(),
        category: pkgCategory.trim(),
        pricing: Number(pkgPrice || 0),
        badge: pkgBadge.trim() || undefined,
        description: pkgDesc.trim(),
        image_url: pkgImageUrl.trim() || '/images/services/wedding.jpg'
      });
      setPkgModalOpen(false);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Error saving website package.');
    }
  };

  const handleUpdateStageStatus = async (stageId: string, newStatus: TimelineStage['status']) => {
    try {
      await dsApi.updateTimelineStage(stageId, { status: newStatus });
      setTimelineStages(prev => prev.map(s => s.id === stageId ? { ...s, status: newStatus } : s));
      alert('Stage updated! Reflects instantly in Client Portal.');
    } catch (err) {
      console.error(err);
      alert('Failed to update stage.');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !payAmount) return;
    try {
      await dsApi.recordPayment({
        booking_id: selectedBookingId,
        installment_id: selectedInstallmentId || undefined,
        amount: Number(payAmount),
        payment_method: payMethod,
        title: payTitle || 'Studio Installment'
      });
      alert('Payment confirmed and recorded!');
      setPaymentModalOpen(false);
      setSelectedInstallmentId('');
      setPayAmount('');
      setPayTitle('');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error recording payment.');
    }
  };

  const handleSelectTimelineBooking = async (bookingId: string) => {
    setSelectedBookingId(bookingId);
    try {
      const tms = await dsApi.getTimelineStages(bookingId);
      setTimelineStages(tms);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEnqName.trim() || !newEnqPhone.trim()) return;
    try {
      await dsApi.createEnquiry({
        customer_name: newEnqName.trim(),
        phone: newEnqPhone.trim(),
        email: newEnqEmail.trim() || undefined,
        event_type: newEnqEventType,
        event_date: newEnqDate || undefined,
        venue: newEnqVenue.trim() || 'Trichy',
        budget: '₹2,50,000',
        source: 'Studio Admin Direct Entry',
        notes: newEnqNotes.trim()
      });
      setEnquiryModalOpen(false);
      setNewEnqName('');
      setNewEnqPhone('');
      setNewEnqEmail('');
      setNewEnqDate('');
      setNewEnqVenue('');
      setNewEnqNotes('');
      await loadData();
      handleNav('enquiries');
    } catch (err) {
      console.error(err);
      alert('Error creating enquiry.');
    }
  };

  const handleUpdateProduction = async (
    taskId: string,
    updates: Partial<ProductionTask>
  ) => {
    try {
      const updated = await dsApi.updateProductionTask(taskId, updates);
      setProductionTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      console.error(err);
      alert('Failed to update production task.');
    }
  };

  const handleUpdateSpreadStatus = async (
    spreadId: string,
    approval_status: AlbumSpread['approval_status']
  ) => {
    try {
      const updated = await dsApi.updateAlbumSpread(spreadId, { approval_status });
      setAlbumSpreads((prev) => prev.map((s) => (s.id === spreadId ? updated : s)));
    } catch (err) {
      console.error(err);
      alert('Failed to update album spread.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center text-luxury-gold font-serif text-xl">
        Connecting to Supabase ERP Engine...
      </div>
    );
  }

  // Calculated Real KPIs & Search Filtering
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredEnquiries = normalizedQuery
    ? enquiries.filter((e) =>
        [e.enquiry_number, e.customer_name, e.event_type, e.venue, e.phone, e.status]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(normalizedQuery))
      )
    : enquiries;
  const filteredBookings = normalizedQuery
    ? bookings.filter((b) =>
        [b.booking_number, b.event_type, b.venue, b.customer?.full_name, b.booking_status]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(normalizedQuery))
      )
    : bookings;
  const filteredPayments = normalizedQuery
    ? payments.filter((p) =>
        [p.receipt_number, p.payment_method, p.title, p.notes, String(p.amount)]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(normalizedQuery))
      )
    : payments;
  const filteredProductionTasks = normalizedQuery
    ? productionTasks.filter((t) =>
        [t.task_name, t.task_category, t.status]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(normalizedQuery))
      )
    : productionTasks;
  const filteredStaff = normalizedQuery
    ? staff.filter((s) =>
        [s.role, s.specialization, s.profile?.full_name, s.availability]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(normalizedQuery))
      )
    : staff;

  const totalRevenue = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const totalBookingValue = bookings.reduce((acc, b) => acc + Number(b.total_amount || 0), 0);
  const pendingBalance = totalBookingValue - totalRevenue;
  const convertedCount = enquiries.filter((e) => e.status === 'Converted').length;
  const conversionRate = enquiries.length > 0 ? ((convertedCount / enquiries.length) * 100).toFixed(1) : '0.0';
  const avgCommission = bookings.length > 0 ? Math.round(totalBookingValue / bookings.length) : 0;
  const collectionRate = totalBookingValue > 0 ? Math.round((totalRevenue / totalBookingValue) * 100) : 0;

  return (
    <div className="bg-[#080808] text-luxury-ivory min-h-screen flex font-sans">
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0d0d0d] border-r border-white/10 flex flex-col justify-between shrink-0 transition-all duration-300 z-30`}>
        <div>
          <div className="h-20 border-b border-white/10 px-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-luxury-gold/50 bg-black overflow-hidden flex items-center justify-center p-0.5 shrink-0">
              <img src="/ds_logo_circle.png" alt="DS Logo" className="w-full h-full object-cover" />
            </div>
            {sidebarOpen && (
              <div>
                <span className="font-serif text-lg tracking-wider uppercase text-luxury-ivory font-medium">DS Studio</span>
                <span className="text-[9px] uppercase tracking-widest text-luxury-gold block">Admin • Supabase ERP</span>
              </div>
            )}
          </div>

          <nav className="py-6 px-3 space-y-1 text-xs">
            {[
              { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
              { id: 'enquiries', label: 'Enquiries', icon: Inbox, count: enquiries.length },
              { id: 'bookings', label: 'Bookings & Contracts', icon: CalendarCheck },
              { id: 'customers', label: 'Customers CRM', icon: Users },
              { id: 'timelines', label: 'Timeline Workflow', icon: GitCommit },
              { id: 'payments', label: 'Payments & Ledger', icon: CreditCard },
              { id: 'production', label: 'Production & Editing', icon: Film },
              { id: 'galleries', label: 'Galleries & Media', icon: ImageIcon },
              { id: 'albums', label: 'Album Projects', icon: BookOpen },
              { id: 'staff', label: 'Staff & Crew', icon: Users },
              { id: 'reports', label: 'Revenue Analytics', icon: BarChart2 },
              { id: 'settings', label: 'Studio Settings', icon: Sliders }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id as any)}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-r transition-colors ${
                    activeSection === item.id 
                      ? 'bg-luxury-gold/15 text-luxury-gold border-l-2 border-luxury-gold font-semibold' 
                      : 'text-luxury-champagne hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {sidebarOpen && <span>{item.label}</span>}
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
              <img src={currentUser?.avatar || '/images/about/founder.jpeg'} className="w-9 h-9 rounded-full object-cover border border-luxury-gold/50" />
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-luxury-ivory truncate">{currentUser?.full_name || 'Ganesh Sharma'}</div>
                <div className="text-[10px] text-luxury-gold uppercase tracking-wider">{currentUser?.role || 'SUPER_ADMIN'}</div>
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
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-luxury-champagne hover:text-white">
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative hidden sm:block w-72">
              <Search className="w-4 h-4 absolute left-3 top-3 text-luxury-champagne/50" />
              <input
                type="text"
                aria-label="Search studio records"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search studio records..."
                className="w-full bg-[#161616] border border-white/10 pl-9 pr-4 py-2 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setPaymentModalOpen(true)} className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow">
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Record Payment</span>
            </button>
            <button onClick={() => setEnquiryModalOpen(true)} className="px-3.5 py-2 bg-luxury-gold hover:bg-luxury-goldLight text-black text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Enquiry / Booking</span>
            </button>
          </div>
        </header>

        {/* Dynamic Section Render */}
        <main className="p-6 sm:p-10 space-y-10 flex-1">
          {activeSection === 'dashboard' && (
            <div className="space-y-10">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Executive Management</span>
                <h2 className="font-serif text-3xl sm:text-4xl text-luxury-ivory font-normal">Real-Time Studio Analytics & KPIs</h2>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
                <div className="bg-[#121212] p-5 border border-white/10 border-t-2 border-t-luxury-gold">
                  <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Total Enquiries</div>
                  <div className="font-serif text-3xl text-luxury-ivory mt-1">{enquiries.length}</div>
                  <div className="text-[10px] text-luxury-gold mt-1">Live in Supabase</div>
                </div>

                <div className="bg-[#121212] p-5 border border-white/10 border-t-2 border-t-luxury-gold">
                  <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Active Bookings</div>
                  <div className="font-serif text-3xl text-luxury-ivory mt-1">{bookings.length}</div>
                  <div className="text-[10px] text-emerald-400 mt-1">100% On Schedule</div>
                </div>

                <div className="bg-[#121212] p-5 border border-white/10 border-t-2 border-t-emerald-500">
                  <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Total Revenue YTD</div>
                  <div className="font-serif text-3xl text-emerald-400 mt-1">₹{totalRevenue.toLocaleString('en-IN')}</div>
                  <div className="text-[10px] text-emerald-400/80 mt-1">Real Ledger</div>
                </div>

                <div className="bg-[#121212] p-5 border border-white/10 border-t-2 border-t-amber-500">
                  <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Pending Balance</div>
                  <div className="font-serif text-3xl text-amber-400 mt-1">₹{pendingBalance > 0 ? pendingBalance.toLocaleString('en-IN') : 0}</div>
                  <div className="text-[10px] text-amber-400/80 mt-1">Due Before Shoot</div>
                </div>

                <div className="bg-[#121212] p-5 border border-white/10 border-t-2 border-t-luxury-gold">
                  <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Active Staff</div>
                  <div className="font-serif text-3xl text-luxury-ivory mt-1">{staff.length}</div>
                  <div className="text-[10px] text-luxury-gold mt-1">Photographers & Editors</div>
                </div>

                <div className="bg-[#121212] p-5 border border-white/10 border-t-2 border-t-luxury-gold">
                  <div className="text-[10px] uppercase tracking-wider text-luxury-champagne/60">Live Stream Setup</div>
                  <div className="font-serif text-3xl text-luxury-gold mt-1">4K Ready</div>
                  <div className="text-[10px] text-luxury-champagne/60 mt-1">YouTube Multi-Cam</div>
                </div>
              </div>

              {/* Split Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 bg-[#121212] border border-white/10 p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <h3 className="font-serif text-xl text-luxury-ivory">Recent Inbound Enquiries</h3>
                    <button onClick={() => handleNav('enquiries')} className="text-xs text-luxury-gold hover:underline">View All &rarr;</button>
                  </div>
                  <div className="space-y-3">
                    {enquiries.slice(0, 4).map((enq) => (
                      <div key={enq.id} className="p-3 bg-black/40 border border-white/5 flex items-center justify-between">
                        <div>
                          <div className="font-serif text-base text-luxury-ivory">{enq.customer_name}</div>
                          <div className="text-[11px] text-luxury-champagne/60">{enq.event_type} • {enq.event_date || 'Upcoming'}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                            enq.status === 'New' 
                              ? 'bg-luxury-gold/20 text-luxury-gold border-luxury-gold/40' 
                              : 'bg-white/10 text-white/70 border-white/10'
                          }`}>
                            {enq.status}
                          </span>
                          {enq.status !== 'Converted' ? (
                            <button 
                              onClick={() => handleConvertEnquiry(enq.id)} 
                              className="px-2.5 py-1 bg-luxury-gold text-black font-semibold text-[10px] uppercase hover:bg-luxury-goldLight"
                            >
                              Convert
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-400 font-medium">Booked</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#121212] border border-white/10 p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <h3 className="font-serif text-xl text-luxury-ivory">Production Pipeline</h3>
                    <button onClick={() => handleNav('production')} className="text-xs text-luxury-gold hover:underline">Manage &rarr;</button>
                  </div>
                  <div className="space-y-4 pt-2">
                    {productionTasks.map((tsk) => (
                      <div key={tsk.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-luxury-ivory">{tsk.task_name}</span>
                          <span className="text-luxury-gold font-mono">{tsk.progress}%</span>
                        </div>
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-luxury-gold h-full" style={{ width: `${tsk.progress}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ENQUIRIES SECTION */}
          {activeSection === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Lead Pipeline</span>
                  <h2 className="font-serif text-3xl text-luxury-ivory">Inbound Website Enquiries</h2>
                </div>
              </div>

              {/* Installment Tracking Schedule */}
              <div className="bg-[#121212] border border-white/10 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/5">
                  <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold">Scheduled Payment Installments</span>
                  <span className="text-[11px] text-luxury-champagne/60">
                    {installments.filter((i) => i.status !== 'Paid').length} Pending
                  </span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                    <tr>
                      <th className="p-4">Booking</th>
                      <th className="p-4">Milestone</th>
                      <th className="p-4">Due Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                    {installments.map((inst) => {
                      const bk = bookings.find((b) => b.id === inst.booking_id);
                      return (
                        <tr key={inst.id} className="hover:bg-white/5">
                          <td className="p-4 font-mono text-luxury-gold">
                            {bk?.booking_number || inst.booking_id}
                            <div className="font-sans text-[10px] text-luxury-champagne/60">{bk?.customer?.full_name || ''}</div>
                          </td>
                          <td className="p-4 text-luxury-ivory">{inst.installment_name}</td>
                          <td className="p-4">{inst.due_date || 'Upon Milestone'}</td>
                          <td className="p-4 font-serif text-base text-luxury-ivory">₹{Number(inst.amount).toLocaleString('en-IN')}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-medium border ${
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
                                onClick={() => {
                                  setSelectedBookingId(inst.booking_id);
                                  setSelectedInstallmentId(inst.id);
                                  setPayAmount(String(inst.amount));
                                  setPayTitle(inst.installment_name);
                                  setPaymentModalOpen(true);
                                }}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold uppercase tracking-wider"
                              >
                                Collect
                              </button>
                            ) : (
                              <span className="text-[10px] text-emerald-400">Settled</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {installments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-luxury-champagne/50">No scheduled installments yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="bg-[#121212] border border-white/10 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                    <tr>
                      <th className="p-4">Lead ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Event & Venue</th>
                      <th className="p-4">Celebration Date</th>
                      <th className="p-4">Quotation</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                    {filteredEnquiries.map((enq) => {
                      const linkedQuote = quotations.find((q) => q.enquiry_id === enq.id);
                      return (
                      <tr key={enq.id} className="hover:bg-white/5">
                        <td className="p-4 font-mono text-luxury-gold">{enq.enquiry_number}</td>
                        <td className="p-4">
                          <div className="font-semibold text-luxury-ivory">{enq.customer_name}</div>
                          <div className="text-[10px] text-luxury-champagne/60">{enq.phone} • {enq.email}</div>
                        </td>
                        <td className="p-4">
                          <div>{enq.event_type}</div>
                          <div className="text-[10px] text-luxury-champagne/60">{enq.venue}</div>
                        </td>
                        <td className="p-4">{enq.event_date || 'Upcoming'}</td>
                        <td className="p-4">
                          {linkedQuote ? (
                            <div className="space-y-1">
                              <div className="font-mono text-luxury-ivory">
                                ₹{Number(linkedQuote.final_amount).toLocaleString('en-IN')}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase border ${
                                  linkedQuote.status === 'Accepted'
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                    : linkedQuote.status === 'Revision Requested'
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                    : 'bg-white/10 text-luxury-champagne/80 border-white/15'
                                }`}>
                                  {linkedQuote.status}
                                </span>
                                <Link
                                  to={`/quote/${linkedQuote.share_token}`}
                                  className="text-[10px] text-luxury-gold hover:underline"
                                >
                                  Open
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => openQuotationPdfPrint(linkedQuote, `${window.location.origin}/quote/${linkedQuote.share_token}`)}
                                  className="text-[10px] text-emerald-400 hover:underline"
                                  title="Save or Print Quotation as PDF"
                                >
                                  PDF
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadQuotationDocument(linkedQuote, `${window.location.origin}/quote/${linkedQuote.share_token}`)}
                                  className="text-[10px] text-luxury-champagne/80 hover:underline"
                                  title="Download Word Document (.doc)"
                                >
                                  DOC
                                </button>
                              </div>
                              {linkedQuote.client_feedback && (
                                <div className="text-[10px] text-amber-300/90 max-w-[180px] truncate" title={linkedQuote.client_feedback}>
                                  “{linkedQuote.client_feedback}”
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-luxury-champagne/50">{enq.budget || 'To be quoted'}</span>
                          )}
                        </td>
                        <td className="p-4">
                          {enq.status === 'Converted' ? (
                            <span className="px-2 py-0.5 rounded text-[10px] uppercase font-medium border bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                              Converted
                            </span>
                          ) : (
                            <select
                              aria-label={`Status for ${enq.customer_name}`}
                              value={enq.status}
                              onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value as Enquiry['status'])}
                              className="bg-[#1c1c1c] border border-white/15 px-2 py-1 text-[10px] uppercase text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Follow-Up">Follow-Up</option>
                              <option value="Interested">Interested</option>
                              <option value="Quotation Sent">Quotation Sent</option>
                              <option value="Negotiation">Negotiation</option>
                              <option value="Lost">Lost</option>
                            </select>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          {enq.status !== 'Converted' ? (
                            <div className="inline-flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openQuotationModal(enq)}
                                className="px-2.5 py-1 border border-luxury-gold/60 text-luxury-gold text-[10px] font-semibold uppercase tracking-wider hover:bg-luxury-gold hover:text-black inline-flex items-center gap-1"
                              >
                                <FileText className="w-3 h-3" />
                                {linkedQuote ? 'Edit Quote' : 'Create Quote'}
                              </button>
                              <button 
                                onClick={() => handleConvertEnquiry(enq.id)} 
                                className="px-3 py-1 bg-luxury-gold text-black text-[10px] font-semibold uppercase tracking-wider hover:bg-luxury-goldLight"
                              >
                                Convert to Booking
                              </button>
                            </div>
                          ) : (
                            <Link to="/client-portal" className="text-luxury-gold hover:underline text-[11px]">View Portal &rarr;</Link>
                          )}
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BOOKINGS SECTION */}
          {activeSection === 'bookings' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Confirmed Commissions</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Master Bookings & Contracts</h2>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {filteredBookings.map((b) => (
                  <div key={b.id} className="bg-[#121212] border border-white/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-luxury-gold">{b.booking_number}</span>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border bg-emerald-500/20 text-emerald-400 border-emerald-500/30">{b.booking_status}</span>
                      </div>
                      <h3 className="font-serif text-2xl text-luxury-ivory">{b.customer?.full_name || 'VIP Client'}</h3>
                      <p className="text-xs text-luxury-champagne/70">{b.package?.name || b.event_type} • {b.event_dates} • {b.venue}</p>
                      <div className="text-[11px] text-luxury-champagne/60 pt-1">
                        <strong>Crew:</strong> {b.assigned_team}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                      <div className="text-left sm:text-right">
                        <div className="text-xs text-luxury-champagne/60 uppercase">Package Investment</div>
                        <div className="font-serif text-2xl text-luxury-ivory">₹{Number(b.total_amount).toLocaleString('en-IN')}</div>
                        <div className="text-[11px] text-emerald-400">Paid: ₹{Number(b.paid_amount).toLocaleString('en-IN')} ({b.payment_status})</div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => handleIssueCredentials(b.id)}
                          className="px-4 py-2 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold transition-colors text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>
                            {clientCredentials.some((c) => c.booking_id === b.id)
                              ? 'View Client Login'
                              : 'Issue Client Login'}
                          </span>
                        </button>
                        <Link to={`/client-portal/bookings/${b.booking_number}`} className="px-4 py-2 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black transition-colors text-xs uppercase tracking-wider text-center">Open Portal</Link>
                        <button onClick={() => { setSelectedBookingId(b.id); setPaymentModalOpen(true); }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white transition-colors text-xs uppercase tracking-wider">Add Payment</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS SECTION */}
          {activeSection === 'customers' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Client Directory</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Patrons & Couples CRM</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredBookings.map((b) => (
                  <div key={b.customer?.id || b.id} className="bg-[#121212] border border-white/10 p-6 space-y-3">
                    <span className="text-[10px] uppercase font-mono text-luxury-gold">{b.customer?.customer_number || 'CUST-2026-089'}</span>
                    <h3 className="font-serif text-xl text-luxury-ivory">{b.customer?.full_name}</h3>
                    <p className="text-xs text-luxury-champagne/70">{b.customer?.phone} • {b.customer?.email}</p>
                    <div className="text-[11px] text-luxury-champagne/60 pt-2 border-t border-white/10">
                      <strong>Location:</strong> {b.customer?.address}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TIMELINES SECTION */}
          {activeSection === 'timelines' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Client Journey Control</span>
                  <h2 className="font-serif text-3xl text-luxury-ivory">Master 17-Stage Project Timeline</h2>
                  <p className="text-xs text-luxury-champagne/70 font-light mt-1">Changes made here reflect directly in the couple&apos;s Client Portal.</p>
                </div>
                {bookings.length > 0 && (
                  <div className="sm:w-72">
                    <label htmlFor="timeline-booking-select" className="block text-[10px] uppercase tracking-wider text-luxury-champagne/60 mb-1">
                      Active Booking
                    </label>
                    <select
                      id="timeline-booking-select"
                      value={selectedBookingId}
                      onChange={(e) => handleSelectTimelineBooking(e.target.value)}
                      className="w-full bg-[#161616] border border-white/15 px-3 py-2 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                    >
                      {bookings.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.booking_number} • {b.customer?.full_name || b.event_type}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="bg-[#121212] border border-white/10 p-6 space-y-4">
                {timelineStages.map((stg) => (
                  <div key={stg.id} className="p-4 bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <span className="font-serif text-lg text-luxury-gold/50">{stg.stage_number < 10 ? '0' + stg.stage_number : stg.stage_number}</span>
                      <div>
                        <h4 className="font-serif text-lg text-luxury-ivory font-medium">{stg.stage_name}</h4>
                        <p className="text-xs text-luxury-champagne/60 font-light">{stg.customer_notes}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <select 
                        value={stg.status}
                        onChange={(e) => handleUpdateStageStatus(stg.id, e.target.value as any)}
                        className="bg-[#181818] border border-white/15 px-3 py-1.5 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      >
                        <option value="completed">Completed</option>
                        <option value="current">In Progress (Active)</option>
                        <option value="upcoming">Upcoming</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PAYMENTS SECTION */}
          {activeSection === 'payments' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Financial Transactions</span>
                  <h2 className="font-serif text-3xl text-luxury-ivory">Payments, Invoices & Balances</h2>
                </div>
                <button onClick={() => setPaymentModalOpen(true)} className="px-4 py-2 bg-emerald-600 text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" /> Record New Payment
                </button>
              </div>

              {/* Installment Tracking Schedule */}
              <div className="bg-[#121212] border border-white/10 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/5">
                  <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold">Scheduled Payment Installments</span>
                  <span className="text-[11px] text-luxury-champagne/60">
                    {installments.filter((i) => i.status !== 'Paid').length} Pending
                  </span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                    <tr>
                      <th className="p-4">Booking</th>
                      <th className="p-4">Milestone</th>
                      <th className="p-4">Due Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                    {installments.map((inst) => {
                      const bk = bookings.find((b) => b.id === inst.booking_id);
                      return (
                        <tr key={inst.id} className="hover:bg-white/5">
                          <td className="p-4 font-mono text-luxury-gold">
                            {bk?.booking_number || inst.booking_id}
                            <div className="font-sans text-[10px] text-luxury-champagne/60">{bk?.customer?.full_name || ''}</div>
                          </td>
                          <td className="p-4 text-luxury-ivory">{inst.installment_name}</td>
                          <td className="p-4">{inst.due_date || 'Upon Milestone'}</td>
                          <td className="p-4 font-serif text-base text-luxury-ivory">₹{Number(inst.amount).toLocaleString('en-IN')}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-medium border ${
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
                                onClick={() => {
                                  setSelectedBookingId(inst.booking_id);
                                  setSelectedInstallmentId(inst.id);
                                  setPayAmount(String(inst.amount));
                                  setPayTitle(inst.installment_name);
                                  setPaymentModalOpen(true);
                                }}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold uppercase tracking-wider"
                              >
                                Collect
                              </button>
                            ) : (
                              <span className="text-[10px] text-emerald-400">Settled</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {installments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-luxury-champagne/50">No scheduled installments yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="bg-[#121212] border border-white/10 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                    <tr>
                      <th className="p-4">Receipt No</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                    {filteredPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-white/5">
                        <td className="p-4 font-mono text-luxury-gold">{p.receipt_number}</td>
                        <td className="p-4">{p.payment_date}</td>
                        <td className="p-4 font-serif text-base text-luxury-ivory">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                        <td className="p-4">{p.payment_method}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded text-[10px] uppercase font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            {p.payment_status}
                          </span>
                        </td>
                        <td className="p-4 text-luxury-champagne/60">{p.title || p.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PRODUCTION & EDITING SECTION */}
          {activeSection === 'production' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Post-Production Pipeline</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Production &amp; Editing Tasks</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProductionTasks.map((task) => (
                  <div key={task.id} className="bg-[#121212] border border-white/10 p-6 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-luxury-gold font-medium block">
                          {task.task_category}
                        </span>
                        <h3 className="font-serif text-xl text-luxury-ivory mt-1">{task.task_name}</h3>
                        <p className="text-[11px] text-luxury-champagne/60 mt-1">
                          Deadline: {task.deadline || 'Scheduled'}
                        </p>
                      </div>
                      <select
                        aria-label={`Status for ${task.task_name}`}
                        value={task.status}
                        onChange={(e) =>
                          handleUpdateProduction(task.id, {
                            status: e.target.value as ProductionTask['status'],
                            progress: e.target.value === 'Completed' ? 100 : task.progress
                          })
                        }
                        className="bg-[#181818] border border-white/15 px-3 py-1.5 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-luxury-champagne/70">Completion Progress</span>
                        <span className="font-mono text-luxury-gold">{task.progress}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                        <div className="bg-luxury-gold h-full transition-all" style={{ width: `${task.progress}%` }}></div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        {[25, 50, 75, 100].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() =>
                              handleUpdateProduction(task.id, {
                                progress: pct,
                                status: pct === 100 ? 'Completed' : 'In Progress'
                              })
                            }
                            className={`px-2.5 py-1 text-[10px] border transition-colors ${
                              task.progress === pct
                                ? 'bg-luxury-gold text-black border-luxury-gold font-semibold'
                                : 'border-white/15 text-luxury-champagne/70 hover:border-luxury-gold'
                            }`}
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERIES & MEDIA SECTION */}
          {activeSection === 'galleries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Client Vault &amp; Public Portfolio</span>
                  <h2 className="font-serif text-3xl text-luxury-ivory">Galleries &amp; Media Delivery</h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(true)}
                    className="px-4 py-2 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Photo</span>
                  </button>
                  <Link to="/gallery" className="px-4 py-2 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black text-xs uppercase tracking-wider transition-colors w-fit">
                    Public Gallery &rarr;
                  </Link>
                </div>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest text-luxury-gold font-semibold mb-3">
                  Client Vault Photos ({galleryImages.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {galleryImages.map((img) => (
                    <div key={img.id} className="bg-[#121212] border border-white/10 overflow-hidden relative">
                      <div className="aspect-[4/3] bg-black overflow-hidden">
                        <img src={img.storage_path} alt={img.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4 flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase tracking-widest text-luxury-gold">{img.category || 'Portfolio'}</span>
                          <h4 className="font-serif text-lg text-luxury-ivory">{img.title}</h4>
                          {img.metadata && (
                            <p className="text-[11px] text-luxury-champagne/60">
                              {img.metadata.resolution} {img.metadata.lens ? `• ${img.metadata.lens}` : ''}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${img.title}`}
                          onClick={async () => {
                            await dsApi.deleteGalleryImage(img.id, 'client');
                            loadData();
                          }}
                          className="p-1.5 text-luxury-champagne/50 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <h3 className="text-xs uppercase tracking-widest text-luxury-gold font-semibold mb-3">
                  Public Website Portfolio (/gallery • {publicGalleryItems.length} items)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {publicGalleryItems.slice(0, 8).map((item) => (
                    <div key={item.src + item.title} className="bg-[#121212] border border-white/10 overflow-hidden">
                      <div className="aspect-[4/3] bg-black overflow-hidden">
                        <img src={item.src} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3">
                        <span className="text-[9px] uppercase tracking-widest text-luxury-gold">{item.category}</span>
                        <div className="font-serif text-sm text-luxury-ivory truncate">{item.title}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ALBUM PROJECTS SECTION */}
          {activeSection === 'albums' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Print &amp; Proofing</span>
                  <h2 className="font-serif text-3xl text-luxury-ivory">Album Projects &amp; Spread Approvals</h2>
                </div>
                <Link to="/client-portal/albums" className="px-4 py-2 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black text-xs uppercase tracking-wider transition-colors w-fit">
                  Open Client Proofing &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {albumSpreads.map((spread) => (
                  <div key={spread.id} className="bg-[#121212] border border-white/10 overflow-hidden flex flex-col sm:flex-row">
                    <div className="sm:w-48 aspect-[4/3] sm:aspect-auto bg-black shrink-0">
                      <img src={spread.preview_path} alt={spread.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-mono">
                          Spread #{spread.page_number}
                        </span>
                        <h3 className="font-serif text-xl text-luxury-ivory mt-1">{spread.title}</h3>
                        {spread.customer_comments && (
                          <p className="text-xs text-amber-300/80 mt-2 italic">&ldquo;{spread.customer_comments}&rdquo;</p>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-white/10 gap-3">
                        <span className="text-[10px] uppercase tracking-wider text-luxury-champagne/70">Approval</span>
                        <select
                          aria-label={`Approval status for Spread ${spread.page_number}`}
                          value={spread.approval_status}
                          onChange={(e) =>
                            handleUpdateSpreadStatus(spread.id, e.target.value as AlbumSpread['approval_status'])
                          }
                          className="bg-[#181818] border border-white/15 px-3 py-1.5 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Revision Requested">Revision Requested</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAFF SECTION */}
          {activeSection === 'staff' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Talent Management</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Studio Photographers, Editors & Engineers</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredStaff.map((s) => (
                  <div key={s.id} className="bg-[#121212] border border-white/10 p-5 space-y-2">
                    <div className="text-[10px] uppercase tracking-wider text-luxury-gold font-medium">{s.role}</div>
                    <h4 className="font-serif text-xl text-luxury-ivory">{s.profile?.full_name || 'Staff Member'}</h4>
                    <div className="text-xs text-luxury-champagne/70">{s.experience} • {s.phone}</div>
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                      <span className="text-emerald-400">{s.availability}</span>
                      <span className="text-luxury-champagne/50">{s.active_projects} Projects</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REPORTS / ANALYTICS */}
          {activeSection === 'reports' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Business Intelligence</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Financial &amp; Operational Reports</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-[#121212] p-6 border border-white/10 space-y-3">
                  <h4 className="font-serif text-xl text-luxury-ivory">Enquiry Conversion Ratio</h4>
                  <div className="font-serif text-4xl text-luxury-gold">{conversionRate}%</div>
                  <p className="text-xs text-luxury-champagne/70 font-light">
                    {convertedCount} of {enquiries.length} enquiries converted into confirmed studio bookings.
                  </p>
                </div>

                <div className="bg-[#121212] p-6 border border-white/10 space-y-3">
                  <h4 className="font-serif text-xl text-luxury-ivory">Average Commission Value</h4>
                  <div className="font-serif text-4xl text-emerald-400">₹{avgCommission.toLocaleString('en-IN')}</div>
                  <p className="text-xs text-luxury-champagne/70 font-light">
                    Computed across {bookings.length} active studio booking(s).
                  </p>
                </div>

                <div className="bg-[#121212] p-6 border border-white/10 space-y-3">
                  <h4 className="font-serif text-xl text-luxury-ivory">Payment Collection Progress</h4>
                  <div className="font-serif text-4xl text-luxury-gold">{collectionRate}%</div>
                  <p className="text-xs text-luxury-champagne/70 font-light">
                    ₹{totalRevenue.toLocaleString('en-IN')} collected out of ₹{totalBookingValue.toLocaleString('en-IN')} booked.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STUDIO SETTINGS SECTION */}
          {activeSection === 'settings' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Configuration &amp; Website CMS</span>
                  <h2 className="font-serif text-3xl text-luxury-ivory">Studio Settings &amp; Website Packages</h2>
                </div>
                <button
                  type="button"
                  onClick={() => openPackageEditor()}
                  className="px-4 py-2 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors w-fit"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Website Service / Package</span>
                </button>
              </div>

              {/* Website Services Manager */}
              <div className="bg-[#121212] border border-white/10 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl text-luxury-ivory">Public Website Services &amp; Packages ({packages.length})</h3>
                  <Link to="/services" className="text-xs text-luxury-gold hover:underline">View on Website &rarr;</Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {packages.map((pkg) => (
                    <div key={pkg.id} className="p-4 bg-black/40 border border-white/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={pkg.image_url || '/images/services/wedding.jpg'} alt={pkg.name} className="w-14 h-12 object-cover shrink-0 border border-white/10" />
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase tracking-wider text-luxury-gold">{pkg.category}</div>
                          <div className="font-serif text-base text-luxury-ivory truncate">{pkg.name}</div>
                          <div className="text-xs text-luxury-champagne/70">₹{Number(pkg.pricing || 0).toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openPackageEditor(pkg)}
                          className="px-3 py-1.5 border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold hover:text-black text-[10px] uppercase tracking-wider transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${pkg.name}`}
                          onClick={async () => {
                            await dsApi.deletePackage(pkg.id);
                            loadData();
                          }}
                          className="p-1.5 text-luxury-champagne/50 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#121212] border border-white/10 p-6 space-y-4">
                  <h3 className="font-serif text-xl text-luxury-ivory">Studio Profile</h3>
                  <div className="space-y-2 text-xs text-luxury-champagne/80">
                    <div className="flex justify-between py-2 border-b border-white/5">
                      <span className="text-luxury-champagne/60">Studio Name</span>
                      <span className="text-luxury-ivory font-medium">DS Photography Studio</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-white/5">
                      <span className="text-luxury-champagne/60">Location</span>
                      <span className="text-luxury-ivory">Kattur, Trichy – 620019</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-white/5">
                      <span className="text-luxury-champagne/60">Concierge Phone</span>
                      <span className="text-luxury-gold font-medium">99426 19744</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-luxury-champagne/60">Instagram</span>
                      <span className="text-luxury-ivory">@ds_photography_trichy</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#121212] border border-white/10 p-6 space-y-4">
                  <h3 className="font-serif text-xl text-luxury-ivory">Data Sync &amp; Local Cache</h3>
                  <p className="text-xs text-luxury-champagne/70 font-light leading-relaxed">
                    When Supabase credentials in <code className="text-luxury-gold">.env</code> are reachable, all ERP actions persist to PostgreSQL. When offline or unconfigured, changes persist safely in browser storage.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('ds_studio_local_fallback_v1');
                      loadData();
                    }}
                    className="px-4 py-2.5 border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold hover:text-black text-xs uppercase tracking-wider transition-colors"
                  >
                    Reset Local Demo Cache
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* PAYMENT MODAL */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="font-serif text-2xl text-luxury-ivory">Record Client Payment</h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Booking *</label>
                <select 
                  value={selectedBookingId}
                  onChange={(e) => {
                    setSelectedBookingId(e.target.value);
                    setSelectedInstallmentId('');
                  }}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                >
                  {filteredBookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.booking_number}: {b.customer?.full_name || 'Client'} (Paid: ₹{Number(b.paid_amount).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              {installments.some((i) => i.booking_id === selectedBookingId && i.status !== 'Paid') && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Link to Pending Installment (Optional)</label>
                  <select
                    value={selectedInstallmentId}
                    onChange={(e) => {
                      const instId = e.target.value;
                      setSelectedInstallmentId(instId);
                      const inst = installments.find((i) => i.id === instId);
                      if (inst) {
                        setPayAmount(String(inst.amount));
                        setPayTitle(inst.installment_name);
                      }
                    }}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  >
                    <option value="">Custom / Ad-hoc Payment</option>
                    {installments
                      .filter((i) => i.booking_id === selectedBookingId && i.status !== 'Paid')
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
                  required 
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="50000" 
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
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="UPI">UPI / GPay (99426 19744)</option>
                  <option value="Cash">Cash Deposit at Studio</option>
                  <option value="Card">Credit / Debit Card</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Description / Title</label>
                <input 
                  type="text" 
                  value={payTitle}
                  onChange={(e) => setPayTitle(e.target.value)}
                  placeholder="e.g. Pre-Shoot Installment" 
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none" 
                />
              </div>

              <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold uppercase tracking-wider text-xs transition-colors">
                Confirm & Issue Official Receipt
              </button>
            </form>
          </div>
        </div>
      )}

      {/* NEW ENQUIRY MODAL */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="font-serif text-2xl text-luxury-ivory">Create Studio Enquiry</h3>
              <button type="button" onClick={() => setEnquiryModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEnquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="admin-enq-name" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Client Name *</label>
                  <input
                    id="admin-enq-name"
                    type="text"
                    required
                    value={newEnqName}
                    onChange={(e) => setNewEnqName(e.target.value)}
                    placeholder="e.g. Karthik & Divya"
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-enq-phone" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Phone *</label>
                  <input
                    id="admin-enq-phone"
                    type="tel"
                    required
                    value={newEnqPhone}
                    onChange={(e) => setNewEnqPhone(e.target.value)}
                    placeholder="99426 19744"
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="admin-enq-email" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Email</label>
                  <input
                    id="admin-enq-email"
                    type="email"
                    value={newEnqEmail}
                    onChange={(e) => setNewEnqEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-enq-date" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Event Date</label>
                  <input
                    id="admin-enq-date"
                    type="date"
                    value={newEnqDate}
                    onChange={(e) => setNewEnqDate(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-enq-service" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Package / Event Type *</label>
                <input
                  id="admin-enq-service"
                  type="text"
                  required
                  value={newEnqEventType}
                  onChange={(e) => setNewEnqEventType(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-enq-venue" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Venue / Location</label>
                <input
                  id="admin-enq-venue"
                  type="text"
                  value={newEnqVenue}
                  onChange={(e) => setNewEnqVenue(e.target.value)}
                  placeholder="e.g. Kattur, Trichy"
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-enq-notes" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Notes</label>
                <textarea
                  id="admin-enq-notes"
                  rows={2}
                  value={newEnqNotes}
                  onChange={(e) => setNewEnqNotes(e.target.value)}
                  placeholder="Special coverage requirements..."
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs transition-colors">
                Save Enquiry to Studio ERP
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CLIENT CREDENTIALS MODAL */}
      {activeCredential && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-luxury-gold/50 p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold block">Client Onboarding</span>
                <h3 className="font-serif text-2xl text-luxury-ivory">Client Portal Credentials</h3>
              </div>
              <button type="button" onClick={() => setActiveCredential(null)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-black/50 border border-white/10 p-4">
              <div className="flex justify-between">
                <span className="text-luxury-champagne/60">Client</span>
                <span className="text-luxury-ivory font-semibold">{activeCredential.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-luxury-champagne/60">Booking Ref</span>
                <span className="font-mono text-luxury-gold">{activeCredential.booking_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-luxury-champagne/60">Login Email</span>
                <span className="font-mono text-luxury-ivory">{activeCredential.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-luxury-champagne/60">Access Code</span>
                <span className="font-mono text-emerald-400 font-bold">{activeCredential.access_code}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => handleCopyCredential(activeCredential)}
                className="flex-1 py-3 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Copy className="w-4 h-4" />
                <span>{copiedCred ? 'Copied!' : 'Copy Login'}</span>
              </button>
              <a
                href={`https://wa.me/${(activeCredential.phone || '919942619744').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  `Hello ${activeCredential.customer_name}, welcome to DS Photography Studio! Access your Private Client Portal at ${window.location.origin}/login\nEmail: ${activeCredential.email}\nAccess Code: ${activeCredential.access_code}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 bg-[#25D366] hover:bg-[#20ba5a] text-black font-semibold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD GALLERY PHOTO MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="font-serif text-2xl text-luxury-ivory">Upload Gallery Photo</h3>
              <button type="button" onClick={() => setUploadModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadGalleryImage} className="space-y-4">
              <div>
                <label htmlFor="upload-photo-title" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Photo Title *</label>
                <input
                  id="upload-photo-title"
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Royal Muhurtham Portrait"
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="upload-photo-target" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Publish To *</label>
                  <select
                    id="upload-photo-target"
                    value={uploadTarget}
                    onChange={(e) => setUploadTarget(e.target.value as 'public' | 'client')}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  >
                    <option value="public">Public Website (/gallery)</option>
                    <option value="client">Client Vault (/client-portal/gallery)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="upload-photo-category" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Category *</label>
                  <select
                    id="upload-photo-category"
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as any)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  >
                    <option value="weddings">Weddings</option>
                    <option value="maternity">Maternity</option>
                    <option value="editorial">Editorial</option>
                    <option value="rituals">Rituals</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="upload-photo-file" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Choose Image File</label>
                <input
                  id="upload-photo-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileToDataUrl(e.target.files?.[0], setUploadImageUrl)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-2.5 text-xs text-luxury-ivory"
                />
              </div>

              <div>
                <label htmlFor="upload-photo-url" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Or Image URL / Path *</label>
                <input
                  id="upload-photo-url"
                  type="text"
                  required
                  value={uploadImageUrl}
                  onChange={(e) => setUploadImageUrl(e.target.value)}
                  placeholder="/images/gallery/g1.jpg"
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs transition-colors">
                Publish Photo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* WEBSITE PACKAGE EDITOR MODAL */}
      {pkgModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="font-serif text-2xl text-luxury-ivory">
                {editingPkgId ? 'Edit Website Service' : 'Add Website Service'}
              </h3>
              <button type="button" onClick={() => setPkgModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pkg-name" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Package Name *</label>
                  <input
                    id="pkg-name"
                    type="text"
                    required
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pkg-category" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Category *</label>
                  <input
                    id="pkg-category"
                    type="text"
                    required
                    value={pkgCategory}
                    onChange={(e) => setPkgCategory(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pkg-price" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Price (₹) *</label>
                  <input
                    id="pkg-price"
                    type="number"
                    required
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pkg-badge" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Badge</label>
                  <input
                    id="pkg-badge"
                    type="text"
                    value={pkgBadge}
                    onChange={(e) => setPkgBadge(e.target.value)}
                    placeholder="e.g. Signature"
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pkg-image" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Cover Image URL or Upload</label>
                <div className="flex flex-col gap-2">
                  <input
                    id="pkg-image"
                    type="text"
                    value={pkgImageUrl}
                    onChange={(e) => setPkgImageUrl(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileToDataUrl(e.target.files?.[0], setPkgImageUrl)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-2 text-xs text-luxury-ivory"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pkg-desc" className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Description</label>
                <textarea
                  id="pkg-desc"
                  rows={3}
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs transition-colors">
                Save Website Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QUOTATION BUILDER MODAL */}
      {quoteModalOpen && quoteEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">Studio Quotation Builder</span>
                <h3 className="font-serif text-2xl text-luxury-ivory">
                  Quote for {quoteEnquiry.customer_name}
                </h3>
                <p className="text-xs text-luxury-champagne/60">
                  {quoteEnquiry.event_type} • {quoteEnquiry.event_date || 'Date TBD'} • {quoteEnquiry.venue || 'Venue TBD'}
                </p>
              </div>
              <button type="button" onClick={() => setQuoteModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuotation} className="space-y-5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Base Package Template</label>
                <select
                  value={quotePkgId}
                  onChange={(e) => handleQuotePackageSelect(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                >
                  <option value="">Custom Package / Manual Items</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{Number(p.offer_pricing || p.pricing).toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-wider text-luxury-champagne">Line Items & Add-On Services</label>
                  <button
                    type="button"
                    onClick={handleAddQuoteItem}
                    className="px-2.5 py-1 border border-luxury-gold/50 text-luxury-gold text-[10px] uppercase tracking-wider hover:bg-luxury-gold hover:text-black inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Service
                  </button>
                </div>

                {quoteItems.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center bg-[#1a1a1a] border border-white/10 p-3">
                    <div className="col-span-6">
                      <input
                        type="text"
                        required
                        value={item.title}
                        onChange={(e) => handleUpdateQuoteItem(item.id, { title: e.target.value })}
                        placeholder="Service title"
                        className="w-full bg-[#121212] border border-white/10 p-2 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={1}
                        required
                        value={item.quantity}
                        onChange={(e) => handleUpdateQuoteItem(item.id, { quantity: Number(e.target.value) })}
                        className="w-full bg-[#121212] border border-white/10 p-2 text-xs text-luxury-ivory text-center focus:border-luxury-gold focus:outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        min={0}
                        required
                        value={item.unit_price}
                        onChange={(e) => handleUpdateQuoteItem(item.id, { unit_price: Number(e.target.value) })}
                        className="w-full bg-[#121212] border border-white/10 p-2 text-xs text-luxury-ivory text-right focus:border-luxury-gold focus:outline-none"
                      />
                    </div>
                    <div className="col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => setQuoteItems((prev) => prev.filter((x) => x.id !== item.id))}
                        className="text-rose-400 hover:text-rose-300"
                        title="Remove line item"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Discount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={quoteDiscount}
                    onChange={(e) => setQuoteDiscount(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Discount Note</label>
                  <input
                    type="text"
                    value={quoteDiscountReason}
                    onChange={(e) => setQuoteDiscountReason(e.target.value)}
                    placeholder="e.g. Early Bird / Referral"
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Valid Until</label>
                  <input
                    type="date"
                    value={quoteValidUntil}
                    onChange={(e) => setQuoteValidUntil(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Notes & Inclusions for Client</label>
                <textarea
                  rows={2}
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <div className="bg-white/5 border border-luxury-gold/30 p-4 flex items-center justify-between">
                <div className="text-xs text-luxury-champagne/70">
                  Subtotal: ₹{quoteItems.reduce((s, i) => s + Number(i.total || 0), 0).toLocaleString('en-IN')} • Discount: ₹{Number(quoteDiscount || 0).toLocaleString('en-IN')}
                </div>
                <div className="font-serif text-2xl text-luxury-gold">
                  Final: ₹{Math.max(0, quoteItems.reduce((s, i) => s + Number(i.total || 0), 0) - Number(quoteDiscount || 0)).toLocaleString('en-IN')}
                </div>
              </div>

              {savedQuoteLink && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Quotation Saved & Ready for Customer Approval
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      readOnly
                      value={savedQuoteLink}
                      className="flex-1 min-w-[200px] bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-luxury-ivory"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(savedQuoteLink);
                        setCopiedQuoteLink(true);
                      }}
                      className="px-3 py-2 bg-luxury-gold text-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" /> {copiedQuoteLink ? 'Copied' : 'Copy Link'}
                    </button>
                    <a
                      href={`https://wa.me/${(quoteEnquiry.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Namaskaram ${quoteEnquiry.customer_name}, please review your DS Photography Studio quotation here: ${savedQuoteLink}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 bg-emerald-600 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Share WhatsApp
                    </a>
                    {savedQuoteObj && (
                      <>
                        <button
                          type="button"
                          onClick={() => openQuotationPdfPrint(savedQuoteObj, savedQuoteLink)}
                          className="px-3 py-2 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" /> Save / Print PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadQuotationDocument(savedQuoteObj, savedQuoteLink)}
                          className="px-3 py-2 border border-white/25 text-luxury-ivory hover:border-luxury-gold text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> Download .DOC
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              <button type="submit" className="w-full py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs transition-colors">
                Save & Generate Customer Approval Link
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BOOKING CONFIRMATION & PAYMENT PLAN MODAL */}
      {convertModalOpen && convertEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#141414] border border-luxury-gold/40 p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">Booking Confirmation & Payment Plan</span>
                <h3 className="font-serif text-2xl text-luxury-ivory">
                  Confirm Booking for {convertEnquiry.customer_name}
                </h3>
                <p className="text-xs text-luxury-champagne/60">
                  Lead {convertEnquiry.enquiry_number} • {convertEnquiry.event_type}
                </p>
              </div>
              <button type="button" onClick={() => setConvertModalOpen(false)} className="text-luxury-champagne hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {convertError && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300">
                {convertError}
              </div>
            )}

            <form onSubmit={handleConfirmBookingConversion} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Confirmed Package</label>
                  <select
                    value={convertPkgId}
                    onChange={(e) => {
                      setConvertPkgId(e.target.value);
                      const pkg = packages.find((p) => p.id === e.target.value);
                      if (pkg) {
                        const price = Number(pkg.offer_pricing || pkg.pricing || 0);
                        setConvertTotalAmount(String(price));
                        setConvertAdvancePaid(String(Math.round(price * 0.25)));
                      }
                    }}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  >
                    <option value="">Custom Quoted Package</option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{Number(p.offer_pricing || p.pricing).toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Final Total Amount (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={convertTotalAmount}
                    onChange={(e) => setConvertTotalAmount(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Confirmed Dates</label>
                  <input
                    type="text"
                    value={convertEventDates}
                    onChange={(e) => setConvertEventDates(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Venue</label>
                  <input
                    type="text"
                    value={convertVenue}
                    onChange={(e) => setConvertVenue(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Assigned Crew</label>
                  <input
                    type="text"
                    value={convertTeam}
                    onChange={(e) => setConvertTeam(e.target.value)}
                    className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-4">
                <label className="block text-[11px] uppercase tracking-wider text-luxury-gold font-semibold">Payment Arrangement</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'full', label: 'Full Payment' },
                    { id: 'advance', label: 'Advance + Balance' },
                    { id: 'installments', label: 'Multi-Installments' },
                    { id: 'pending', label: 'Pay Later' }
                  ] as const).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setConvertPlanMode(mode.id)}
                      className={`p-2.5 text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                        convertPlanMode === mode.id
                          ? 'bg-luxury-gold text-black border-luxury-gold'
                          : 'bg-[#1a1a1a] text-luxury-champagne/70 border-white/15 hover:border-luxury-gold/50'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {convertPlanMode === 'advance' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#1a1a1a] border border-white/10 p-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Advance Paid Now (₹)</label>
                      <input
                        type="number"
                        min={0}
                        max={Number(convertTotalAmount || 0)}
                        value={convertAdvancePaid}
                        onChange={(e) => setConvertAdvancePaid(e.target.value)}
                        className="w-full bg-[#121212] border border-white/15 p-2.5 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Remaining Balance Due Date</label>
                      <input
                        type="date"
                        value={convertBalanceDueDate}
                        onChange={(e) => setConvertBalanceDueDate(e.target.value)}
                        className="w-full bg-[#121212] border border-white/15 p-2.5 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {convertPlanMode === 'installments' && (
                  <div className="space-y-3 bg-[#1a1a1a] border border-white/10 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider text-luxury-champagne">Custom Installment Schedule</span>
                      <button
                        type="button"
                        onClick={() =>
                          setConvertInstallments((prev) => [
                            ...prev,
                            { installment_name: `Installment ${prev.length + 1}`, amount: 0, due_date: convertBalanceDueDate }
                          ])
                        }
                        className="px-2.5 py-1 border border-luxury-gold/50 text-luxury-gold text-[10px] uppercase tracking-wider hover:bg-luxury-gold hover:text-black inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Milestone
                      </button>
                    </div>
                    {convertInstallments.map((inst, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          required
                          value={inst.installment_name}
                          onChange={(e) =>
                            setConvertInstallments((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, installment_name: e.target.value } : row))
                            )
                          }
                          placeholder="Milestone name"
                          className="col-span-5 bg-[#121212] border border-white/10 p-2 text-xs text-luxury-ivory"
                        />
                        <input
                          type="number"
                          min={0}
                          required
                          value={inst.amount}
                          onChange={(e) =>
                            setConvertInstallments((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, amount: Number(e.target.value) } : row))
                            )
                          }
                          className="col-span-3 bg-[#121212] border border-white/10 p-2 text-xs text-luxury-ivory text-right"
                        />
                        <input
                          type="date"
                          value={inst.due_date || ''}
                          onChange={(e) =>
                            setConvertInstallments((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, due_date: e.target.value } : row))
                            )
                          }
                          className="col-span-3 bg-[#121212] border border-white/10 p-2 text-xs text-luxury-ivory"
                        />
                        <button
                          type="button"
                          onClick={() => setConvertInstallments((prev) => prev.filter((_, i) => i !== idx))}
                          className="col-span-1 text-rose-400 hover:text-rose-300 text-right"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </div>
                    ))}
                    <label className="flex items-center gap-2 text-xs text-luxury-champagne/80 pt-1">
                      <input
                        type="checkbox"
                        checked={convertFirstInstPaid}
                        onChange={(e) => setConvertFirstInstPaid(e.target.checked)}
                      />
                      Mark 1st installment as Paid now & issue initial receipt
                    </label>
                  </div>
                )}

                {convertPlanMode === 'pending' && (
                  <div className="bg-[#1a1a1a] border border-white/10 p-4">
                    <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Scheduled Payment Due Date</label>
                    <input
                      type="date"
                      value={convertBalanceDueDate}
                      onChange={(e) => setConvertBalanceDueDate(e.target.value)}
                      className="w-full bg-[#121212] border border-white/15 p-2.5 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                    />
                  </div>
                )}

                {convertPlanMode !== 'pending' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Payment Method</label>
                      <select
                        value={convertPayMethod}
                        onChange={(e) => setConvertPayMethod(e.target.value as any)}
                        className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      >
                        <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                        <option value="UPI">UPI / GPay</option>
                        <option value="Cash">Cash</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">Receipt Title</label>
                      <input
                        type="text"
                        value={convertPayTitle}
                        onChange={(e) => setConvertPayTitle(e.target.value)}
                        className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button type="submit" className="w-full py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs transition-colors">
                Confirm Booking & Issue Client Portal Login
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
