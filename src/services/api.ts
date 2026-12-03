import { supabase } from './supabase';
import {
  readLocalDb,
  writeLocalDb,
  isBackendUnavailableError,
  createLocalTimelineStages,
  type ClientCredential
} from './localFallback';
import { GALLERY_ITEMS, type GalleryPortfolioItem } from '../data/galleryData';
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
  EventSchedule,
  Profile,
  Quotation,
  PaymentInstallment,
  ConvertBookingPayload
} from '../types/database';

let backendUnavailableUntil = 0;

function isBackendTemporarilyUnavailable(): boolean {
  return Date.now() < backendUnavailableUntil;
}

function markBackendUnavailable(): void {
  backendUnavailableUntil = Date.now() + 60_000;
}

function isMissingSchemaError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message ?? '').toLowerCase()
      : String(err ?? '').toLowerCase();
  return (
    code === '42P01' ||
    code === '42703' ||
    code === 'PGRST204' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache') ||
    msg.includes('could not find the table') ||
    msg.includes('could not find the')
  );
}

function generateNumber(prefix: string): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const timeSuffix = Date.now().toString().slice(-3);
  return `${prefix}-${timeSuffix}${randomDigits}`;
}

async function withTimeout<T>(promise: PromiseLike<T>, ms = 2000): Promise<T> {
  if (isBackendTemporarilyUnavailable()) {
    throw new Error('Request timeout');
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          markBackendUnavailable();
          reject(new Error('Request timeout'));
        }, ms);
      })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const dsApi = {
  // 1. Packages & Services
  async getPackages(): Promise<Package[]> {
    try {
      const { data, error } = await withTimeout(
        supabase.from('packages').select('*').order('pricing', { ascending: false })
      );
      if (error) throw error;
      if (data && data.length > 0) return data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        markBackendUnavailable();
      } else {
        console.warn('Packages query error, using fallback:', err);
      }
    }
    return readLocalDb().packages;
  },

  // 2. Enquiries
  async getEnquiries(): Promise<Enquiry[]> {
    try {
      const { data, error } = await withTimeout(
        supabase.from('enquiries').select('*').order('created_at', { ascending: false })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      return readLocalDb().enquiries;
    }
  },

  async createEnquiry(enquiry: Partial<Enquiry>): Promise<Enquiry> {
    const enquiry_number = generateNumber('ENQ');
    const cleanName = (enquiry.customer_name || 'Guest').trim();
    const fallbackSlug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest';
    const payload: Partial<Enquiry> = {
      ...enquiry,
      enquiry_number,
      customer_name: cleanName,
      email: (enquiry.email || `${fallbackSlug}@gmail.com`).trim(),
      phone: (enquiry.phone || '').trim(),
      event_type: (enquiry.event_type || 'Wedding & Reception Package (Free Instant Sharing)').trim(),
      event_date: enquiry.event_date ? enquiry.event_date : undefined,
      venue: enquiry.venue?.trim() || 'Trichy',
      status: enquiry.status || 'New'
    };

    try {
      const { data, error } = await withTimeout(
        supabase.from('enquiries').insert([payload]).select().single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      const db = readLocalDb();
      const created: Enquiry = {
        id: `enq-${Date.now()}`,
        enquiry_number,
        customer_name: payload.customer_name!,
        email: payload.email!,
        phone: payload.phone!,
        event_type: payload.event_type!,
        event_date: payload.event_date,
        venue: payload.venue,
        budget: payload.budget,
        source: payload.source || 'React Public Website Enquiry Form',
        status: 'New',
        notes: payload.notes,
        created_at: new Date().toISOString()
      };
      db.enquiries = [created, ...db.enquiries];
      writeLocalDb(db);
      return created;
    }
  },

  async updateEnquiryStatus(enquiryId: string, status: Enquiry['status'], notes?: string): Promise<Enquiry> {
    const isLocal = enquiryId.startsWith('enq-') || isBackendTemporarilyUnavailable();
    try {
      if (isLocal) throw new Error('Request timeout');
      const updates: Partial<Enquiry> = { status };
      if (notes !== undefined) updates.notes = notes;
      const { data, error } = await withTimeout(
        supabase.from('enquiries').update(updates).eq('id', enquiryId).select().single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err) && !isLocal) throw err;
      if (isBackendUnavailableError(err)) markBackendUnavailable();
      const db = readLocalDb();
      const enq = db.enquiries.find((item) => item.id === enquiryId);
      if (!enq) throw new Error('Enquiry not found');
      enq.status = status;
      if (notes !== undefined) enq.notes = notes;
      writeLocalDb(db);
      return enq;
    }
  },

  async getQuotations(enquiryId?: string): Promise<Quotation[]> {
    try {
      if (isBackendTemporarilyUnavailable() || enquiryId?.startsWith('enq-')) {
        throw new Error('Request timeout');
      }
      let query = supabase.from('quotations').select('*').order('created_at', { ascending: false });
      if (enquiryId) query = query.eq('enquiry_id', enquiryId);
      const { data, error } = await withTimeout(query);
      if (error) throw error;
      return (data || []) as Quotation[];
    } catch (err) {
      if (!isBackendUnavailableError(err) && !isMissingSchemaError(err) && !enquiryId?.startsWith('enq-')) throw err;
      if (isBackendUnavailableError(err)) markBackendUnavailable();
      const all = readLocalDb().quotations;
      return enquiryId ? all.filter((q) => q.enquiry_id === enquiryId) : all;
    }
  },

  async getQuotationByToken(token: string): Promise<Quotation | null> {
    try {
      if (isBackendTemporarilyUnavailable() || token.startsWith('ds-quote-')) {
        const localMatch = readLocalDb().quotations.find((q) => q.share_token === token);
        if (localMatch) return localMatch;
        if (isBackendTemporarilyUnavailable()) return null;
      }
      const { data, error } = await withTimeout(
        supabase.from('quotations').select('*').eq('share_token', token).single()
      );
      if (error) throw error;
      return data as Quotation;
    } catch (err) {
      if (!isBackendUnavailableError(err)) {
        const localMatch = readLocalDb().quotations.find((q) => q.share_token === token);
        if (localMatch) return localMatch;
        return null;
      }
      markBackendUnavailable();
      return readLocalDb().quotations.find((q) => q.share_token === token) || null;
    }
  },

  async saveQuotation(input: Partial<Quotation> & { enquiry_id: string }): Promise<Quotation> {
    const share_token =
      input.share_token || `ds-quote-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const quotation_number = input.quotation_number || generateNumber('QTN-2026');
    const subtotal = (input.line_items || []).reduce((sum, item) => sum + Number(item.total || 0), 0);
    const discount_amount = Math.max(0, Number(input.discount_amount || 0));
    const final_amount = Math.max(0, subtotal - discount_amount);
    const nextStatus = input.status || 'Sent';

    try {
      if (isBackendTemporarilyUnavailable() || input.enquiry_id.startsWith('enq-') || input.id?.startsWith('qtn-')) {
        throw new Error('Request timeout');
      }
      const row = {
        quotation_number,
        enquiry_id: input.enquiry_id,
        package_id: input.package_id || null,
        customer_name: input.customer_name || 'Client',
        customer_email: input.customer_email || null,
        customer_phone: input.customer_phone || null,
        event_type: input.event_type || 'Photography Commission',
        event_date: input.event_date || null,
        venue: input.venue || null,
        line_items: input.line_items || [],
        subtotal,
        discount_amount,
        discount_reason: input.discount_reason || null,
        final_amount,
        valid_until: input.valid_until || null,
        notes: input.notes || null,
        status: nextStatus,
        share_token
      };

      const { data, error } = input.id
        ? await withTimeout(supabase.from('quotations').update(row).eq('id', input.id).select().single())
        : await withTimeout(supabase.from('quotations').insert([row]).select().single());
      if (error) throw error;

      if (nextStatus === 'Sent') {
        await this.updateEnquiryStatus(input.enquiry_id, 'Quotation Sent');
      }
      return data as Quotation;
    } catch (err) {
      if (
        !isBackendUnavailableError(err) &&
        !isMissingSchemaError(err) &&
        !input.enquiry_id.startsWith('enq-') &&
        !input.id?.startsWith('qtn-')
      ) {
        throw err;
      }
      if (isBackendUnavailableError(err)) markBackendUnavailable();
      const db = readLocalDb();
      const now = new Date().toISOString();
      const saved: Quotation = {
        id: input.id || `qtn-${Date.now()}`,
        quotation_number,
        enquiry_id: input.enquiry_id,
        package_id: input.package_id,
        customer_name: input.customer_name || 'Client',
        customer_email: input.customer_email,
        customer_phone: input.customer_phone,
        event_type: input.event_type || 'Photography Commission',
        event_date: input.event_date,
        venue: input.venue,
        line_items: input.line_items || [],
        subtotal,
        discount_amount,
        discount_reason: input.discount_reason,
        final_amount,
        valid_until: input.valid_until,
        notes: input.notes,
        status: nextStatus,
        client_feedback: input.client_feedback,
        share_token,
        created_at: input.created_at || now,
        updated_at: now
      };
      const existingIdx = db.quotations.findIndex((q) => q.id === saved.id);
      if (existingIdx >= 0) db.quotations[existingIdx] = saved;
      else db.quotations.unshift(saved);

      const enq = db.enquiries.find((e) => e.id === input.enquiry_id);
      if (enq && nextStatus === 'Sent') {
        enq.status = 'Quotation Sent';
      }
      writeLocalDb(db);
      return saved;
    }
  },

  async respondToQuotation(
    token: string,
    decision: 'Accepted' | 'Revision Requested',
    feedback?: string
  ): Promise<Quotation> {
    const approvedAt = decision === 'Accepted' ? new Date().toISOString() : undefined;
    try {
      if (isBackendTemporarilyUnavailable() || token.startsWith('ds-quote-')) {
        const localMatch = readLocalDb().quotations.find((q) => q.share_token === token);
        if (localMatch) throw new Error('Request timeout');
      }
      const { data, error } = await withTimeout(
        supabase
          .from('quotations')
          .update({
            status: decision,
            client_feedback: feedback || null,
            approved_at: approvedAt || null,
            updated_at: new Date().toISOString()
          })
          .eq('share_token', token)
          .select()
          .single()
      );
      if (error) throw error;
      const updated = data as Quotation;
      if (updated.enquiry_id) {
        await this.updateEnquiryStatus(
          updated.enquiry_id,
          decision === 'Accepted' ? 'Interested' : 'Negotiation'
        );
      }
      return updated;
    } catch (err) {
      if (!isBackendUnavailableError(err) && !isMissingSchemaError(err) && !token.startsWith('ds-quote-')) throw err;
      if (isBackendUnavailableError(err)) markBackendUnavailable();
      const db = readLocalDb();
      const target = db.quotations.find((q) => q.share_token === token);
      if (!target) throw new Error('Quotation not found');
      target.status = decision;
      target.client_feedback = feedback;
      target.approved_at = approvedAt;
      target.updated_at = new Date().toISOString();
      const enq = db.enquiries.find((e) => e.id === target.enquiry_id);
      if (enq && enq.status !== 'Converted') {
        enq.status = decision === 'Accepted' ? 'Interested' : 'Negotiation';
      }
      writeLocalDb(db);
      return target;
    }
  },

  async convertEnquiryToBooking(enquiryId: string, payload?: ConvertBookingPayload): Promise<Booking> {
    const totalAmount = Math.max(0, Number(payload?.total_amount ?? 250000));
    const initialPaid = Math.max(0, Math.min(totalAmount, Number(payload?.initial_paid_amount ?? 50000)));
    const paymentStatus: Booking['payment_status'] =
      totalAmount > 0 && initialPaid >= totalAmount
        ? 'Paid'
        : initialPaid > 0
          ? 'Partially Paid'
          : 'Pending';
    const paymentMethod = payload?.payment_method || 'Bank Transfer';
    const paymentTitle =
      payload?.payment_title ||
      (paymentStatus === 'Paid' ? 'Full Package Settlement' : 'Initial Booking Advance');
    const installmentsInput = payload?.installments || [];

    const isLocalEnquiryId = enquiryId.startsWith('enq-');
    try {
      if (isLocalEnquiryId) {
        throw new Error('Request timeout');
      }
      const { data: enq, error: enqErr } = await withTimeout(
        supabase.from('enquiries').select('*').eq('id', enquiryId).single()
      );
      if (enqErr) throw enqErr;

      const customer_number = generateNumber('CUST');
      const { data: cust, error: custErr } = await withTimeout(
        supabase
          .from('customers')
          .insert([{
            customer_number,
            full_name: enq.customer_name,
            email: enq.email,
            phone: enq.phone,
            address: payload?.venue || enq.venue
          }])
          .select()
          .single()
      );
      if (custErr) throw custErr;

      const booking_number = generateNumber('BK-2026');
      const baseBookingInsert = {
        booking_number,
        customer_id: cust.id,
        enquiry_id: enq.id,
        package_id: payload?.package_id || null,
        event_type: payload?.event_type || enq.event_type,
        event_dates: payload?.event_dates || enq.event_date || 'Upcoming',
        venue: payload?.venue || enq.venue || 'TBD',
        total_amount: totalAmount,
        advance_amount: initialPaid,
        paid_amount: initialPaid,
        payment_status: paymentStatus,
        booking_status: 'Confirmed',
        assigned_team: payload?.assigned_team || 'Arjun K. & Senior Crew',
        live_stream_url: payload?.live_stream_url || null,
        internal_notes:
          payload?.internal_notes ||
          `Converted from lead ${enq.enquiry_number}. ${enq.notes || ''}`
      };

      let { data: booking, error: bookErr } = await withTimeout(
        supabase
          .from('bookings')
          .insert([{ ...baseBookingInsert, quotation_id: payload?.quotation_id || null }])
          .select('*, customer:customers(*), package:packages(*)')
          .single()
      );
      if (bookErr && isMissingSchemaError(bookErr)) {
        const retry = await withTimeout(
          supabase
            .from('bookings')
            .insert([baseBookingInsert])
            .select('*, customer:customers(*), package:packages(*)')
            .single()
        );
        booking = retry.data;
        bookErr = retry.error;
      }
      if (bookErr) throw bookErr;

      await withTimeout(
        supabase.from('enquiries').update({ status: 'Converted' }).eq('id', enquiryId)
      );

      let firstPaidInstallmentId: string | undefined;
      if (installmentsInput.length > 0) {
        const instRows = installmentsInput.map((inst, idx) => ({
          booking_id: booking.id,
          installment_name: inst.installment_name,
          amount: Number(inst.amount || 0),
          due_date: inst.due_date || null,
          status: idx === 0 && initialPaid > 0 && Number(inst.amount) <= initialPaid ? 'Paid' : 'Pending',
          paid_at: idx === 0 && initialPaid > 0 && Number(inst.amount) <= initialPaid ? new Date().toISOString() : null
        }));
        const { data: createdInsts, error: instErr } = await withTimeout(
          supabase.from('payment_installments').insert(instRows).select()
        );
        if (!instErr && createdInsts && createdInsts[0] && createdInsts[0].status === 'Paid') {
          firstPaidInstallmentId = createdInsts[0].id;
        } else if (instErr) {
          const db = readLocalDb();
          instRows.forEach((row, idx) => {
            db.payment_installments.push({
              id: `inst-${Date.now()}-${idx}`,
              booking_id: booking.id,
              installment_name: row.installment_name,
              amount: row.amount,
              due_date: row.due_date || undefined,
              status: row.status as 'Paid' | 'Pending',
              paid_at: row.paid_at || undefined
            });
          });
          writeLocalDb(db);
        }
      }

      if (initialPaid > 0) {
        const basePayInsert = {
          booking_id: booking.id,
          customer_id: cust.id,
          receipt_number: generateNumber('DS-REC-2026'),
          amount: initialPaid,
          payment_method: paymentMethod,
          payment_status: 'Paid',
          title: paymentTitle
        };
        const { error: payErr } = await withTimeout(
          supabase.from('payments').insert([{ ...basePayInsert, installment_id: firstPaidInstallmentId || null }])
        );
        if (payErr && isMissingSchemaError(payErr)) {
          await withTimeout(supabase.from('payments').insert([basePayInsert]));
        }
      }

      const enrichedBooking: Booking = {
        ...booking,
        customer: booking.customer || cust
      };
      await this.issueClientCredentials(enrichedBooking.id, enrichedBooking);
      return enrichedBooking;
    } catch (err) {
      if (!isBackendUnavailableError(err) && !isLocalEnquiryId) throw err;
      if (isBackendUnavailableError(err)) {
        markBackendUnavailable();
      }
      const db = readLocalDb();
      const enq = db.enquiries.find((item) => item.id === enquiryId);
      if (!enq) throw new Error('Enquiry not found');

      const custId = `cust-${Date.now()}`;
      const customer = {
        id: custId,
        customer_number: generateNumber('CUST'),
        full_name: enq.customer_name,
        email: enq.email,
        phone: enq.phone,
        address: payload?.venue || enq.venue
      };
      db.customers.unshift(customer);

      const matchedPkg = payload?.package_id
        ? db.packages.find((p) => p.id === payload.package_id)
        : undefined;

      const bookingId = `bk-${Date.now()}`;
      const booking: Booking = {
        id: bookingId,
        booking_number: generateNumber('BK-2026'),
        customer_id: custId,
        enquiry_id: enq.id,
        quotation_id: payload?.quotation_id,
        package_id: payload?.package_id,
        event_type: payload?.event_type || enq.event_type,
        booking_date: new Date().toISOString().slice(0, 10),
        event_dates: payload?.event_dates || enq.event_date || 'Upcoming',
        venue: payload?.venue || enq.venue || 'TBD',
        total_amount: totalAmount,
        advance_amount: initialPaid,
        paid_amount: initialPaid,
        payment_status: paymentStatus,
        booking_status: 'Confirmed',
        contract_status: 'Signed',
        assigned_team: payload?.assigned_team || 'Arjun K. & Senior Crew',
        live_stream_url: payload?.live_stream_url,
        internal_notes:
          payload?.internal_notes ||
          `Converted from lead ${enq.enquiry_number}. ${enq.notes || ''}`,
        customer,
        package: matchedPkg
      };
      db.bookings.unshift(booking);
      enq.status = 'Converted';
      if (payload?.quotation_id) {
        const linkedQuote = db.quotations.find((q) => q.id === payload.quotation_id);
        if (linkedQuote && linkedQuote.status !== 'Accepted') {
          linkedQuote.status = 'Accepted';
          linkedQuote.approved_at = new Date().toISOString();
        }
      }
      db.timeline_stages.push(...createLocalTimelineStages(bookingId, booking.event_dates, initialPaid > 0));

      let firstPaidInstallmentId: string | undefined;
      if (installmentsInput.length > 0) {
        installmentsInput.forEach((inst, idx) => {
          const isPaidNow = idx === 0 && initialPaid > 0 && Number(inst.amount) <= initialPaid;
          const instId = `inst-${Date.now()}-${idx}`;
          if (isPaidNow && !firstPaidInstallmentId) firstPaidInstallmentId = instId;
          db.payment_installments.push({
            id: instId,
            booking_id: bookingId,
            installment_name: inst.installment_name,
            amount: Number(inst.amount || 0),
            due_date: inst.due_date,
            status: isPaidNow ? 'Paid' : 'Pending',
            paid_at: isPaidNow ? new Date().toISOString() : undefined
          });
        });
      }

      if (initialPaid > 0) {
        db.payments.unshift({
          id: `pay-${Date.now()}`,
          booking_id: bookingId,
          customer_id: custId,
          installment_id: firstPaidInstallmentId,
          receipt_number: generateNumber('DS-REC-2026'),
          amount: initialPaid,
          payment_method: paymentMethod,
          payment_date: new Date().toISOString().slice(0, 10),
          payment_status: 'Paid',
          title: paymentTitle
        });
      }
      writeLocalDb(db);
      await this.issueClientCredentials(bookingId, booking);
      return booking;
    }
  },

  // 3. Bookings
  async getBookings(): Promise<Booking[]> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('bookings')
          .select('*, customer:customers(*), package:packages(*)')
          .order('created_at', { ascending: false })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      return readLocalDb().bookings;
    }
  },

  async getBookingById(bookingId: string): Promise<Booking> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('bookings')
          .select('*, customer:customers(*), package:packages(*)')
          .eq('id', bookingId)
          .single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const found = readLocalDb().bookings.find((b) => b.id === bookingId);
      if (!found) throw new Error('Booking not found');
      return found;
    }
  },

  // 4. Timeline Stages
  async getTimelineStages(bookingId: string): Promise<TimelineStage[]> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('timeline_stages')
          .select('*')
          .eq('booking_id', bookingId)
          .order('stage_number', { ascending: true })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      return readLocalDb().timeline_stages.filter((s) => s.booking_id === bookingId);
    }
  },

  async updateTimelineStage(stageId: string, updates: Partial<TimelineStage>): Promise<TimelineStage> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('timeline_stages')
          .update(updates)
          .eq('id', stageId)
          .select()
          .single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const db = readLocalDb();
      const idx = db.timeline_stages.findIndex((s) => s.id === stageId);
      if (idx === -1) throw new Error('Timeline stage not found');
      db.timeline_stages[idx] = { ...db.timeline_stages[idx], ...updates };
      writeLocalDb(db);
      return db.timeline_stages[idx];
    }
  },

  // 5. Events Schedule
  async getEvents(bookingId: string): Promise<EventSchedule[]> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('events')
          .select('*')
          .eq('booking_id', bookingId)
          .order('event_date', { ascending: true })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      return readLocalDb().events.filter((e) => e.booking_id === bookingId);
    }
  },

  // 6. Payments
  async getPayments(bookingId?: string): Promise<Payment[]> {
    try {
      let query = supabase.from('payments').select('*').order('created_at', { ascending: false });
      if (bookingId) query = query.eq('booking_id', bookingId);
      const { data, error } = await withTimeout(query);
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const all = readLocalDb().payments;
      return bookingId ? all.filter((p) => p.booking_id === bookingId) : all;
    }
  },

  async getInstallments(bookingId?: string): Promise<PaymentInstallment[]> {
    try {
      if (isBackendTemporarilyUnavailable() || bookingId?.startsWith('bk-')) {
        throw new Error('Request timeout');
      }
      let query = supabase
        .from('payment_installments')
        .select('*')
        .order('due_date', { ascending: true });
      if (bookingId) query = query.eq('booking_id', bookingId);
      const { data, error } = await withTimeout(query);
      if (error) throw error;
      return (data || []) as PaymentInstallment[];
    } catch (err) {
      if (!isBackendUnavailableError(err) && !isMissingSchemaError(err) && !bookingId?.startsWith('bk-')) throw err;
      if (isBackendUnavailableError(err)) markBackendUnavailable();
      const all = readLocalDb().payment_installments;
      return bookingId ? all.filter((inst) => inst.booking_id === bookingId) : all;
    }
  },

  async recordPayment(payment: Partial<Payment>): Promise<Payment> {
    const receipt_number = generateNumber('DS-REC-2026');
    const isLocalBooking = Boolean(payment.booking_id?.startsWith('bk-'));
    try {
      if (isBackendTemporarilyUnavailable() || isLocalBooking) {
        throw new Error('Request timeout');
      }
      const { data, error } = await withTimeout(
        supabase
          .from('payments')
          .insert([{ ...payment, receipt_number }])
          .select()
          .single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err) && !isLocalBooking) throw err;
      if (isBackendUnavailableError(err)) markBackendUnavailable();
      const db = readLocalDb();
      const created: Payment = {
        id: `pay-${Date.now()}`,
        booking_id: payment.booking_id || '',
        customer_id: payment.customer_id,
        installment_id: payment.installment_id,
        receipt_number,
        amount: Number(payment.amount || 0),
        payment_method: payment.payment_method || 'Bank Transfer',
        payment_date: new Date().toISOString().slice(0, 10),
        payment_status: payment.payment_status || 'Paid',
        title: payment.title || 'Studio Installment',
        notes: payment.notes
      };
      db.payments.unshift(created);
      if (created.installment_id && created.payment_status === 'Paid') {
        const inst = db.payment_installments.find((item) => item.id === created.installment_id);
        if (inst) {
          inst.status = 'Paid';
          inst.paid_at = new Date().toISOString();
        }
      }
      const targetBooking = db.bookings.find((b) => b.id === created.booking_id);
      if (targetBooking) {
        const totalPaid = db.payments
          .filter((p) => p.booking_id === targetBooking.id && p.payment_status === 'Paid')
          .reduce((sum, p) => sum + Number(p.amount || 0), 0);
        targetBooking.paid_amount = totalPaid;
        targetBooking.payment_status =
          totalPaid >= Number(targetBooking.total_amount || 0)
            ? 'Paid'
            : totalPaid > 0
              ? 'Partially Paid'
              : 'Pending';
      }
      writeLocalDb(db);
      return created;
    }
  },

  // 7. Gallery Images
  async getGalleryImages(bookingId?: string): Promise<GalleryImage[]> {
    try {
      if (bookingId) {
        const { data: galleries, error: galErr } = await withTimeout(
          supabase.from('galleries').select('id').eq('booking_id', bookingId)
        );
        if (galErr) throw galErr;
        const galleryIds = (galleries || []).map((g) => g.id);
        if (galleryIds.length === 0) return [];
        const { data, error } = await withTimeout(
          supabase
            .from('gallery_images')
            .select('*')
            .in('gallery_id', galleryIds)
            .order('sort_order', { ascending: true })
        );
        if (error) throw error;
        return data || [];
      }
      const { data, error } = await withTimeout(
        supabase.from('gallery_images').select('*').order('sort_order', { ascending: true })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      return readLocalDb().gallery_images;
    }
  },

  // 8. Album Proofing Spreads
  async getAlbumSpreads(bookingId?: string): Promise<AlbumSpread[]> {
    try {
      if (bookingId) {
        const { data: albums, error: albErr } = await withTimeout(
          supabase.from('album_projects').select('id').eq('booking_id', bookingId)
        );
        if (albErr) throw albErr;
        const albumIds = (albums || []).map((a) => a.id);
        if (albumIds.length === 0) return [];
        const { data, error } = await withTimeout(
          supabase
            .from('album_pages')
            .select('*')
            .in('album_id', albumIds)
            .order('page_number', { ascending: true })
        );
        if (error) throw error;
        return data || [];
      }
      const { data, error } = await withTimeout(
        supabase.from('album_pages').select('*').order('page_number', { ascending: true })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      return readLocalDb().album_pages;
    }
  },

  async updateAlbumSpread(spreadId: string, updates: Partial<AlbumSpread>): Promise<AlbumSpread> {
    try {
      const { data, error } = await withTimeout(
        supabase.from('album_pages').update(updates).eq('id', spreadId).select().single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      const db = readLocalDb();
      const idx = db.album_pages.findIndex((p) => p.id === spreadId);
      if (idx === -1) throw new Error('Album spread not found');
      db.album_pages[idx] = { ...db.album_pages[idx], ...updates };
      writeLocalDb(db);
      return db.album_pages[idx];
    }
  },

  // 9. Production Tasks
  async getProductionTasks(): Promise<ProductionTask[]> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('production_tasks')
          .select('*')
          .order('created_at', { ascending: false })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      return readLocalDb().production_tasks;
    }
  },

  async updateProductionTask(taskId: string, updates: Partial<ProductionTask>): Promise<ProductionTask> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('production_tasks')
          .update(updates)
          .eq('id', taskId)
          .select()
          .single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      const db = readLocalDb();
      const idx = db.production_tasks.findIndex((t) => t.id === taskId);
      if (idx === -1) throw new Error('Production task not found');
      db.production_tasks[idx] = { ...db.production_tasks[idx], ...updates };
      writeLocalDb(db);
      return db.production_tasks[idx];
    }
  },

  // 10. Staff Directory
  async getStaff(): Promise<StaffMember[]> {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('staff')
          .select('*, profile:profiles(*)')
          .order('created_at', { ascending: true })
      );
      if (error) throw error;
      return data || [];
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      return readLocalDb().staff;
    }
  },

  // 11. Packages CMS (Website Services)
  async savePackage(pkg: Partial<Package>): Promise<Package> {
    const cleanPkg: Partial<Package> = {
      ...pkg,
      package_code: pkg.package_code || generateNumber('PKG'),
      name: (pkg.name || 'Untitled Package').trim(),
      category: (pkg.category || 'Weddings').trim(),
      description: (pkg.description || '').trim(),
      pricing: Number(pkg.pricing || 0),
      image_url: pkg.image_url || '/images/services/wedding.jpg',
      badge: pkg.badge?.trim() || undefined,
      active: pkg.active ?? true
    };

    try {
      if (pkg.id) {
        const { data, error } = await withTimeout(
          supabase.from('packages').update(cleanPkg).eq('id', pkg.id).select().single()
        );
        if (error) throw error;
        return data;
      }
      const { data, error } = await withTimeout(
        supabase.from('packages').insert([cleanPkg]).select().single()
      );
      if (error) throw error;
      return data;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      const db = readLocalDb();
      if (pkg.id) {
        const idx = db.packages.findIndex((p) => p.id === pkg.id);
        if (idx !== -1) {
          db.packages[idx] = { ...db.packages[idx], ...cleanPkg } as Package;
          writeLocalDb(db);
          return db.packages[idx];
        }
      }
      const created: Package = {
        id: `pkg-${Date.now()}`,
        package_code: cleanPkg.package_code!,
        name: cleanPkg.name!,
        category: cleanPkg.category!,
        description: cleanPkg.description,
        pricing: cleanPkg.pricing!,
        image_url: cleanPkg.image_url,
        badge: cleanPkg.badge,
        active: true
      };
      db.packages.unshift(created);
      writeLocalDb(db);
      return created;
    }
  },

  async deletePackage(packageId: string): Promise<void> {
    try {
      const { error } = await withTimeout(supabase.from('packages').delete().eq('id', packageId));
      if (error) throw error;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      markBackendUnavailable();
      const db = readLocalDb();
      db.packages = db.packages.filter((p) => p.id !== packageId);
      writeLocalDb(db);
    }
  },

  // 12. Gallery Upload & Public Portfolio Management
  getPublicGalleryItems(): GalleryPortfolioItem[] {
    const db = readLocalDb();
    return [...(db.public_gallery || []), ...GALLERY_ITEMS];
  },

  async addGalleryImage(input: {
    title: string;
    category: 'weddings' | 'maternity' | 'editorial' | 'rituals';
    storage_path: string;
    target: 'client' | 'public';
    subtitle?: string;
    resolution?: string;
    lens?: string;
  }): Promise<{ clientImage?: GalleryImage; publicItem?: GalleryPortfolioItem }> {
    const db = readLocalDb();
    if (input.target === 'public') {
      const publicItem: GalleryPortfolioItem = {
        src: input.storage_path,
        title: input.title.trim(),
        category: input.category,
        subtitle: input.subtitle?.trim() || `${input.category.toUpperCase()} • Studio Upload`,
        objectPos: 'object-center'
      };
      db.public_gallery = [publicItem, ...(db.public_gallery || [])];
      writeLocalDb(db);
      return { publicItem };
    }

    const clientImage: GalleryImage = {
      id: `img-${Date.now()}`,
      gallery_id: '90000000-0000-0000-0000-000000000001',
      storage_path: input.storage_path,
      title: input.title.trim(),
      category: input.category,
      metadata: {
        resolution: input.resolution || '45.7 MP RAW',
        lens: input.lens || 'Studio Upload'
      }
    };
    db.gallery_images = [clientImage, ...db.gallery_images];
    writeLocalDb(db);
    return { clientImage };
  },

  async deleteGalleryImage(idOrSrc: string, target: 'client' | 'public'): Promise<void> {
    const db = readLocalDb();
    if (target === 'public') {
      db.public_gallery = (db.public_gallery || []).filter((g) => g.src !== idOrSrc);
    } else {
      db.gallery_images = db.gallery_images.filter((g) => g.id !== idOrSrc);
    }
    writeLocalDb(db);
  },

  // 13. Client Onboarding Credentials & Authentication
  getClientCredentials(): ClientCredential[] {
    return readLocalDb().client_credentials || [];
  },

  async issueClientCredentials(bookingId: string, knownBooking?: Booking): Promise<ClientCredential> {
    const db = readLocalDb();
    const existing = (db.client_credentials || []).find((c) => c.booking_id === bookingId);
    if (existing) return existing;

    let booking = knownBooking || db.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      booking = await this.getBookingById(bookingId);
    }
    const codeSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
    const credential: ClientCredential = {
      id: `cred-${Date.now()}`,
      booking_id: booking.id,
      booking_number: booking.booking_number,
      customer_name: booking.customer?.full_name || 'Studio Client',
      email: (booking.customer?.email || `${booking.booking_number.toLowerCase()}@dsphotography.com`).toLowerCase(),
      phone: booking.customer?.phone,
      access_code: `DS-${codeSuffix}`,
      issued_at: new Date().toISOString()
    };
    db.client_credentials = [credential, ...(db.client_credentials || [])];
    writeLocalDb(db);
    return credential;
  },

  authenticateClient(emailInput: string, passwordInput: string): { profile: Profile; bookingNumber: string } {
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();
    const creds = this.getClientCredentials();
    const matched = creds.find((c) => c.email.toLowerCase() === cleanEmail);

    // Allow demo default mask ('••••••••') or 'client' for the seeded demo client account
    const isDemoClient = cleanEmail === 'client@singhania.com';
    const validDemoPass = isDemoClient && (cleanPass === '••••••••' || cleanPass.toLowerCase() === 'client');

    if (matched && (matched.access_code.toLowerCase() === cleanPass.toLowerCase() || validDemoPass)) {
      return {
        bookingNumber: matched.booking_number,
        profile: {
          id: matched.id,
          full_name: matched.customer_name,
          email: matched.email,
          phone: matched.phone,
          role: 'CLIENT',
          title: 'Patron',
          avatar: '/images/gallery/g6.jpg'
        }
      };
    }

    if (validDemoPass) {
      return {
        bookingNumber: 'BK-2026-089',
        profile: {
          id: 'a0000000-0000-0000-0000-000000000002',
          full_name: 'Radhika & Vikram Singhania',
          email: 'client@singhania.com',
          phone: '+91 98765 43210',
          role: 'CLIENT',
          title: 'Patron',
          avatar: '/images/gallery/g6.jpg'
        }
      };
    }

    throw new Error('Invalid client email or access code. Please check the credentials issued by DS Studio.');
  }
};
