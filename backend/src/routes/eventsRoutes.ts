import { Router } from 'express';
import { EVENT_CATEGORIES, type EventCategoryId } from '../data/eventsData.ts';
import { findEventBySlug, listEvents } from '../db/eventsRepository.ts';

const VALID_CATEGORY_IDS = new Set<string>(EVENT_CATEGORIES.map((c) => c.id));

export const eventsRouter = Router();

/**
 * GET /api/events
 * Optional query param: ?category=concert-festival|brand-activation|conference-summit|fashion-gala
 */
eventsRouter.get('/', async (req, res, next) => {
  try {
    const rawCategory =
      typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : 'all';

    if (!VALID_CATEGORY_IDS.has(rawCategory)) {
      res.status(400).json({
        status: 'error',
        message: 'Kategori event tidak dikenali.',
      });
      return;
    }

    const category = rawCategory as EventCategoryId;
    const { events, categories } = await listEvents(category);

    res.status(200).json({
      status: 'success',
      total: events.length,
      categories,
      events,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/events/:slug
 */
eventsRouter.get('/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug.trim().toLowerCase();
    const project = await findEventBySlug(slug);

    if (!project) {
      res.status(404).json({
        status: 'error',
        message: 'Detail proyek event tidak ditemukan.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      event: project,
    });
  } catch (err) {
    next(err);
  }
});
