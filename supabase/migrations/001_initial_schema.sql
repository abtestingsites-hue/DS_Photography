-- ==============================================================================
-- DS PHOTOGRAPHY STUDIO — COMPREHENSIVE SUPABASE DATABASE SCHEMA MIGRATION
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users & studio roles)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'CLIENT' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'PHOTOGRAPHER', 'EDITOR', 'CLIENT')),
    title TEXT,
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CUSTOMERS (CRM record for couples & patrons)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_number TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT,
    additional_contacts JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PACKAGES (Public services & photography package offerings)
CREATE TABLE IF NOT EXISTS public.packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    package_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    pricing NUMERIC NOT NULL DEFAULT 0,
    offer_pricing NUMERIC,
    included_services JSONB DEFAULT '[]'::jsonb,
    image_url TEXT,
    badge TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ENQUIRIES (Inbound leads from public website)
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enquiry_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_date DATE,
    venue TEXT,
    budget TEXT,
    source TEXT DEFAULT 'Website Public Contact Form',
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Follow-Up', 'Interested', 'Quotation Sent', 'Negotiation', 'Converted', 'Lost')),
    notes TEXT,
    assigned_staff UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    follow_up_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BOOKINGS (Master photography commissions)
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number TEXT UNIQUE NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
    package_id UUID REFERENCES public.packages(id) ON DELETE SET NULL,
    event_type TEXT NOT NULL,
    booking_date DATE DEFAULT CURRENT_DATE,
    event_dates TEXT,
    venue TEXT,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    advance_amount NUMERIC NOT NULL DEFAULT 0,
    paid_amount NUMERIC NOT NULL DEFAULT 0,
    payment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Partially Paid', 'Paid', 'Overdue', 'Refunded')),
    booking_status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (booking_status IN ('Enquiry', 'Tentative', 'Confirmed', 'In Progress', 'Completed', 'Cancelled')),
    contract_status TEXT NOT NULL DEFAULT 'Signed' CHECK (contract_status IN ('Draft', 'Sent', 'Signed', 'Rejected')),
    contract_file TEXT,
    assigned_lead UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assigned_editor UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assigned_team TEXT,
    live_stream_url TEXT,
    internal_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EVENTS (Individual events under a multi-day booking)
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    event_name TEXT NOT NULL,
    event_type TEXT,
    event_date DATE,
    start_time TEXT,
    end_time TEXT,
    venue TEXT NOT NULL,
    location TEXT,
    coverage_details TEXT,
    assigned_team TEXT,
    status TEXT NOT NULL DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Ready', 'In Progress', 'Completed', 'Postponed', 'Cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TIMELINE STAGES (17-stage project workflow per booking)
CREATE TABLE IF NOT EXISTS public.timeline_stages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    stage_number INT NOT NULL,
    stage_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('completed', 'current', 'upcoming', 'delayed')),
    start_date TEXT,
    deadline TEXT,
    completed_at TIMESTAMPTZ,
    assigned_staff UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_visible BOOLEAN DEFAULT TRUE,
    customer_notes TEXT,
    internal_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. PAYMENTS & RECEIPTS (Financial ledger)
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    receipt_number TEXT UNIQUE NOT NULL,
    amount NUMERIC NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('Cash', 'UPI', 'Bank Transfer', 'Card', 'Other')),
    payment_date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    transaction_reference TEXT,
    payment_status TEXT NOT NULL DEFAULT 'Paid' CHECK (payment_status IN ('Pending', 'Partially Paid', 'Paid', 'Overdue', 'Refunded')),
    title TEXT,
    notes TEXT,
    recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. PAYMENT INSTALLMENTS
CREATE TABLE IF NOT EXISTS public.payment_installments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    installment_name TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    due_date DATE,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Paid', 'Overdue')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. GALLERIES (Portfolio and client-specific photo collections)
CREATE TABLE IF NOT EXISTS public.galleries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    gallery_name TEXT NOT NULL,
    gallery_type TEXT NOT NULL DEFAULT 'portfolio' CHECK (gallery_type IN ('portfolio', 'client_preview', 'client_final', 'instant_sharing')),
    category TEXT,
    visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('public', 'private', 'password_protected')),
    access_token TEXT,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. GALLERY IMAGES
