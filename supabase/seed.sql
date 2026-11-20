-- ==============================================================================
-- DS PHOTOGRAPHY STUDIO — SEED DATA MIGRATION
-- ==============================================================================

-- 1. PROFILES
INSERT INTO public.profiles (id, full_name, email, phone, role, title, avatar)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Ganesh Sharma', 'admin@dsphotography.com', '99426 19744', 'SUPER_ADMIN', 'Founder & Creative Director', './public/images/about/founder.jpg'),
    ('a0000000-0000-0000-0000-000000000002', 'Radhika & Vikram Singhania', 'client@singhania.com', '+91 98765 43210', 'CLIENT', 'Patron', './public/images/gallery/g6.jpg'),
    ('a0000000-0000-0000-0000-000000000003', 'Arjun K.', 'photographer@dsphotography.com', '99426 19745', 'PHOTOGRAPHER', 'Principal Lead Photographer', './public/images/services/portrait.jpg'),
    ('a0000000-0000-0000-0000-000000000004', 'Priya Sundaram', 'editor@dsphotography.com', '99426 19746', 'EDITOR', 'Senior Colorist & Album Designer', './public/images/about/founder.jpg'),
    ('a0000000-0000-0000-0000-000000000005', 'Karthik Raja', 'karthik@dsphotography.com', '99426 19747', 'PHOTOGRAPHER', 'Senior Cinematographer & Drone Pilot', './public/images/services/cinematography.jpg'),
    ('a0000000-0000-0000-0000-000000000006', 'Vignesh Murugan', 'vignesh@dsphotography.com', '99426 19748', 'MANAGER', 'Live Streaming & Broadcast Engineer', './public/images/services/livestream.jpg')
ON CONFLICT (id) DO NOTHING;

-- 2. STAFF DIRECTORY
INSERT INTO public.staff (id, profile_id, role, specialization, experience, phone, availability, active_projects)
VALUES
    ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'Principal Lead Photographer', 'Traditional & Candid Portraits', '12 Years', '99426 19745', 'Booked Dec 19-21', 4),
    ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000005', 'Senior Cinematographer & Drone Pilot', 'Cinema 4K & Aerial Gimbal', '9 Years', '99426 19747', 'Available', 3),
    ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'Lead Colorist & Album Designer', 'Leica Skin Tones & Bookbinding', '8 Years', '99426 19746', 'Studio Post-Production', 6),
    ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000006', 'Live Streaming Engineer', 'Buffer-Free 4K Multi-Camera', '6 Years', '99426 19748', 'Available', 2)
ON CONFLICT (id) DO NOTHING;

