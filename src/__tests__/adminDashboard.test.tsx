import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { useAuthStore } from '../stores/authStore';
import { dsApi } from '../services/api';

describe('AdminDashboardPage full wiring and section coverage', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    useAuthStore.getState().loginAs('SUPER_ADMIN');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  });

  const renderAdmin = (initialPath = '/studio-admin') => {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/studio-admin" element={<AdminDashboardPage />} />
          <Route path="/studio-admin/:section" element={<AdminDashboardPage />} />
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/" element={<div>Public Home</div>} />
        </Routes>
      </MemoryRouter>
    );
  };

  it('renders all 12 sidebar sections including Production, Galleries, Albums, and Settings', async () => {
    renderAdmin('/studio-admin');

    await waitFor(
      () => {
        expect(screen.getByText(/Real-Time Studio Analytics & KPIs/i)).toBeTruthy();
      },
      { timeout: 3500 }
    );

    const tabExpectations: Array<[string, RegExp]> = [
      ['Enquiries', /Inbound Website Enquiries/i],
      ['Bookings & Contracts', /Master Bookings & Contracts/i],
      ['Customers CRM', /Patrons & Couples CRM/i],
      ['Timeline Workflow', /Master 17-Stage Project Timeline/i],
      ['Payments & Ledger', /Payments, Invoices & Balances/i],
      ['Production & Editing', /Production & Editing Tasks/i],
      ['Galleries & Media', /Galleries & Media Delivery/i],
      ['Album Projects', /Album Projects & Spread Approvals/i],
      ['Staff & Crew', /Studio Photographers, Editors & Engineers/i],
      ['Revenue Analytics', /Financial & Operational Reports/i],
      ['Studio Settings', /Studio Settings & Website Packages/i]
    ];

    for (const [buttonLabel, headingRegex] of tabExpectations) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(buttonLabel, 'i') }));
      await waitFor(() => {
        expect(screen.getByText(headingRegex)).toBeTruthy();
      });
    }
  });

  it('creates a new enquiry from the Admin modal and updates booking paid_amount on payment', async () => {
    renderAdmin('/studio-admin');

    await waitFor(
      () => {
        expect(screen.getByText(/Real-Time Studio Analytics & KPIs/i)).toBeTruthy();
      },
      { timeout: 3500 }
    );

    fireEvent.click(screen.getByRole('button', { name: /new enquiry \/ booking/i }));
    fireEvent.change(screen.getByLabelText(/client name/i), { target: { value: 'Prakash & Anitha' } });
    fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: /save enquiry to studio erp/i }));

    await waitFor(() => {
      expect(screen.getByText('Prakash & Anitha')).toBeTruthy();
    });

    const bookingsBefore = await dsApi.getBookings();
    const first = bookingsBefore[0];
    const paidBefore = Number(first.paid_amount || 0);

    await dsApi.recordPayment({
      booking_id: first.id,
      amount: 25000,
      payment_method: 'UPI',
      title: 'Test Payment Sync'
    });

    const bookingsAfter = await dsApi.getBookings();
    expect(Number(bookingsAfter[0].paid_amount)).toBe(paidBefore + 25000);
  });

  it('issues client credentials, uploads public/client gallery photos, and updates website packages', async () => {
    const bookings = await dsApi.getBookings();
    const cred = await dsApi.issueClientCredentials(bookings[0].id);
    expect(cred.access_code).toMatch(/^DS-/);

    const authSuccess = dsApi.authenticateClient(cred.email, cred.access_code);
    expect(authSuccess.profile.role).toBe('CLIENT');
    expect(authSuccess.bookingNumber).toBe(bookings[0].booking_number);

    expect(() => dsApi.authenticateClient(cred.email, 'WRONG-CODE')).toThrow(/Invalid client email/i);

    await dsApi.addGalleryImage({
      title: 'Admin Uploaded Bridal',
      category: 'weddings',
      storage_path: '/images/gallery/g1.jpg',
      target: 'public'
    });
    expect(dsApi.getPublicGalleryItems().some((i) => i.title === 'Admin Uploaded Bridal')).toBe(true);

    const pkg = await dsApi.savePackage({
      name: 'Luxury Drone Highlight',
      category: 'Motion Film',
      pricing: 65000,
      badge: 'New'
    });
    const allPackages = await dsApi.getPackages();
    expect(allPackages.some((p) => p.id === pkg.id && p.name === 'Luxury Drone Highlight')).toBe(true);
  });
});
