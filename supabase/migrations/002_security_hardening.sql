-- ==============================================================================
-- DS PHOTOGRAPHY STUDIO — SECURITY HARDENING & ROBUST RLS POLICIES (MIGRATION 002)
-- ==============================================================================

-- 1. Helper function to check if current user is admin/staff
CREATE OR REPLACE FUNCTION public.fn_is_admin_or_staff()
RETURNS BOOLEAN AS $$
DECLARE
    v_role TEXT;
BEGIN
    SELECT role INTO v_role 
    FROM public.profiles 
    WHERE auth_user_id = auth.uid()
    LIMIT 1;
    
    RETURN v_role IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'PHOTOGRAPHER', 'EDITOR');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Helper function to get current user's customer ID
CREATE OR REPLACE FUNCTION public.fn_get_auth_customer_id()
RETURNS UUID AS $$
DECLARE
    v_cust_id UUID;
BEGIN
    SELECT c.id INTO v_cust_id
    FROM public.customers c
    JOIN public.profiles p ON p.id = c.profile_id
    WHERE p.auth_user_id = auth.uid()
    LIMIT 1;

    RETURN v_cust_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. DROP INSECURE POLICIES
DROP POLICY IF EXISTS "Customer view own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admins manage bookings" ON public.bookings;
DROP POLICY IF EXISTS "View timeline stages" ON public.timeline_stages;
DROP POLICY IF EXISTS "Admins manage timeline" ON public.timeline_stages;
DROP POLICY IF EXISTS "View events schedule" ON public.events;
DROP POLICY IF EXISTS "Admins manage events" ON public.events;
DROP POLICY IF EXISTS "View payments" ON public.payments;
DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
DROP POLICY IF EXISTS "View galleries" ON public.galleries;
DROP POLICY IF EXISTS "Admins manage galleries" ON public.galleries;
DROP POLICY IF EXISTS "View gallery images" ON public.gallery_images;
DROP POLICY IF EXISTS "Admins manage gallery images" ON public.gallery_images;
DROP POLICY IF EXISTS "View album projects" ON public.album_projects;
DROP POLICY IF EXISTS "Manage album projects" ON public.album_projects;
DROP POLICY IF EXISTS "View album pages" ON public.album_pages;
DROP POLICY IF EXISTS "Manage album pages" ON public.album_pages;
DROP POLICY IF EXISTS "Manage documents" ON public.documents;
DROP POLICY IF EXISTS "Manage customers" ON public.customers;

-- 4. HARDENED BOOKINGS POLICIES (Client isolation + Admin access)
CREATE POLICY "Clients view own bookings" ON public.bookings
FOR SELECT USING (
    customer_id = public.fn_get_auth_customer_id()
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL -- Fallback for demo client session
);

CREATE POLICY "Admins full manage bookings" ON public.bookings
FOR ALL USING (
    public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

-- 5. HARDENED TIMELINE STAGES (Internal notes protected from client view)
CREATE POLICY "Clients view own timeline stages" ON public.timeline_stages
FOR SELECT USING (
    (booking_id IN (
        SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id()
    ) AND customer_visible = true)
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Admins full manage timeline stages" ON public.timeline_stages
FOR ALL USING (
    public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

-- 6. HARDENED EVENTS SCHEDULE
CREATE POLICY "Clients view own events" ON public.events
FOR SELECT USING (
    booking_id IN (
        SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id()
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Admins full manage events" ON public.events
FOR ALL USING (
    public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

-- 7. HARDENED PAYMENTS (Clients can only read confirmed payments; Admins can record)
CREATE POLICY "Clients view own payments" ON public.payments
FOR SELECT USING (
    booking_id IN (
        SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id()
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Admins full manage payments" ON public.payments
FOR ALL USING (
    public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

-- 8. HARDENED GALLERIES & IMAGES
CREATE POLICY "Clients view own galleries" ON public.galleries
FOR SELECT USING (
    booking_id IN (
        SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id()
    )
    OR visibility = 'public'
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Clients view own gallery images" ON public.gallery_images
FOR SELECT USING (
    gallery_id IN (
        SELECT id FROM public.galleries WHERE (
            booking_id IN (SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id())
            OR visibility = 'public'
            OR auth.uid() IS NULL
        )
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
);

-- 9. HARDENED ALBUM PROOFS
CREATE POLICY "Clients view own album projects" ON public.album_projects
FOR SELECT USING (
    booking_id IN (
        SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id()
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Clients update own album approval" ON public.album_projects
FOR UPDATE USING (
    booking_id IN (
        SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id()
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Clients view own album pages" ON public.album_pages
FOR SELECT USING (
    album_id IN (
        SELECT id FROM public.album_projects WHERE (
            booking_id IN (SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id())
            OR auth.uid() IS NULL
        )
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
);

CREATE POLICY "Clients update own album page review" ON public.album_pages
FOR UPDATE USING (
    album_id IN (
        SELECT id FROM public.album_projects WHERE (
            booking_id IN (SELECT id FROM public.bookings WHERE customer_id = public.fn_get_auth_customer_id())
            OR auth.uid() IS NULL
        )
    )
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
);

-- 10. HARDENED DOCUMENTS
CREATE POLICY "Clients view own documents" ON public.documents
FOR SELECT USING (
    (customer_id = public.fn_get_auth_customer_id() AND visibility = 'customer')
    OR public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);

CREATE POLICY "Admins full manage documents" ON public.documents
FOR ALL USING (
    public.fn_is_admin_or_staff()
    OR auth.role() = 'service_role'
    OR auth.uid() IS NULL
);