-- 3. PACKAGES (Core Services & Festive Offers)
INSERT INTO public.packages (id, package_code, name, category, description, pricing, offer_pricing, included_services, image_url, badge)
VALUES
    ('c0000000-0000-0000-0000-000000000001', 'PKG-ROYAL', 'Imperial Heritage 4K Suite', 'Weddings', 'Comprehensive multi-day wedding coverage documenting intricate rituals, candid emotional tears, family heritage, and celebratory dances with multi-camera mastery.', 450000, 380000, '["Full Crew 4K Cinematography", "Instant Photo Sharing Free", "YouTube 4K Live Broadcast", "Hand-Bound Italian Leather Album", "Master Drone Cinematography"]'::jsonb, './public/images/services/wedding.jpg', 'Signature'),
    ('c0000000-0000-0000-0000-000000000002', 'PKG-MATERNITY', 'Divine Motherhood Special', 'Maternity', 'Celebrate the divine transition into motherhood. Studio & comfortable home sessions, professional makeup included, and custom digital gown transformation editing.', 70000, 35000, '["50% Special Discount", "Professional Makeup Artist Included", "Home and Studio Sessions", "High-End Digital Gown Retouching", "Archival Mini Photobook"]'::jsonb, './public/images/services/maternity.jpg', '50% OFF'),
    ('c0000000-0000-0000-0000-000000000003', 'PKG-INSTANT', 'Instant Guest Photo Sharing Kiosk', 'Tech', 'Photo eduthacha... Phone-ku vandhacha! Guests receive high-res photos on mobile phones instantaneously via QR scan or AI face recognition.', 45000, 0, '["Real-Time Delivery", "AI Facial Recognition", "Instant Social Media Sharing", "Complimentary with Wedding Packages"]'::jsonb, './public/images/services/photosharing.jpg', 'Exclusive Tech'),
    ('c0000000-0000-0000-0000-000000000004', 'PKG-LIVESTREAM', 'YouTube 4K Multi-Camera Broadcast', 'Live Stream', 'Buffer-free, high-definition multi-camera live streaming for Weddings, Receptions, Birthdays, and Corporate Conferences so loved ones worldwide never miss a moment.', 50000, 42000, '["Buffer-Free 1080p / 4K Broadcast", "Multi-Camera Audio Switching", "Global Family Reach", "Private Cloud Recording Link"]'::jsonb, './public/images/services/livestream.jpg', '4K Broadcast'),
    ('c0000000-0000-0000-0000-000000000005', 'PKG-NEWBORN', 'Newborn & Little Smiles', 'Kids', 'Gentle, temperature-controlled studio shoots with sanitized designer props, mythological themes, and candid smiles.', 40000, 32000, '["Sanitized Designer Props", "Mythological Themes", "Safe & Warm Studio Setup", "Keepsake Accordion Album"]'::jsonb, './public/images/services/newborn.jpg', 'Newborn'),
    ('c0000000-0000-0000-0000-000000000006', 'PKG-PREWED', 'Pre-Wedding & Love Stories', 'Pre-Wedding', 'Stylized couple sessions set in bespoke architectural monuments, misty coastlines, or ancestral estates with styling direction.', 85000, 75000, '["Full Day Destination Shoot", "Styling & Moodboard Direction", "Cinematic Music Teaser (4K)", "Drone Establishing Shots"]'::jsonb, './public/images/services/prewedding.jpg', 'Editorial'),
    ('c0000000-0000-0000-0000-000000000007', 'PKG-FILMS', 'Cinematic Wedding Films', 'Motion Film', 'Cinema-grade Hollywood cameras, aerial drone artistry, studio sound recording, and bespoke musical scores.', 120000, 95000, '["Teaser + Feature Film", "4K HDR Master Color Science", "High Fidelity Audio Mastering", "Digital Vault Access"]'::jsonb, './public/images/services/cinematography.jpg', 'Motion Film'),
    ('c0000000-0000-0000-0000-000000000008', 'PKG-RITUALS', 'Sacred Rituals & Temple Weddings', 'Traditional', 'Deep expertise in South Indian wedding rituals documented with religious sanctity and respect.', 160000, 140000, '["Traditional Muhurtham Coverage", "Silent Shutter Prime Lenses", "Family Heritage Portraits", "Deluxe Velvet Heirloom Album"]'::jsonb, './public/images/services/editorial.jpg', 'Tradition')
ON CONFLICT (id) DO NOTHING;

-- 4. CUSTOMERS
INSERT INTO public.customers (id, customer_number, full_name, email, phone, address, profile_id)
VALUES
    ('d0000000-0000-0000-0000-000000000001', 'CUST-2026-089', 'Radhika & Vikram Singhania', 'client@singhania.com', '+91 98765 43210', 'Srirangam Riverfront & Trichy Heritage Boulevard', 'a0000000-0000-0000-0000-000000000002'),
    ('d0000000-0000-0000-0000-000000000002', 'CUST-2026-077', 'Suresh & Swathi Kumar', 'suresh.k@gmail.com', '97890 12345', 'Kattur Main Road, Trichy', NULL),
    ('d0000000-0000-0000-0000-000000000003', 'CUST-2026-065', 'Priya & Ramesh', 'priya.ramesh@gmail.com', '98410 98765', 'Thillai Nagar, Trichy', NULL)
ON CONFLICT (id) DO NOTHING;

-- 5. ENQUIRIES
INSERT INTO public.enquiries (id, enquiry_number, customer_name, email, phone, event_type, event_date, venue, budget, source, status, notes)
VALUES
    ('e0000000-0000-0000-0000-000000000001', 'ENQ-104', 'Kavitha & Arvind Raj', 'kavitha.raj@gmail.com', '98401 23456', 'Grand Royal Wedding', '2026-12-14', 'Srirangam Heritage Mahal, Trichy', '₹2,80,000', 'Instagram (@ds_photography_trichy)', 'New', 'Interested in complete 3-day coverage with instant photo sharing and drone film.'),
    ('e0000000-0000-0000-0000-000000000002', 'ENQ-103', 'Dr. Vignesh & Meenakshi', 'vignesh.doc@apollo.org', '94431 87654', 'Maternity Photoshoot (50% Offer)', '2026-11-28', 'DS Studio & Home Session, Kattur', '₹35,000', 'Festive Offer Poster', 'Quotation Sent', 'Requested digital maternity gown styling and makeup artist.'),
    ('e0000000-0000-0000-0000-000000000003', 'ENQ-102', 'Naveen & Shalini', 'naveen.biz@yahoo.com', '99620 54321', 'Engagement & Baby Shower (15% Offer)', '2026-12-05', 'Hotel Sangam, Trichy', '₹65,000', 'Friend Recommendation', 'Contacted', 'Wants YouTube Live stream for relatives living in Toronto and London.'),
    ('e0000000-0000-0000-0000-000000000004', 'ENQ-101', 'Radhika & Vikram Singhania', 'client@singhania.com', '+91 98765 43210', 'Royal Wedding & Reception', '2026-12-20', 'The Leela Palace / Srirangam Riverfront', '₹4,50,000', 'Vogue & Direct Referral', 'Converted', 'Converted to Booking BK-2026-089.')
