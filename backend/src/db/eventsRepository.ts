import crypto from 'node:crypto';
import {
  EVENT_CATEGORIES,
  EVENTS_CATALOG,
  type EventCategoryId,
  type EventMetricRecord,
  type EventProjectRecord,
} from '../data/eventsData.ts';
import type { SanitizedEventAdminInput } from '../validators/eventAdminValidator.ts';
import { getDbPool } from './pool.ts';
import { readRuntimeStore, writeRuntimeStore } from './runtimeStore.ts';

export interface AdminEventProjectRecord extends EventProjectRecord {
  isPublished: boolean;
  sortOrder: number;
  updatedAt?: string;
}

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
  is_published?: boolean;
  sort_order?: number;
  updated_at?: Date | string;
}

function loadFallbackEvents(): AdminEventProjectRecord[] {
  const stored = readRuntimeStore().events;
  if (Array.isArray(stored) && stored.length > 0) {
    return stored as AdminEventProjectRecord[];
  }
  return EVENTS_CATALOG.map((event, index) => ({
    ...event,
    deliverables: [...event.deliverables],
    metrics: event.metrics.map((metric) => ({ ...metric })),
    isPublished: true,
    sortOrder: index + 1,
    updatedAt: new Date().toISOString(),
  }));
}

const memoryEventsStore: AdminEventProjectRecord[] = loadFallbackEvents();

function persistFallbackEvents(): void {
  writeRuntimeStore((store) => {
    store.events = memoryEventsStore;
  });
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

function mapRowToAdminEvent(row: EventDbRow): AdminEventProjectRecord {
  return {
    ...mapRowToEvent(row),
    isPublished: row.is_published === undefined ? true : Boolean(row.is_published),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 100,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
  };
}

function stripAdminFields(event: AdminEventProjectRecord): EventProjectRecord {
  const { isPublished: _isPublished, sortOrder: _sortOrder, updatedAt: _updatedAt, ...publicData } =
    event;
  return publicData;
}

function sortEventsList<T extends { sortOrder: number; year: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return b.year.localeCompare(a.year);
  });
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

  const published = sortEventsList(memoryEventsStore.filter((item) => item.isPublished));
  const filtered =
    category === 'all' ? published : published.filter((event) => event.category === category);

  return {
    events: filtered.map(stripAdminFields),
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

  const found = memoryEventsStore.find((item) => item.isPublished && item.slug === slug);
  return found ? stripAdminFields(found) : null;
}

export async function listAllEventsAdmin(): Promise<AdminEventProjectRecord[]> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<EventDbRow>(
        `SELECT id, slug, title, client, category, category_label, year, location, venue,
                attendees, image_url, image_alt, summary, challenge, solution,
                deliverables, metrics, featured, is_published, sort_order, updated_at
         FROM events
         ORDER BY sort_order ASC, year DESC, created_at DESC`,
      );
      return result.rows.map(mapRowToAdminEvent);
    } catch (err) {
      console.error(
        'PostgreSQL listAllEventsAdmin error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  return sortEventsList(memoryEventsStore);
}

export async function createEventRecord(
  input: SanitizedEventAdminInput,
): Promise<AdminEventProjectRecord> {
  const id = `evt-${crypto.randomBytes(4).toString('hex')}`;
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<EventDbRow>(
        `INSERT INTO events (
           id, slug, title, client, category, category_label, year, location, venue,
           attendees, image_url, image_alt, summary, challenge, solution,
           deliverables, metrics, featured, is_published, sort_order, updated_at
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9,
           $10, $11, $12, $13, $14, $15,
           $16::jsonb, $17::jsonb, $18, $19, $20, NOW()
         )
         RETURNING id, slug, title, client, category, category_label, year, location, venue,
                   attendees, image_url, image_alt, summary, challenge, solution,
                   deliverables, metrics, featured, is_published, sort_order, updated_at`,
        [
          id,
          input.slug,
          input.title,
          input.client,
          input.category,
          input.categoryLabel,
          input.year,
          input.location,
          input.venue,
          input.attendees,
          input.imageUrl,
          input.imageAlt,
          input.summary,
          input.challenge,
          input.solution,
          JSON.stringify(input.deliverables),
          JSON.stringify(input.metrics),
          input.featured,
          input.isPublished,
          input.sortOrder,
        ],
      );

      return mapRowToAdminEvent(result.rows[0]);
    } catch (err) {
      const pgCode = (err as { code?: string }).code;
      if (pgCode === '23505') {
        throw err;
      }
      console.error(
        'PostgreSQL createEventRecord error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  if (memoryEventsStore.some((item) => item.slug === input.slug)) {
    const duplicateError = new Error('Slug proyek sudah digunakan.');
    (duplicateError as Error & { code?: string }).code = '23505';
    throw duplicateError;
  }

  const record: AdminEventProjectRecord = {
    id,
    ...input,
    updatedAt: new Date().toISOString(),
  };

  memoryEventsStore.push(record);
  persistFallbackEvents();
  return record;
}

export async function updateEventRecord(
  id: string,
  input: SanitizedEventAdminInput,
): Promise<AdminEventProjectRecord | null> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<EventDbRow>(
        `UPDATE events
         SET slug = $2,
             title = $3,
             client = $4,
             category = $5,
             category_label = $6,
             year = $7,
             location = $8,
             venue = $9,
             attendees = $10,
             image_url = $11,
             image_alt = $12,
             summary = $13,
             challenge = $14,
             solution = $15,
             deliverables = $16::jsonb,
             metrics = $17::jsonb,
             featured = $18,
             is_published = $19,
             sort_order = $20,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, slug, title, client, category, category_label, year, location, venue,
                   attendees, image_url, image_alt, summary, challenge, solution,
                   deliverables, metrics, featured, is_published, sort_order, updated_at`,
        [
          id,
          input.slug,
          input.title,
          input.client,
          input.category,
          input.categoryLabel,
          input.year,
          input.location,
          input.venue,
          input.attendees,
          input.imageUrl,
          input.imageAlt,
          input.summary,
          input.challenge,
          input.solution,
          JSON.stringify(input.deliverables),
          JSON.stringify(input.metrics),
          input.featured,
          input.isPublished,
          input.sortOrder,
        ],
      );

      return result.rows[0] ? mapRowToAdminEvent(result.rows[0]) : null;
    } catch (err) {
      const pgCode = (err as { code?: string }).code;
      if (pgCode === '23505') {
        throw err;
      }
      console.error(
        'PostgreSQL updateEventRecord error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  const index = memoryEventsStore.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  if (memoryEventsStore.some((item) => item.slug === input.slug && item.id !== id)) {
    const duplicateError = new Error('Slug proyek sudah digunakan oleh proyek lain.');
    (duplicateError as Error & { code?: string }).code = '23505';
    throw duplicateError;
  }

  const updated: AdminEventProjectRecord = {
    id,
    ...input,
    updatedAt: new Date().toISOString(),
  };

  memoryEventsStore[index] = updated;
  persistFallbackEvents();
  return updated;
}

export async function deleteEventRecord(id: string): Promise<boolean> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<{ id: string }>(
        `DELETE FROM events WHERE id = $1 RETURNING id`,
        [id],
      );
      return result.rows.length > 0;
    } catch (err) {
      console.error(
        'PostgreSQL deleteEventRecord error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  const index = memoryEventsStore.findIndex((item) => item.id === id);
  if (index === -1) {
    return false;
  }

  memoryEventsStore.splice(index, 1);
  persistFallbackEvents();
  return true;
}