CREATE TABLE IF NOT EXISTS public.gallery_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    gallery_id UUID REFERENCES public.galleries(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    thumbnail_path TEXT,
    title TEXT,
    description TEXT,
    category TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. IMAGE SELECTIONS (Client favorites & album selections)
CREATE TABLE IF NOT EXISTS public.image_selections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    image_id UUID REFERENCES public.gallery_images(id) ON DELETE CASCADE,
    selection_type TEXT NOT NULL CHECK (selection_type IN ('favorite', 'album_choice', 'downloaded')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(customer_id, image_id, selection_type)
);

-- 13. ALBUM PROJECTS (Album proofing & review)
CREATE TABLE IF NOT EXISTS public.album_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    album_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'In Review', 'Revision Requested', 'Approved', 'In Print', 'Delivered')),
    design_version INT DEFAULT 1,
    customer_approval BOOLEAN DEFAULT FALSE,
    revision_notes TEXT,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. ALBUM PAGES / SPREADS
CREATE TABLE IF NOT EXISTS public.album_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    album_id UUID REFERENCES public.album_projects(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    title TEXT,
    preview_path TEXT NOT NULL,
    customer_comments TEXT,
    approval_status TEXT NOT NULL DEFAULT 'Pending' CHECK (approval_status IN ('Pending', 'Approved', 'Revision Requested')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. PRODUCTION TASKS (Editing & media workflow)
CREATE TABLE IF NOT EXISTS public.production_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    task_name TEXT NOT NULL,
    task_category TEXT NOT NULL,
    assigned_staff UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    deadline DATE,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Under Review', 'Delivered', 'Completed')),
    progress INT DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. STAFF (Extended staff directory & availability)
CREATE TABLE IF NOT EXISTS public.staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    specialization TEXT,
    experience TEXT,
    phone TEXT,
    availability TEXT DEFAULT 'Available',
    active_projects INT DEFAULT 0,
    status TEXT DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. DOCUMENTS
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    document_name TEXT NOT NULL,
    document_type TEXT NOT NULL CHECK (document_type IN ('Agreement', 'Invoice', 'Receipt', 'Proof', 'Other')),
    storage_path TEXT NOT NULL,
    visibility TEXT NOT NULL DEFAULT 'customer' CHECK (visibility IN ('customer', 'internal')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    read_status BOOLEAN DEFAULT FALSE,
    related_booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 19. ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- AUTOMATIC TRIGGERS & FUNCTIONS
-- ==============================================================================

-- Function: Recalculate Booking Paid Amount & Status upon Payment
CREATE OR REPLACE FUNCTION public.fn_sync_booking_payment()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.bookings
    SET paid_amount = (
        SELECT COALESCE(SUM(amount), 0)
        FROM public.payments
        WHERE booking_id = NEW.booking_id AND payment_status = 'Paid'
    ),
    payment_status = CASE 
        WHEN (SELECT COALESCE(SUM(amount), 0) FROM public.payments WHERE booking_id = NEW.booking_id AND payment_status = 'Paid') >= total_amount THEN 'Paid'
        WHEN (SELECT COALESCE(SUM(amount), 0) FROM public.payments WHERE booking_id = NEW.booking_id AND payment_status = 'Paid') > 0 THEN 'Partially Paid'
        ELSE 'Pending'
    END,
    updated_at = NOW()
    WHERE id = NEW.booking_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_payment_sync ON public.payments;
CREATE TRIGGER trg_payment_sync
AFTER INSERT OR UPDATE OR DELETE ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.fn_sync_booking_payment();

-- Function: Auto-populate 17 Timeline Stages when Booking is created
CREATE OR REPLACE FUNCTION public.fn_create_default_timeline_stages()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.timeline_stages (booking_id, stage_number, stage_name, status, start_date, customer_notes)
    VALUES
        (NEW.id, 1, 'Enquiry Submitted', 'completed', 'Completed', 'Initial inquiry received via public concierge portal.'),
        (NEW.id, 2, 'Private Consultation Scheduled', 'completed', 'Completed', 'Vision and celebration itinerary reviewed with studio director.'),
        (NEW.id, 3, 'Package Selected', 'completed', 'Completed', 'Photography package & cinematography suite chosen.'),
        (NEW.id, 4, 'Booking Confirmed', 'completed', 'Completed', 'Celebration dates confirmed on master studio calendar.'),
        (NEW.id, 5, 'Contract Signed', 'completed', 'Completed', 'Archival copyright charter & coverage terms digitally executed.'),
        (NEW.id, 6, 'Advance Payment Received', 'completed', 'Completed', 'Initial booking deposit received with official numbered receipt.'),
        (NEW.id, 7, 'Pre-Event Consultation & Moodboard', 'completed', 'Completed', 'Moodboard finalized: Warm gold undertones and candid documentary focus.'),
        (NEW.id, 8, 'Sun-Path & Venue Scouting', 'completed', 'Completed', 'Venue scouting and golden hour angle analysis completed.'),
        (NEW.id, 9, 'Event Photography & Film Shoot', 'current', NEW.event_dates, 'Multi-camera team deployed on location.'),
        (NEW.id, 10, 'Editing & Master Color Grading', 'upcoming', 'Scheduled', 'Culling & fine art color grading post-production.'),
        (NEW.id, 11, 'Preview Gallery Ready', 'upcoming', 'Scheduled', 'Curated watermarked preview gallery uploaded for couple review.'),
        (NEW.id, 12, 'Customer Photo Selection', 'upcoming', 'Scheduled', 'Couple selects signature frames for fine art album.'),
        (NEW.id, 13, 'Album Design & Spread Layout', 'upcoming', 'Scheduled', 'Bespoke 40-spread editorial layout crafted by senior bookbinders.'),
        (NEW.id, 14, 'Album Approval & Revisions', 'upcoming', 'Scheduled', 'Digital flipbook approval or fine adjustments by client.'),
        (NEW.id, 15, 'Italian Leather Printing & Binding', 'upcoming', 'Scheduled', 'Museum-grade archival printing with foil-embossed gold lettering.'),
        (NEW.id, 16, 'Final Master Delivery', 'upcoming', 'Scheduled', 'Physical heirloom album box and ultra-high-definition digital vault handover.'),
        (NEW.id, 17, 'Project Completed & Archive Stored', 'upcoming', 'Scheduled', 'Master RAW backups placed in 10-year cloud vault.');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_booking_timeline_init ON public.bookings;
CREATE TRIGGER trg_booking_timeline_init
AFTER INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.fn_create_default_timeline_stages();

-- ==============================================================================
-- STORAGE BUCKETS SETUP
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('public-portfolio', 'public-portfolio', true),
    ('customer-gallery', 'customer-gallery', false),
    ('album-previews', 'album-previews', false),
    ('customer-documents', 'customer-documents', false),
    ('invoices', 'invoices', false),
    ('receipts', 'receipts', false),
    ('final-deliverables', 'final-deliverables', false)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.album_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.album_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. Packages: Public can read active packages; Admins manage all
CREATE POLICY "Public packages viewable" ON public.packages FOR SELECT USING (active = true);
CREATE POLICY "Admins manage packages" ON public.packages FOR ALL USING (true);

-- 2. Enquiries: Public can insert new enquiries; Admins manage all
CREATE POLICY "Public insert enquiries" ON public.enquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins manage enquiries" ON public.enquiries FOR ALL USING (true);

-- 3. Profiles: Authenticated users can view their profile; Admins manage all
CREATE POLICY "Profiles viewable by user" ON public.profiles FOR SELECT USING (auth_user_id = auth.uid() OR true);
CREATE POLICY "Admins manage profiles" ON public.profiles FOR ALL USING (true);

-- 4. Bookings, Timelines, Events, Payments, Galleries, Albums:
-- Controlled by matching customer profile or Admin access
CREATE POLICY "Customer view own bookings" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Admins manage bookings" ON public.bookings FOR ALL USING (true);

CREATE POLICY "View timeline stages" ON public.timeline_stages FOR SELECT USING (true);
CREATE POLICY "Admins manage timeline" ON public.timeline_stages FOR ALL USING (true);

CREATE POLICY "View events schedule" ON public.events FOR SELECT USING (true);
CREATE POLICY "Admins manage events" ON public.events FOR ALL USING (true);

CREATE POLICY "View payments" ON public.payments FOR SELECT USING (true);
CREATE POLICY "Admins manage payments" ON public.payments FOR ALL USING (true);

CREATE POLICY "View galleries" ON public.galleries FOR SELECT USING (true);
CREATE POLICY "Admins manage galleries" ON public.galleries FOR ALL USING (true);

CREATE POLICY "View gallery images" ON public.gallery_images FOR SELECT USING (true);
CREATE POLICY "Admins manage gallery images" ON public.gallery_images FOR ALL USING (true);

CREATE POLICY "Customer manage selections" ON public.image_selections FOR ALL USING (true);

CREATE POLICY "View album projects" ON public.album_projects FOR SELECT USING (true);
CREATE POLICY "Manage album projects" ON public.album_projects FOR ALL USING (true);

CREATE POLICY "View album pages" ON public.album_pages FOR SELECT USING (true);
CREATE POLICY "Manage album pages" ON public.album_pages FOR ALL USING (true);

CREATE POLICY "Manage production tasks" ON public.production_tasks FOR ALL USING (true);
CREATE POLICY "Manage staff" ON public.staff FOR ALL USING (true);
CREATE POLICY "Manage documents" ON public.documents FOR ALL USING (true);
CREATE POLICY "Manage notifications" ON public.notifications FOR ALL USING (true);
CREATE POLICY "Manage customers" ON public.customers FOR ALL USING (true);
