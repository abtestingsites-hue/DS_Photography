import { supabase } from './supabase';
import type { 
  Enquiry, 
  Booking, 
  TimelineStage, 
  Payment, 
  Package, 
  GalleryImage, 
  AlbumSpread, 
  ProductionTask, 
  StaffMember,
  EventSchedule
} from '../types/database';

export const dsApi = {
  // 1. Packages & Services
  async getPackages(): Promise<Package[]> {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .order('pricing', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  // 2. Enquiries
  async getEnquiries(): Promise<Enquiry[]> {
    const { data, error } = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async createEnquiry(enquiry: Partial<Enquiry>): Promise<Enquiry> {
    const enquiry_number = 'ENQ-' + Math.floor(100 + Math.random() * 900);
    const { data, error } = await supabase
      .from('enquiries')
      .insert([{ ...enquiry, enquiry_number }])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async convertEnquiryToBooking(enquiryId: string): Promise<Booking> {
    const { data: enq, error: enqErr } = await supabase
      .from('enquiries')
      .select('*')
      .eq('id', enquiryId)
      .single();
    if (enqErr) throw enqErr;

    const customer_number = 'CUST-' + Math.floor(1000 + Math.random() * 9000);
    const { data: cust, error: custErr } = await supabase
      .from('customers')
      .insert([{
        customer_number,
        full_name: enq.customer_name,
        email: enq.email,
        phone: enq.phone,
        address: enq.venue
      }])
      .select()
      .single();
    if (custErr) throw custErr;

    const booking_number = 'BK-2026-' + Math.floor(100 + Math.random() * 900);
    const { data: booking, error: bookErr } = await supabase
      .from('bookings')
      .insert([{
        booking_number,
        customer_id: cust.id,
        enquiry_id: enq.id,
        event_type: enq.event_type,
        event_dates: enq.event_date || 'Upcoming',
        venue: enq.venue || 'TBD',
        total_amount: 250000,
        advance_amount: 50000,
        paid_amount: 50000,
        payment_status: 'Partially Paid',
        booking_status: 'Confirmed',
        assigned_team: 'Arjun K. & Senior Crew',
        internal_notes: `Converted from lead ${enq.enquiry_number}. ${enq.notes || ''}`
      }])
      .select()
      .single();
    if (bookErr) throw bookErr;

    await supabase
      .from('enquiries')
      .update({ status: 'Converted' })
      .eq('id', enquiryId);

    await supabase.from('payments').insert([{
      booking_id: booking.id,
      customer_id: cust.id,
      receipt_number: 'DS-REC-2026-' + Math.floor(100 + Math.random() * 900),
      amount: 50000,
      payment_method: 'Bank Transfer',
      payment_status: 'Paid',
      title: 'Initial Booking Advance'
    }]);

    return booking;
  },

  // 3. Bookings
  async getBookings(): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*, customer:customers(*), package:packages(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getBookingById(bookingId: string): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*, customer:customers(*), package:packages(*)')
      .eq('id', bookingId)
      .single();
    if (error) throw error;
    return data;
  },

  // 4. Timeline Stages
  async getTimelineStages(bookingId: string): Promise<TimelineStage[]> {
    const { data, error } = await supabase
      .from('timeline_stages')
      .select('*')
      .eq('booking_id', bookingId)
      .order('stage_number', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async updateTimelineStage(stageId: string, updates: Partial<TimelineStage>): Promise<TimelineStage> {
    const { data, error } = await supabase
      .from('timeline_stages')
      .update(updates)
      .eq('id', stageId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // 5. Events Schedule
  async getEvents(bookingId: string): Promise<EventSchedule[]> {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('booking_id', bookingId)
      .order('event_date', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  // 6. Payments
  async getPayments(bookingId?: string): Promise<Payment[]> {
    let query = supabase.from('payments').select('*').order('created_at', { ascending: false });
    if (bookingId) query = query.eq('booking_id', bookingId);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async recordPayment(payment: Partial<Payment>): Promise<Payment> {
    const receipt_number = 'DS-REC-2026-' + Math.floor(100 + Math.random() * 900);
    const { data, error } = await supabase
      .from('payments')
      .insert([{ ...payment, receipt_number }])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // 7. Gallery Images
  async getGalleryImages(): Promise<GalleryImage[]> {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  // 8. Album Proofing Spreads
  async getAlbumSpreads(): Promise<AlbumSpread[]> {
    const { data, error } = await supabase
      .from('album_pages')
      .select('*')
      .order('page_number', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async updateAlbumSpread(spreadId: string, updates: Partial<AlbumSpread>): Promise<AlbumSpread> {
    const { data, error } = await supabase
      .from('album_pages')
      .update(updates)
      .eq('id', spreadId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // 9. Production Tasks
  async getProductionTasks(): Promise<ProductionTask[]> {
    const { data, error } = await supabase
      .from('production_tasks')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  // 10. Staff Directory
  async getStaff(): Promise<StaffMember[]> {
    const { data, error } = await supabase
      .from('staff')
      .select('*, profile:profiles(*)')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }
};
