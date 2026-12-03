import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { LoginPage } from '../pages/public/LoginPage';
import { ClientPortalPage } from '../pages/client/ClientPortalPage';
import { useAuthStore } from '../stores/authStore';

describe('Client Login & ClientPortalPage wiring', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    useAuthStore.getState().loginAs('CLIENT');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  });

  it('shows Client Login instead of Couple Login on LoginPage', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /client login/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /couple login/i })).toBeNull();
  });

  it('renders ClientPortalPage with sidebar layout and switches across all 9 tabs cleanly', async () => {
    render(
      <MemoryRouter initialEntries={['/client-portal']}>
        <Routes>
          <Route path="/client-portal" element={<ClientPortalPage />} />
          <Route path="/client-portal/:subpage" element={<ClientPortalPage />} />
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/" element={<div>Public Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(
      () => {
        expect(screen.getByText(/Production Status/i)).toBeTruthy();
      },
      { timeout: 3500 }
    );

    const nav = screen.getByRole('navigation', { name: /client portal navigation/i });
    expect(nav).toBeTruthy();
    expect(screen.getByText(/Back to Website/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /sign out/i })).toBeTruthy();

    const tabExpectations: Array<[string, RegExp]> = [
      ['17-Stage Timeline', /Master 17-Stage Project Workflow/i],
      ['Events Schedule', /Event Schedule & Coverage Logistics/i],
      ['Client Gallery', /Client Photography Gallery/i],
      ['Album Proofing', /Italian Leather Album Proofing/i],
      ['Payments & Ledger', /Invoices, Receipts & Installments/i],
      ['Documents', /Contracts & Official Agreements/i],
      ['Notifications', /Client Alerts & Notifications/i],
      ['Client Profile', /Client Profile & Preferences/i]
    ];

    for (const [label, headingRegex] of tabExpectations) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(label, 'i') }));
      await waitFor(() => {
        expect(screen.getByText(headingRegex)).toBeTruthy();
      });
    }
  });
});
