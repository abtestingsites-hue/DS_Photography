-- ==============================================================================
-- DS PHOTOGRAPHY STUDIO — QUOTATIONS, BOOKING CONVERSION & INSTALLMENTS (MIGRATION 003)
-- ==============================================================================

-- 1. QUOTATIONS (Customized pricing proposals linked to enquiries)
CREATE TABLE IF NOT EXISTS public.quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_number TEXT UNIQUE NOT NULL,
    enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE CASCADE,
    package_id UUID REFERENCES public.packages(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    event_type TEXT NOT NULL,
    event_date DATE,
    venue TEXT,
    line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC NOT NULL DEFAULT 0,
    discount_amount NUMERIC NOT NULL DEFAULT 0,
    discount_reason TEXT,
    final_amount NUMERIC NOT NULL DEFAULT 0,
    valid_until DATE,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Sent', 'Revision Requested', 'Accepted', 'Expired')),
    client_feedback TEXT,
    share_token TEXT UNIQUE NOT NULL,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. LINK BOOKINGS -> QUOTATIONS & PAYMENTS -> INSTALLMENTS
ALTER TABLE public.bookings
    ADD COLUMN IF NOT EXISTS quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL;

ALTER TABLE public.payments
    ADD COLUMN IF NOT EXISTS installment_id UUID REFERENCES public.payment_installments(id) ON DELETE SET NULL;

-- 3. RLS POLICIES FOR QUOTATIONS & PAYMENT INSTALLMENTS
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_installments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin staff manage quotations" ON public.quotations;
CREATE POLICY "Admin staff manage quotations" ON public.quotations
FOR ALL USING (public.fn_is_admin_or_staff());

DROP POLICY IF EXISTS "Public view quotation by share token" ON public.quotations;
CREATE POLICY "Public view quotation by share token" ON public.quotations
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public respond to quotation" ON public.quotations;
CREATE POLICY "Public respond to quotation" ON public.quotations
FOR UPDATE USING (true)
WITH CHECK (status IN ('Accepted', 'Revision Requested', 'Sent'));

DROP POLICY IF EXISTS "Clients view own installments" ON public.payment_installments;
CREATE POLICY "Clients view own installments" ON public.payment_installments
FOR SELECT USING (
    booking_id IN (SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id())
    OR public.fn_is_admin_or_staff()
);

DROP POLICY IF EXISTS "Admin staff manage installments" ON public.payment_installments;
CREATE POLICY "Admin staff manage installments" ON public.payment_installments
FOR ALL USING (public.fn_is_admin_or_staff());

-- 4. SYNC INSTALLMENT STATUS WHEN LINKED PAYMENT IS RECORDED
CREATE OR REPLACE FUNCTION public.fn_sync_installment_on_payment()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.installment_id IS NOT NULL AND NEW.payment_status = 'Paid' THEN
        UPDATE public.payment_installments
        SET status = 'Paid',
            paid_at = NOW()
        WHERE id = NEW.installment_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_installment_payment_sync ON public.payments;
CREATE TRIGGER trg_installment_payment_sync
AFTER INSERT OR UPDATE ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.fn_sync_installment_on_payment();

-- 5. MAKE STAGE 6 (ADVANCE PAYMENT) DYNAMIC BASED ON INITIAL PAID AMOUNT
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
        (NEW.id, 6, 'Advance Payment Received', CASE WHEN COALESCE(NEW.paid_amount, 0) > 0 THEN 'completed' ELSE 'upcoming' END, CASE WHEN COALESCE(NEW.paid_amount, 0) > 0 THEN 'Completed' ELSE 'Scheduled' END, 'Initial booking deposit received with official numbered receipt.'),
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
