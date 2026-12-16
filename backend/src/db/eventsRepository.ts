import {
  EVENT_CATEGORIES,
  EVENTS_CATALOG,
  type EventCategoryId,
  type EventMetricRecord,
  type EventProjectRecord,
} from '../data/eventsData.ts';
import { getDbPool } from './pool.ts';

interface EventDbRow {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: Exclude<EventCategoryId, 'all'>;
  category_label: string;
  year: string;
  location: string;
  venue: string;
  attendees: string;
  image_url: string;
  image_alt: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  metrics: EventMetricRecord[];
  featured: boolean;
}

function mapRowToEvent(row: EventDbRow): EventProjectRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    client: row.client,
    category: row.category,
    categoryLabel: row.category_label,
    year: row.year,
    location: row.location,
    venue: row.venue,
    attendees: row.attendees,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    summary: row.summary,
    challenge: row.challenge,
    solution: row.solution,
    deliverables: Array.isArray(row.deliverables) ? row.deliverables : [],
    metrics: Array.isArray(row.metrics) ? row.metrics : [],
    featured: Boolean(row.featured),
  };
}

export async function listEvents(category: EventCategoryId = 'all'): Promise<{
  events: EventProjectRecord[];
  categories: typeof EVENT_CATEGORIES;
}> {
  const pool = getDbPool();

  if (pool) {
    try {
      const sql =
        category === 'all'
          ? `SELECT id, slug, title, client, category, category_label, year, location, venue,
                    attendees, image_url, image_alt, summary, challenge, solution,
                    deliverables, metrics, featured
             FROM events
             WHERE is_published = TRUE
             ORDER BY sort_order ASC, year DESC`
          : `SELECT id, slug, title, client, category, category_label, year, location, venue,
                    attendees, image_url, image_alt, summary, challenge, solution,
                    deliverables, metrics, featured
             FROM events
             WHERE is_published = TRUE AND category = $1
             ORDER BY sort_order ASC, year DESC`;

      const params = category === 'all' ? [] : [category];
      const result = await pool.query<EventDbRow>(sql, params);

      return {
        events: result.rows.map(mapRowToEvent),
        categories: EVENT_CATEGORIES,
      };
    } catch (err) {
      console.error('PostgreSQL listEvents error, falling back to catalog:', (err as Error).message);
    }
  }

  const events =
    category === 'all'
      ? EVENTS_CATALOG
      : EVENTS_CATALOG.filter((event) => event.category === category);

  return {
    events,
    categories: EVENT_CATEGORIES,
  };
}

export async function findEventBySlug(slug: string): Promise<EventProjectRecord | null> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<EventDbRow>(
        `SELECT id, slug, title, client, category, category_label, year, location, venue,
                attendees, image_url, image_alt, summary, challenge, solution,
                deliverables, metrics, featured
         FROM events
         WHERE is_published = TRUE AND slug = $1
         LIMIT 1`,
        [slug],
      );

      if (result.rows[0]) {
        return mapRowToEvent(result.rows[0]);
      }
      return null;
    } catch (err) {
      console.error(
        'PostgreSQL findEventBySlug error, falling back to catalog:',
        (err as Error).message,
      );
    }
  }

  return EVENTS_CATALOG.find((item) => item.slug === slug) ?? null;
}
