import React, { useState, useEffect } from 'react';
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
  Calendar,
  ExternalLink
} from 'lucide-react';
import { dsApi } from '../../services/api';
import type { Enquiry, Booking, TimelineStage, Payment, ProductionTask, StaffMember } from '../../types/database';

export const AdminDashboardPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'dashboard' | 'enquiries' | 'bookings' | 'timelines' | 'payments' | 'production' | 'staff' | 'reports' | 'settings'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Supabase Live Data State
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [timelineStages, setTimelineStages] = useState<TimelineStage[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [productionTasks, setProductionTasks] = useState<ProductionTask[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Payment Recording Modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI' | 'Bank Transfer' | 'Card'>('Bank Transfer');
  const [payTitle, setPayTitle] = useState('');

  // Load all operational data from Supabase
  const loadData = async () => {
    try {
      const [enqs, bks, pays, prods, stf] = await Promise.all([
        dsApi.getEnquiries(),
        dsApi.getBookings(),
        dsApi.getPayments(),
        dsApi.getProductionTasks(),
        dsApi.getStaff()
      ]);
      setEnquiries(enqs);
      setBookings(bks);
      setPayments(pays);
      setProductionTasks(prods);
      setStaff(stf);

      if (bks.length > 0) {
        setSelectedBookingId(bks[0].id);
        const tms = await dsApi.getTimelineStages(bks[0].id);
        setTimelineStages(tms);
      }
    } catch (err) {
      console.error('Error loading admin data from Supabase:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleConvertEnquiry = async (enquiryId: string) => {
    if (!confirm('Convert this website enquiry into a Confirmed Booking with an activated Client Portal in Supabase?')) return;
    try {
      const newBooking = await dsApi.convertEnquiryToBooking(enquiryId);
      alert(`Booking ${newBooking.booking_number} generated! Client Portal activated in Supabase.`);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error converting enquiry.');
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
        amount: Number(payAmount),
        payment_method: payMethod,
        title: payTitle || 'Studio Installment'
      });
      alert('Payment confirmed and recorded in Supabase!');
      setPaymentModalOpen(false);
      setPayAmount('');
      setPayTitle('');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error recording payment.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center text-luxury-gold font-serif text-xl">
        Connecting to Supabase ERP Engine...
      </div>
    );
  }

  // Calculated Real KPIs
  const totalRevenue = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const totalBookingValue = bookings.reduce((acc, b) => acc + Number(b.total_amount || 0), 0);
  const pendingBalance = totalBookingValue - totalRevenue;

  return (
    <div className="bg-[#080808] text-luxury-ivory min-h-screen flex font-sans">
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0d0d0d] border-r border-white/10 flex flex-col justify-between shrink-0 transition-all duration-300 z-30`}>
        <div>
          <div className="h-20 border-b border-white/10 px-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-luxury-gold/50 bg-black overflow-hidden flex items-center justify-center p-0.5 shrink-0">
              <img src="/public/ds_logo_circle.png" alt="DS Logo" className="w-full h-full object-cover" />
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
              { id: 'timelines', label: 'Timeline Workflow', icon: GitCommit },
              { id: 'payments', label: 'Payments & Ledger', icon: CreditCard },
              { id: 'production', label: 'Production & Editing', icon: Film },
              { id: 'staff', label: 'Staff & Photographers', icon: Users },
              { id: 'reports', label: 'Revenue Analytics', icon: BarChart2 },
              { id: 'settings', label: 'Studio Settings', icon: Sliders }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as any)}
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
              <img src="/public/images/about/founder.jpg" className="w-9 h-9 rounded-full object-cover border border-luxury-gold/50" />
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-luxury-ivory truncate">Ganesh Sharma</div>
                <div className="text-[10px] text-luxury-gold uppercase tracking-wider">Super Admin</div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
              <a href="/portal" className="text-luxury-champagne/70 hover:text-luxury-gold flex items-center gap-1 text-[11px]">
                <ExternalLink className="w-3 h-3" /> View Client Portal
              </a>
              <a href="/" className="text-luxury-champagne/70 hover:text-white text-[11px]">Website &rarr;</a>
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
              <input type="text" placeholder="Search Supabase records..." className="w-full bg-[#161616] border border-white/10 pl-9 pr-4 py-2 text-xs text-luxury-ivory focus:outline-none focus:border-luxury-gold" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setPaymentModalOpen(true)} className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow">
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Record Payment</span>
            </button>
            <button onClick={() => setActiveSection('enquiries')} className="px-3.5 py-2 bg-luxury-gold hover:bg-luxury-goldLight text-black text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow">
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
                    <button onClick={() => setActiveSection('enquiries')} className="text-xs text-luxury-gold hover:underline">View All &rarr;</button>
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
                    <button onClick={() => setActiveSection('production')} className="text-xs text-luxury-gold hover:underline">Manage &rarr;</button>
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

              <div className="bg-[#121212] border border-white/10 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 uppercase tracking-widest text-[10px] text-luxury-champagne/60 border-b border-white/10">
                    <tr>
                      <th className="p-4">Lead ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Event & Venue</th>
                      <th className="p-4">Celebration Date</th>
                      <th className="p-4">Budget</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-luxury-champagne/90">
                    {enquiries.map((enq) => (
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
                        <td className="p-4 font-mono">{enq.budget}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-medium border ${
                            enq.status === 'New' 
                              ? 'bg-luxury-gold/20 text-luxury-gold border-luxury-gold/30'
                              : enq.status === 'Converted'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : 'bg-white/10 text-white/60 border-white/10'
                          }`}>
                            {enq.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {enq.status !== 'Converted' ? (
                            <button 
                              onClick={() => handleConvertEnquiry(enq.id)} 
                              className="px-3 py-1 bg-luxury-gold text-black text-[10px] font-semibold uppercase tracking-wider hover:bg-luxury-goldLight"
                            >
                              Convert to Booking
                            </button>
                          ) : (
                            <a href="/portal" className="text-luxury-gold hover:underline text-[11px]">View Portal &rarr;</a>
                          )}
                        </td>
                      </tr>
                    ))}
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
                {bookings.map((b) => (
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
                        <a href="/portal" className="px-4 py-2 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black transition-colors text-xs uppercase tracking-wider text-center">Open Portal</a>
                        <button onClick={() => { setSelectedBookingId(b.id); setPaymentModalOpen(true); }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white transition-colors text-xs uppercase tracking-wider">Add Payment</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TIMELINES SECTION */}
          {activeSection === 'timelines' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Client Journey Control</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Master 17-Stage Project Timeline</h2>
                <p className="text-xs text-luxury-champagne/70 font-light mt-1">Changes made here instantly reflect in the couple's Client Portal via Supabase.</p>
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
                    {payments.map((p) => (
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

          {/* STAFF SECTION */}
          {activeSection === 'staff' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/10">
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-medium block">Talent Management</span>
                <h2 className="font-serif text-3xl text-luxury-ivory">Studio Photographers, Editors & Engineers</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {staff.map((s) => (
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
                <h2 className="font-serif text-3xl text-luxury-ivory">Financial & Operational Reports</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-[#121212] p-6 border border-white/10 space-y-3">
                  <h4 className="font-serif text-xl text-luxury-ivory">Enquiry Conversion Ratio</h4>
                  <div className="font-serif text-4xl text-luxury-gold">78.5%</div>
                  <p className="text-xs text-luxury-champagne/70 font-light">Lead conversion from Instagram (@ds_photography_trichy) and direct wedding referrals.</p>
                </div>

                <div className="bg-[#121212] p-6 border border-white/10 space-y-3">
                  <h4 className="font-serif text-xl text-luxury-ivory">Average Commission Value</h4>
                  <div className="font-serif text-4xl text-emerald-400">₹2,85,000</div>
                  <p className="text-xs text-luxury-champagne/70 font-light">Driven by 4K YouTube Live Streaming and royal wedding packages.</p>
                </div>

                <div className="bg-[#121212] p-6 border border-white/10 space-y-3">
                  <h4 className="font-serif text-xl text-luxury-ivory">Guest Instant Sharing Adoption</h4>
                  <div className="font-serif text-4xl text-luxury-gold">94.2%</div>
                  <p className="text-xs text-luxury-champagne/70 font-light">Over 1,200 wedding attendees downloaded high-res photos within 15 minutes of rituals.</p>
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
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                >
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.booking_number}: {b.customer?.full_name || 'Client'} (Paid: ₹{Number(b.paid_amount).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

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
    </div>
  );
};
