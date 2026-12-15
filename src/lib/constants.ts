import type { ApplicationStatus } from './types';

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja',
  'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export const BUSINESS_TYPES = [
  'Business Name (Sole Proprietorship)',
  'Business Name (Partnership)',
  'Limited Liability Company (LTD)',
  'Incorporated Trustees (NGO / Church / Association)',
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Submitted',
  'Under Review',
  'Awaiting Documents',
  'Processing',
  'Approved',
  'Completed',
  'Cancelled',
];

export const VIDEO_CATEGORIES = [
  'CAC Registration Tips',
  'Business Registration Explained',
  'CAC Mistakes to Avoid',
  'Business Name Registration',
  'LTD Registration',
  'Business Compliance Tips',
  'Entrepreneurship Tips',
  'Frequently Asked Questions',
];

export const ARTICLE_CATEGORIES = [
  'CAC Registration Guide',
  'Business Name vs Limited Liability Company',
  'How to Register a Business in Nigeria',
  'CAC Registration Requirements',
  'How Much Does CAC Registration Cost?',
  'How to Check CAC Business Name Availability',
  'How to Download CAC Certificates',
  'How to File Annual Returns',
  'Common CAC Registration Mistakes',
  'Post-Incorporation Services',
  'Business Compliance in Nigeria',
  'Frequently Asked CAC Questions',
];

export const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Submitted: 'bg-ink-100 text-ink-700',
  'Under Review': 'bg-blue-50 text-blue-700',
  'Awaiting Documents': 'bg-gold-100 text-gold-800',
  Processing: 'bg-violet-50 text-violet-800',
  Approved: 'bg-brand-50 text-brand-700',
  Completed: 'bg-brand-100 text-brand-800',
  Cancelled: 'bg-red-50 text-red-700',
};

export function formatNaira(koboOrNaira: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(koboOrNaira);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
