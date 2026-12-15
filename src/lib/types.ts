export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Awaiting Documents'
  | 'Processing'
  | 'Approved'
  | 'Completed'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Pending' | 'Paid' | 'Refunded';

export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  price_display: string;
  category: string;
  icon: string;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface Application {
  id: string;
  reference_number: string;
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  business_name_first: string;
  business_name_alt: string;
  business_type: string;
  business_address: string;
  state_of_residence: string;
  nature_of_business: string;
  additional_info: string;
  service_id: string | null;
  service_name: string;
  service_price_naira: number;
  status: ApplicationStatus;
  payment_status: PaymentStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface ApplicationDocument {
  id: string;
  application_id: string;
  uploaded_by: string;
  file_name: string;
  storage_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

export interface Payment {
  id: string;
  application_id: string | null;
  user_id: string | null;
  amount: number;
  currency: string;
  provider: string;
  provider_reference: string;
  status: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  paid_at: string | null;
  created_at: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image_url: string;
  reading_time: number;
  published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface Video {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  video_url: string;
  embed_url: string;
  embed_type: 'url' | 'tiktok' | 'youtube';
  thumbnail_url: string;
  creator_name: string;
  is_published: boolean;
  view_count: number;
  like_count: number;
  created_at: string;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  customer_photo_url: string;
  testimonial: string;
  service_received: string;
  rating: number;
  is_sample: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_published: boolean;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  created_at: string;
  updated_at: string;
}

export type SiteSettings = Record<string, string>;
