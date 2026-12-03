import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ClientRoute, AdminRoute } from '../components/navigation/RouteGuards';
import { LoginPage } from '../pages/public/LoginPage';
import { useAuthStore } from '../stores/authStore';

const renderWithRoutes = (initialPath: string) => {
  cleanup();
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route
          path="/client-portal"
          element={
            <ClientRoute>
              <div>Client Portal Content</div>
            </ClientRoute>
          }
        />
        <Route
          path="/studio-admin"
          element={
            <AdminRoute>
              <div>Studio Admin Content</div>
            </AdminRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
};

describe('RouteGuards Real Auth Gate Behavior', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    useAuthStore.getState().logout();
  });

  it('redirects unauthenticated users from /client-portal to /login', () => {
    renderWithRoutes('/client-portal');
    expect(screen.getByText('Login Page')).toBeTruthy();
  });

  it('redirects unauthenticated users from /studio-admin to /login', () => {
    renderWithRoutes('/studio-admin');
    expect(screen.getByText('Login Page')).toBeTruthy();
  });

  it('allows CLIENT users into /client-portal and blocks /studio-admin', () => {
    useAuthStore.getState().loginAs('CLIENT');
    renderWithRoutes('/client-portal');
    expect(screen.getByText('Client Portal Content')).toBeTruthy();

    renderWithRoutes('/studio-admin');
    expect(screen.getByText('Client Portal Content')).toBeTruthy();
  });

  it('allows SUPER_ADMIN users into /studio-admin and to preview /client-portal', () => {
    useAuthStore.getState().loginAs('SUPER_ADMIN');
    renderWithRoutes('/studio-admin');
    expect(screen.getByText('Studio Admin Content')).toBeTruthy();

    renderWithRoutes('/client-portal');
    expect(screen.getByText('Client Portal Content')).toBeTruthy();
  });

  it('redirects Studio Admin login to /studio-admin even when coming from /client-portal', () => {
    cleanup();
    render(
      <MemoryRouter initialEntries={['/client-portal']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/client-portal"
            element={
              <ClientRoute>
                <div>Client Portal Content</div>
              </ClientRoute>
            }
          />
          <Route
            path="/studio-admin"
            element={
              <AdminRoute>
                <div>Studio Admin Content</div>
              </AdminRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /studio admin/i }));
    fireEvent.click(screen.getByRole('button', { name: /enter secure vault/i }));

    expect(screen.getByText('Studio Admin Content')).toBeTruthy();
  });
});
