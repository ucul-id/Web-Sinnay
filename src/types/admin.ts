import type { EventCategoryId, EventMetric, EventProject } from './event';

export type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

export interface AdminAuthStatus {
  mode: AdminAuthMode;
  requiresSetup: boolean;
  storage: 'postgresql' | 'memory' | 'file';
  hasCustomCredentials?: boolean;
}

export interface AdminSession {
  token: string;
  username?: string;
  expiresAt: string;
}

export interface AdminAccountInfo {
  username: string;
  mode: AdminAuthMode;
  envFallbackConfigured: boolean;
  updatedAt?: string;
}

export type AdminEventCategory = Exclude<EventCategoryId, 'all'>;

export interface AdminEventRecord extends EventProject {
  isPublished: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface AdminEventInput {
  slug: string;
  title: string;
  client: string;
  category: AdminEventCategory;
  year: string;
  location: string;
  venue: string;
  attendees: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  metrics: EventMetric[];
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export type InquiryStatus = 'new' | 'reviewed' | 'proposal_sent' | 'closed';

export interface AdminInquiryRecord {
  referenceId: string;
  name: string;
  email: string;
  company: string;
  eventType: string;
  targetDate: string;
  budgetRange: string;
  message: string;
  status: InquiryStatus;
  receivedAt: string;
}

export interface AdminOverviewData {
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  featuredEvents: number;
  totalInquiries: number;
  newInquiries: number;
  proposalSentInquiries: number;
  recentInquiries: AdminInquiryRecord[];
}

export interface AdminPresetImage {
  label: string;
  path: string;
}

export const ADMIN_PRESET_IMAGES: AdminPresetImage[] = [
  {
    label: 'Konser Arena 360',
    path: '/src/assets/images/hero_concert_stage_1797420172990.jpg',
  },
  {
    label: 'Festival Musik Senja',
    path: '/src/assets/images/event_music_festival_1797420172564.jpg',
  },
  {
    label: 'Brand Activation Galeri',
    path: '/src/assets/images/event_brand_activation_1797420172379.jpg',
  },
  {
    label: 'Konferensi & Summit LED',
    path: '/src/assets/images/event_tech_summit_1797420173559.jpg',
  },
  {
    label: 'Fashion Runway Industrial',
    path: '/src/assets/images/event_fashion_runway_1797420173899.jpg',
  },
  {
    label: 'Gala Kinetik Eksklusif',
    path: '/src/assets/images/event_gala_installation_1797420176286.jpg',
  },
];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'Baru',
  reviewed: 'Ditinjau',
  proposal_sent: 'Proposal Terkirim',
  closed: 'Selesai',
};

export const ADMIN_EVENT_CATEGORY_OPTIONS: Array<{ id: AdminEventCategory; label: string }> = [
  { id: 'concert-festival', label: 'Konser & Festival' },
  { id: 'brand-activation', label: 'Brand Activation' },
  { id: 'conference-summit', label: 'Konferensi & Summit' },
  { id: 'fashion-gala', label: 'Runway & Gala' },
];