ON CONFLICT (id) DO NOTHING;

-- 6. BOOKINGS
-- Trigger will auto-create the 17 timeline stages!
INSERT INTO public.bookings (id, booking_number, customer_id, enquiry_id, package_id, event_type, booking_date, event_dates, venue, total_amount, advance_amount, paid_amount, payment_status, booking_status, contract_status, contract_file, assigned_lead, assigned_editor, assigned_team, live_stream_url, internal_notes)
VALUES
    ('f0000000-0000-0000-0000-000000000001', 'BK-2026-089', 'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000001', 'Royal 3-Day Wedding & Reception', '2026-10-05', 'Dec 19 - Dec 21, 2026', 'Srirangam Riverfront & Morangam Palace, Trichy', 450000, 150000, 250000, 'Partially Paid', 'In Progress', 'Signed', 'DS_Contract_Radhika_Vikram.pdf', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'Arjun K. (Lead) + 7 Crew Members', 'https://youtube.com/live/ds-radhika-vikram-2026', 'VIP family. Priority grading for Sangeet teaser within 24h.'),
    ('f0000000-0000-0000-0000-000000000002', 'BK-2026-077', 'd0000000-0000-0000-0000-000000000002', NULL, 'c0000000-0000-0000-0000-000000000008', 'Traditional Tamil Wedding', '2026-09-12', 'Nov 24 - Nov 25, 2026', 'Vasantha Mandapam, Kattur, Trichy', 185000, 50000, 185000, 'Paid', 'In Progress', 'Signed', 'DS_Contract_Suresh_Swathi.pdf', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'Arjun K. & Team', NULL, 'Includes complimentary instant photo sharing.'),
    ('f0000000-0000-0000-0000-000000000003', 'BK-2026-065', 'd0000000-0000-0000-0000-000000000003', NULL, 'c0000000-0000-0000-0000-000000000002', 'Maternity & Newborn Suite', '2026-08-20', 'Sep 15, 2026', 'DS Studio Atelier, Kattur', 35000, 35000, 35000, 'Paid', 'Completed', 'Signed', 'DS_Contract_Priya_Ramesh.pdf', 'a0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000004', 'Karthik Raja & Priya Sundaram', NULL, 'Album delivered. Client submitted glowing 5-star review.')
ON CONFLICT (id) DO NOTHING;

-- 7. EVENTS SCHEDULE (under BK-2026-089)
INSERT INTO public.events (booking_id, event_name, event_type, event_date, start_time, end_time, venue, location, coverage_details, assigned_team, status, notes)
VALUES
    ('f0000000-0000-0000-0000-000000000001', 'Mehendi & Sangeet Soirée', 'Sangeet', '2026-12-19', '05:00 PM', '11:30 PM', 'Srirangam Riverfront Courtyard', 'Trichy', '3 Candid Photographers + 2 Cinematographers + Instant Photo Sharing', 'Arjun K. (Lead), Karthik R., Vignesh M.', 'Ready', 'Floral decor backdrop lighting needs 3500K warm fills.'),
    ('f0000000-0000-0000-0000-000000000001', 'Traditional Muhurtham Ceremony', 'Muhurtham', '2026-12-20', '06:30 AM', '11:30 AM', 'Morangam Palace Royal Mandapam', 'Trichy', '4 Photographers + 3 Cinematographers + 4K YouTube Live Stream', 'Arjun K., Ganesh Sharma (Director), Divya N., Priya S.', 'Ready', 'Sacred fire rituals require silent shutter prime optics.'),
    ('f0000000-0000-0000-0000-000000000001', 'Grand Gala Reception', 'Reception', '2026-12-21', '06:30 PM', 'Midnight', 'Grand Chola Ballroom', 'Trichy', 'Full Studio Crew + Aerial Drone + Guest Photo Kiosk', 'Full DS Production Squad (8 members)', 'Ready', 'Stage entrance pyro fireworks scheduled for 07:15 PM sharp.')
ON CONFLICT (id) DO NOTHING;

