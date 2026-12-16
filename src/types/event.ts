export type EventCategoryId =
  | 'all'
  | 'concert-festival'
  | 'brand-activation'
  | 'conference-summit'
  | 'fashion-gala';

export interface EventCategory {
  id: EventCategoryId;
  label: string;
}

export interface EventMetric {
  label: string;
  value: string;
}

export interface EventProject {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: Exclude<EventCategoryId, 'all'>;
  categoryLabel: string;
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
}

export interface EventsApiResponse {
  status: 'success' | 'error';
  total: number;
  categories: EventCategory[];
  events: EventProject[];
  source?: 'api' | 'fallback';
}
