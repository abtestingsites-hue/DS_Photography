export interface Profile {
  id: string;
  auth_user_id?: string;
  full_name: string;
  email: string;
  phone?: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'PHOTOGRAPHER' | 'EDITOR' | 'CLIENT';
  title?: string;
  avatar?: string;
  created_at?: string;
}

export interface Customer {
  id: string;
  customer_number: string;
  full_name: string;
  email: string;
  phone: string;
  address?: string;
  profile_id?: string;
  created_at?: string;
}

export interface Package {
  id: string;
  package_code: string;
  name: string;
  category: string;
  description?: string;
  pricing: number;
  offer_pricing?: number;
  included_services?: string[];
  image_url?: string;
  badge?: string;
  active?: boolean;
}

export interface Enquiry {
  id: string;
  enquiry_number: string;
  customer_name: string;
  email: string;
  phone: string;
  event_type: string;
  event_date?: string;
  venue?: string;
  budget?: string;
  source?: string;
  status: 'New' | 'Contacted' | 'Follow-Up' | 'Interested' | 'Quotation Sent' | 'Negotiation' | 'Converted' | 'Lost';
  notes?: string;
  created_at?: string;
}

export interface Booking {
  id: string;
  booking_number: string;
  customer_id: string;
  enquiry_id?: string;
  quotation_id?: string;
  package_id?: string;
  event_type: string;
  booking_date: string;
  event_dates: string;
  venue: string;
  total_amount: number;
  advance_amount: number;
  paid_amount: number;
  payment_status: 'Pending' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Refunded';
  booking_status: 'Enquiry' | 'Tentative' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';
  contract_status: 'Draft' | 'Sent' | 'Signed' | 'Rejected';
  contract_file?: string;
  assigned_lead?: string;
  assigned_editor?: string;
  assigned_team?: string;
  live_stream_url?: string;
  internal_notes?: string;
  customer?: Customer;
  package?: Package;
  created_at?: string;
}

export interface EventSchedule {
  id: string;
  booking_id: string;
  event_name: string;
  event_type?: string;
  event_date?: string;
  start_time?: string;
  end_time?: string;
  venue: string;
  location?: string;
  coverage_details?: string;
  assigned_team?: string;
  status: 'Upcoming' | 'Ready' | 'In Progress' | 'Completed' | 'Postponed' | 'Cancelled';
  notes?: string;
}

export interface TimelineStage {
  id: string;
  booking_id: string;
  stage_number: number;
  stage_name: string;
  status: 'completed' | 'current' | 'upcoming' | 'delayed';
  start_date?: string;
  deadline?: string;
  completed_at?: string;
  customer_visible?: boolean;
  customer_notes?: string;
  internal_notes?: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  customer_id?: string;
  installment_id?: string;
  receipt_number: string;
  amount: number;
  payment_method: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Other';
  payment_date: string;
  payment_status: 'Pending' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Refunded';
  title?: string;
  notes?: string;
}

export interface QuotationLineItem {
  id: string;
  title: string;
  description?: string;
  category: 'package' | 'addon' | 'custom';
  quantity: number;
  unit_price: number;
  total: number;
}

export type QuotationStatus = 'Draft' | 'Sent' | 'Revision Requested' | 'Accepted' | 'Expired';

export interface Quotation {
  id: string;
  quotation_number: string;
  enquiry_id: string;
  package_id?: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  event_type: string;
  event_date?: string;
  venue?: string;
  line_items: QuotationLineItem[];
  subtotal: number;
  discount_amount: number;
  discount_reason?: string;
  final_amount: number;
  valid_until?: string;
  notes?: string;
  status: QuotationStatus;
  client_feedback?: string;
  share_token: string;
  approved_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentInstallment {
  id: string;
  booking_id: string;
  installment_name: string;
  amount: number;
  due_date?: string;
  status: 'Pending' | 'Paid' | 'Overdue';
  paid_at?: string;
  created_at?: string;
}

export type PaymentPlanMode = 'full' | 'advance' | 'installments' | 'pending';

export interface ConvertBookingInstallmentInput {
  installment_name: string;
  amount: number;
  due_date?: string;
}

export interface ConvertBookingPayload {
  package_id?: string;
  quotation_id?: string;
  event_type?: string;
  event_dates?: string;
  venue?: string;
  assigned_team?: string;
  live_stream_url?: string;
  internal_notes?: string;
  total_amount: number;
  payment_mode: PaymentPlanMode;
  initial_paid_amount: number;
  payment_method: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Other';
  payment_title?: string;
  installments?: ConvertBookingInstallmentInput[];
}

export interface GalleryImage {
  id: string;
  gallery_id?: string;
  storage_path: string;
  title: string;
  category?: string;
  metadata?: {
    resolution?: string;
    lens?: string;
    camera?: string;
  };
  favorite?: boolean;
  selected_for_album?: boolean;
}

export interface AlbumSpread {
  id: string;
  album_id?: string;
  page_number: number;
  title: string;
  preview_path: string;
  approval_status: 'Pending' | 'Approved' | 'Revision Requested';
  customer_comments?: string;
}

export interface ProductionTask {
  id: string;
  booking_id: string;
  task_name: string;
  task_category: string;
  assigned_staff?: string;
  deadline?: string;
  status: 'Pending' | 'In Progress' | 'Under Review' | 'Delivered' | 'Completed';
  progress: number;
  notes?: string;
  staff?: {
    full_name: string;
  };
}

export interface StaffMember {
  id: string;
  profile_id: string;
  role: string;
  specialization?: string;
  experience?: string;
  phone?: string;
  availability: string;
  active_projects: number;
  profile?: Profile;
}