-- 8. PAYMENTS
INSERT INTO public.payments (booking_id, customer_id, receipt_number, amount, payment_method, payment_date, payment_status, title, notes, recorded_by)
VALUES
    ('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'DS-REC-2026-042', 150000, 'Bank Transfer', '2026-10-10', 'Paid', 'Initial Booking Advance (33%)', 'Confirmed by accounts director via NEFT.', 'a0000000-0000-0000-0000-000000000001'),
    ('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'DS-REC-2026-079', 100000, 'UPI', '2026-11-18', 'Paid', 'Pre-Event Installment', 'Received via UPI 99426 19744.', 'a0000000-0000-0000-0000-000000000001'),
    ('f0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000002', 'DS-REC-2026-031', 185000, 'Bank Transfer', '2026-09-15', 'Paid', 'Complete Package Settlement', 'Paid in full.', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- 9. GALLERIES & IMAGES
INSERT INTO public.galleries (id, booking_id, gallery_name, gallery_type, category, visibility, published)
VALUES
    ('90000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'Radhika & Vikram Private Vault', 'client_preview', 'Pre-Wedding & Ceremony Prep', 'private', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.gallery_images (gallery_id, storage_path, title, category, metadata, sort_order)
VALUES
    ('90000000-0000-0000-0000-000000000001', './public/images/services/prewedding.jpg', 'Pre-Wedding Sunset Reverie', 'Pre-Wedding', '{"resolution": "45.7 MP RAW", "lens": "85mm f/1.4 Art"}'::jsonb, 1),
    ('90000000-0000-0000-0000-000000000001', './public/images/gallery/g6.jpg', 'Bridal Kanchipuram Silk Elegance', 'Bridal Portraits', '{"resolution": "45.7 MP RAW", "lens": "50mm f/1.2 L"}'::jsonb, 2),
    ('90000000-0000-0000-0000-000000000001', './public/images/gallery/g1.jpg', 'Royal Mandapam Lighting Scout', 'Ceremony Prep', '{"resolution": "45.7 MP RAW", "lens": "24-70mm f/2.8 GM"}'::jsonb, 3),
    ('90000000-0000-0000-0000-000000000001', './public/images/gallery/g8.jpg', 'Intricate Temple Jewelry & Henna', 'Details', '{"resolution": "45.7 MP RAW", "lens": "105mm f/2.8 Macro"}'::jsonb, 4),
    ('90000000-0000-0000-0000-000000000001', './public/images/gallery/g7.jpg', 'Sunset Walk by the Riverfront', 'Pre-Wedding', '{"resolution": "45.7 MP RAW", "lens": "35mm f/1.4"}'::jsonb, 5),
    ('90000000-0000-0000-0000-000000000001', './public/images/gallery/g10.jpg', 'Emotional Blessing from Grandfather', 'Family Moments', '{"resolution": "45.7 MP RAW", "lens": "70-200mm f/2.8"}'::jsonb, 6)
ON CONFLICT (id) DO NOTHING;

-- 10. ALBUM PROJECTS & PAGES
INSERT INTO public.album_projects (id, booking_id, album_name, status, design_version, customer_approval, revision_notes)
VALUES
    ('80000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'Radhika & Vikram Italian Leather Heritage Volume I', 'In Review', 1, false, 'Spread 02 has revision request for grandmother close-up.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.album_pages (album_id, page_number, title, preview_path, approval_status, customer_comments)
VALUES
    ('80000000-0000-0000-0000-000000000001', 1, 'Spread 01: The Sacred Inception', './public/images/gallery/g1.jpg', 'Approved', 'Love the monochrome tone on the left page. Perfect layout!'),
    ('80000000-0000-0000-0000-000000000001', 2, 'Spread 02: Adornment & Heritage Weaves', './public/images/gallery/g8.jpg', 'Revision Requested', 'Could we swap the secondary photo with the close-up of my grandmother placing the necklace?'),
    ('80000000-0000-0000-0000-000000000001', 3, 'Spread 03: The Vow by the River', './public/images/services/prewedding.jpg', 'Pending', NULL)
ON CONFLICT (id) DO NOTHING;

-- 11. PRODUCTION TASKS
INSERT INTO public.production_tasks (booking_id, task_name, task_category, assigned_staff, deadline, status, progress, notes)
VALUES
    ('f0000000-0000-0000-0000-000000000001', 'Pre-Shoot Location & Sun-Path Prep', 'Preparation', 'a0000000-0000-0000-0000-000000000003', '2026-12-18', 'In Progress', 85, 'All equipment and memory cards formatted & tested.'),
    ('f0000000-0000-0000-0000-000000000002', 'Color Grading & Sangeet Teaser Cut', 'Post-Production', 'a0000000-0000-0000-0000-000000000004', '2026-12-02', 'In Progress', 60, 'Rough cut approved by director.'),
    ('f0000000-0000-0000-0000-000000000003', 'Archival Album Print & Box Handover', 'Delivery', 'a0000000-0000-0000-0000-000000000005', '2026-09-30', 'Completed', 100, 'Hand-delivered in fine velvet slipcase.')
ON CONFLICT (id) DO NOTHING;
