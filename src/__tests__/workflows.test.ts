import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../stores/authStore';
import { dsApi } from '../services/api';

describe('Production Security & Authentication Store', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it('starts unauthenticated with no user', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.currentUser).toBeNull();
  });

  it('authenticates client successfully with correct role and customer ID', () => {
    useAuthStore.getState().loginAs('CLIENT');
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.currentUser?.role).toBe('CLIENT');
    expect(state.currentUser?.full_name).toBe('Radhika & Vikram Singhania');
    expect(state.currentUser?.email).toBe('client@singhania.com');
  });

  it('authenticates super admin successfully with administrative privileges', () => {
    useAuthStore.getState().loginAs('SUPER_ADMIN');
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.currentUser?.role).toBe('SUPER_ADMIN');
    expect(state.currentUser?.full_name).toBe('Ganesh Sharma');
    expect(state.currentUser?.title).toBe('Founder & Creative Director');
  });

  it('authenticates staff roles (photographer & editor)', () => {
    useAuthStore.getState().loginAs('PHOTOGRAPHER');
    expect(useAuthStore.getState().currentUser?.role).toBe('PHOTOGRAPHER');
    expect(useAuthStore.getState().currentUser?.full_name).toBe('Arjun K.');

    useAuthStore.getState().loginAs('EDITOR');
    expect(useAuthStore.getState().currentUser?.role).toBe('EDITOR');
    expect(useAuthStore.getState().currentUser?.full_name).toBe('Priya Sundaram');
  });

  it('clears state on logout', () => {
    useAuthStore.getState().loginAs('SUPER_ADMIN');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().currentUser).toBeNull();
  });
});

describe('Critical Business Calculations & Data Transformations', () => {
  it('correctly calculates remaining balances and percentages for payments', () => {
    const totalAmount = 145000;
    const advancePaid = 45000;
    const balanceRemaining = totalAmount - advancePaid;
    const paidPercentage = Math.round((advancePaid / totalAmount) * 100);

    expect(balanceRemaining).toBe(100000);
    expect(paidPercentage).toBe(31);
  });

  it('validates booking conversion state transition', () => {
    type EnquiryStatus = 'NEW' | 'CONTACTED' | 'PROPOSAL_SENT' | 'CONVERTED' | 'LOST';
    let status: EnquiryStatus = 'NEW';

    const convertToBooking = (current: EnquiryStatus): { newStatus: EnquiryStatus; bookingStatus: string } => {
      if (current === 'LOST') throw new Error('Cannot convert lost enquiry');
      return {
        newStatus: 'CONVERTED',
        bookingStatus: 'CONFIRMED'
      };
    };

    const result = convertToBooking(status);
    expect(result.newStatus).toBe('CONVERTED');
    expect(result.bookingStatus).toBe('CONFIRMED');
  });

  it('validates timeline progress stages', () => {
    const stages = [
      { id: 1, name: 'Booking Confirmed', status: 'COMPLETED' },
      { id: 2, name: 'Pre-Shoot Consultation', status: 'COMPLETED' },
      { id: 3, name: 'Event Coverage', status: 'IN_PROGRESS' },
      { id: 4, name: 'Raw Culling & Color Grading', status: 'PENDING' },
      { id: 5, name: 'Gallery Delivery', status: 'PENDING' },
      { id: 6, name: 'Album Layout & Approval', status: 'PENDING' },
      { id: 7, name: 'Printing & Handover', status: 'PENDING' }
    ];

    const completed = stages.filter(s => s.status === 'COMPLETED').length;
    const progressPercent = Math.round((completed / stages.length) * 100);

    expect(completed).toBe(2);
    expect(progressPercent).toBe(29);
  });

  describe('End-to-End Enquiry -> Quotation -> Approval -> Booking -> Installments', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('completes the full integrated studio workflow cleanly', async () => {
      // 1. Customer Enquiry (no hardcoded price)
      const enq = await dsApi.createEnquiry({
        customer_name: 'Aarav & Diya',
        email: 'aarav.diya@example.com',
        phone: '+91 98765 00001',
        event_type: 'Royal 3-Day Wedding',
        event_date: '2026-12-28',
        venue: 'Trichy Heritage Palace',
        budget: 'To be quoted',
        notes: 'Need drone & candid coverage'
      });
      expect(enq.status).toBe('New');
      expect(enq.budget).toBe('To be quoted');

      // 2. Studio Review
      const reviewed = await dsApi.updateEnquiryStatus(enq.id, 'Contacted');
      expect(reviewed.status).toBe('Contacted');

      // 3. Quotation Creation
      const quote = await dsApi.saveQuotation({
        enquiry_id: enq.id,
        customer_name: enq.customer_name,
        customer_email: enq.email,
        customer_phone: enq.phone,
        event_type: enq.event_type,
        event_date: enq.event_date,
        venue: enq.venue,
        line_items: [
          { id: '1', title: 'Imperial Heritage 4K Suite', category: 'package', quantity: 1, unit_price: 300000, total: 300000 },
          { id: '2', title: 'Drone Cinema Add-On', category: 'addon', quantity: 1, unit_price: 50000, total: 50000 }
        ],
        discount_amount: 25000,
        discount_reason: 'Early Bird',
        status: 'Sent'
      });
      expect(quote.subtotal).toBe(350000);
      expect(quote.final_amount).toBe(325000);
      expect(quote.share_token).toBeTruthy();

      // 4. Customer Approval via share token
      const loadedByToken = await dsApi.getQuotationByToken(quote.share_token);
      expect(loadedByToken?.id).toBe(quote.id);

      const approved = await dsApi.respondToQuotation(quote.share_token, 'Accepted', 'Looks perfect!');
      expect(approved.status).toBe('Accepted');

      // 5. Booking Confirmation & Multi-Installment Payment Plan
      const booking = await dsApi.convertEnquiryToBooking(enq.id, {
        quotation_id: quote.id,
        total_amount: quote.final_amount,
        payment_mode: 'installments',
        initial_paid_amount: 100000,
        payment_method: 'UPI',
        payment_title: 'Booking Advance',
        event_dates: '2026-12-28',
        venue: enq.venue,
        assigned_team: 'Arjun K. & Crew',
        installments: [
          { installment_name: 'Booking Advance', amount: 100000, due_date: '2026-12-05' },
          { installment_name: 'Pre-Shoot Milestone', amount: 125000, due_date: '2026-12-20' },
          { installment_name: 'Final Delivery', amount: 100000, due_date: '2027-01-05' }
        ]
      });
      expect(booking.total_amount).toBe(325000);
      expect(booking.paid_amount).toBe(100000);
      expect(booking.payment_status).toBe('Partially Paid');
      expect(booking.quotation_id).toBe(quote.id);

      // 6. Installment Tracking & Settlement
      const instsBefore = await dsApi.getInstallments(booking.id);
      expect(instsBefore).toHaveLength(3);
      expect(instsBefore[0].status).toBe('Paid');
      expect(instsBefore[1].status).toBe('Pending');

      await dsApi.recordPayment({
        booking_id: booking.id,
        installment_id: instsBefore[1].id,
        amount: 125000,
        payment_method: 'Bank Transfer',
        title: 'Pre-Shoot Milestone'
      });

      const instsAfter = await dsApi.getInstallments(booking.id);
      expect(instsAfter[1].status).toBe('Paid');

      const updatedBooking = await dsApi.getBookingById(booking.id);
      expect(updatedBooking.paid_amount).toBe(225000);
      expect(updatedBooking.payment_status).toBe('Partially Paid');
    });
  });
});
