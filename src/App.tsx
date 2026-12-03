import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './pages/public/HomePage';
import { GalleryPage } from './pages/public/GalleryPage';
import { BlogsPage } from './pages/public/BlogsPage';
import { FaqsPage } from './pages/public/FaqsPage';
import { LoginPage } from './pages/public/LoginPage';
import { QuotationReviewPage } from './pages/public/QuotationReviewPage';
import { ClientPortalPage } from './pages/client/ClientPortalPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ClientRoute, AdminRoute } from './components/navigation/RouteGuards';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Luxury Photography Brand Website Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<HomePage defaultSection="about" />} />
          <Route path="/services" element={<HomePage defaultSection="services" />} />
          <Route path="/photography" element={<HomePage defaultSection="services" />} />
          <Route path="/special-offers" element={<HomePage defaultSection="specials" />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/faq" element={<Navigate to="/faqs" replace />} />
          <Route path="/testimonials" element={<HomePage defaultSection="testimonials" />} />
          <Route path="/contact" element={<HomePage defaultSection="contact" />} />
          <Route path="/book-your-date" element={<HomePage defaultSection="contact" />} />

          {/* Secure Authentication Portal */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/quote/:token" element={<QuotationReviewPage />} />

          {/* Protected Client Portal Routes */}
          <Route
            path="/client-portal"
            element={
              <ClientRoute>
                <ClientPortalPage />
              </ClientRoute>
            }
          />
          <Route
            path="/client-portal/:subpage"
            element={
              <ClientRoute>
                <ClientPortalPage />
              </ClientRoute>
            }
          />
          <Route
            path="/client-portal/:subpage/:bookingId"
            element={
              <ClientRoute>
                <ClientPortalPage />
              </ClientRoute>
            }
          />

          {/* Protected Studio Admin ERP Routes */}
          <Route
            path="/studio-admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/studio-admin/:section"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/studio-admin/:section/:id"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />

          {/* Backward Compatibility Redirects */}
          <Route path="/portal" element={<Navigate to="/client-portal" replace />} />
          <Route path="/admin" element={<Navigate to="/studio-admin" replace />} />
          <Route path="/dashboard" element={<Navigate to="/studio-admin" replace />} />

          {/* 404 Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
