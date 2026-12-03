import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from '../pages/public/HomePage';
import { GalleryPage } from '../pages/public/GalleryPage';
import { BlogsPage } from '../pages/public/BlogsPage';
import { FaqsPage } from '../pages/public/FaqsPage';
import { dsApi } from '../services/api';

describe('HomePage navigation, navbar orientation, and booking enquiry flow', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  });

  const renderHome = (initialPath = '/') => {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<HomePage defaultSection="about" />} />
          <Route path="/services" element={<HomePage defaultSection="services" />} />
          <Route path="/photography" element={<HomePage defaultSection="services" />} />
          <Route path="/special-offers" element={<HomePage defaultSection="specials" />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/testimonials" element={<HomePage defaultSection="testimonials" />} />
          <Route path="/contact" element={<HomePage defaultSection="contact" />} />
        </Routes>
      </MemoryRouter>
    );
  };

  it('renders top navbar without Gallery, Blogs, FAQs, or Chat, and places Gallery, Blogs, and FAQs in footer', () => {
    renderHome('/');

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    const navLinks = Array.from(nav.querySelectorAll('a'));
    expect(navLinks).toHaveLength(6);
    expect(nav.className).toContain('shrink-0');
    expect(nav.className).not.toContain('min-w-0');

    navLinks.forEach((link) => {
      expect(link.className).toContain('whitespace-nowrap');
    });

    const navLabels = navLinks.map((link) => link.textContent?.trim());
    expect(navLabels).not.toContain('Gallery');
    expect(navLabels).not.toContain('Blogs');
    expect(navLabels).not.toContain('FAQs');

    const brandTitle = screen.getByText('DS Photography');
    expect(brandTitle.className).toContain('whitespace-nowrap');

    expect(screen.queryByRole('link', { name: /chat: 99426 19744/i })).toBeNull();

    const footerNav = screen.getByRole('navigation', { name: /footer navigation/i });
    const galleryLink = Array.from(footerNav.querySelectorAll('a')).find((a) => a.textContent?.trim() === 'Gallery');
    const blogsLink = Array.from(footerNav.querySelectorAll('a')).find((a) => a.textContent?.trim() === 'Blogs');
    const faqsLink = Array.from(footerNav.querySelectorAll('a')).find((a) => a.textContent?.trim() === 'FAQs');

    expect(galleryLink?.getAttribute('href')).toBe('/gallery');
    expect(blogsLink?.getAttribute('href')).toBe('/blogs');
    expect(faqsLink?.getAttribute('href')).toBe('/faqs');
  });

  it('renders dedicated Gallery, Blogs, and FAQs pages', () => {
    renderHome('/blogs');
    expect(screen.getByText(/DS Studio Journal/i)).toBeTruthy();

    cleanup();
    renderHome('/faqs');
    expect(screen.getByText(/Frequently Asked/i)).toBeTruthy();

    cleanup();
    renderHome('/gallery');
    expect(screen.getByText(/Golden Hour Bouquet/i)).toBeTruthy();
  });

  it('scrolls to #services when clicking Services in the navbar and when visiting /services or /photography', async () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    renderHome('/');
    const servicesSection = document.getElementById('services');
    expect(servicesSection).not.toBeNull();

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    const servicesLink = Array.from(nav.querySelectorAll('a')).find(
      (a) => a.textContent?.trim() === 'Services'
    );
    expect(servicesLink).toBeDefined();
    expect(servicesLink?.getAttribute('href')).toBe('/services');

    fireEvent.click(servicesLink!);

    await waitFor(() => {
      expect(scrollSpy).toHaveBeenCalled();
    });

    // Direct navigation to /photography also resolves to #services
    cleanup();
    const photoSpy = vi.fn();
    Element.prototype.scrollIntoView = photoSpy;
    renderHome('/photography');
    await waitFor(() => {
      expect(photoSpy).toHaveBeenCalled();
    });
  });

  it('renders curated services packages and submits a booking enquiry cleanly with valid default service', async () => {
    renderHome('/');

    // Seeded fallback services should load even when remote Supabase is unreachable
    await waitFor(
      () => {
        expect(screen.getByText('Imperial Heritage 4K Suite')).toBeTruthy();
      },
      { timeout: 3500 }
    );

    const serviceSelect = screen.getByLabelText(/service required/i) as HTMLSelectElement;
    expect(serviceSelect.value).toBe('Wedding & Reception Package (Free Instant Sharing)');

    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: 'Karthik & Divya' }
    });
    fireEvent.change(screen.getByLabelText(/mobile \/ whatsapp number/i), {
      target: { value: '9876543210' }
    });
    fireEvent.change(screen.getByLabelText(/event date/i), {
      target: { value: '2026-12-25' }
    });
    fireEvent.change(screen.getByLabelText(/location \/ mandapam/i), {
      target: { value: 'Kattur, Trichy' }
    });
    fireEvent.change(screen.getByLabelText(/additional requirements/i), {
      target: { value: 'Need 4K YouTube Live Stream' }
    });

    fireEvent.click(screen.getByRole('button', { name: /request booking availability/i }));

    await waitFor(
      () => {
        expect(screen.getByRole('status').textContent).toMatch(/Booking Inquiry Received/i);
      },
      { timeout: 3500 }
    );

    const saved = await dsApi.getEnquiries();
    expect(saved.some((e) => e.customer_name === 'Karthik & Divya')).toBe(true);
    const matched = saved.find((e) => e.customer_name === 'Karthik & Divya');
    expect(matched?.event_type).toBe('Wedding & Reception Package (Free Instant Sharing)');
    expect(matched?.venue).toBe('Kattur, Trichy');
  });
});
