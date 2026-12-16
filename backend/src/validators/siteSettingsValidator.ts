import {
  DEFAULT_SITE_SETTINGS,
  type CursorEffectId,
  type DisciplineContentRecord,
  type LayoutPresetId,
  type SiteSettingsRecord,
  type TestimonialContentRecord,
} from '../data/siteSettingsData.ts';
import { isSafeImageUrl } from './eventAdminValidator.ts';

const VALID_LAYOUTS = new Set<LayoutPresetId>([
  'maadu-kinetic',
  'editorial-magazine',
  'monolith-grid',
  'cinematic-showcase',
  'executive-corporate',
]);

const VALID_CURSORS = new Set<CursorEffectId>([
  'precision-ring',
  'stage-spotlight',
  'crosshair-tech',
  'volt-trail',
  'none',
]);

const VALID_DISCIPLINE_IDS = new Set<DisciplineContentRecord['categoryId']>([
  'concert-festival',
  'brand-activation',
  'conference-summit',
  'fashion-gala',
]);

function cleanText(value: unknown, maxLength: number, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
  return cleaned;
}

function cleanOptionalUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return '';
  if (isSafeImageUrl(trimmed)) return trimmed;
  return fallback;
}

function cleanCanonicalUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, 300);
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function cleanStringList(value: unknown, fallback: string[], maxItems = 12, maxLen = 80): string[] {
  if (!Array.isArray(value)) return fallback;
  const list = value
    .map((item) => cleanText(item, maxLen, ''))
    .filter(Boolean)
    .slice(0, maxItems);
  return list.length > 0 ? list : fallback;
}

export function sanitizeSiteSettings(
  payload: unknown,
  base: SiteSettingsRecord = DEFAULT_SITE_SETTINGS,
): SiteSettingsRecord {
  const raw = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};

  const layoutPreset = VALID_LAYOUTS.has(raw.layoutPreset as LayoutPresetId)
    ? (raw.layoutPreset as LayoutPresetId)
    : base.layoutPreset;

  const cursorEffect = VALID_CURSORS.has(raw.cursorEffect as CursorEffectId)
    ? (raw.cursorEffect as CursorEffectId)
    : base.cursorEffect;

  const rawBranding =
    raw.branding && typeof raw.branding === 'object'
      ? (raw.branding as Record<string, unknown>)
      : {};
  const branding = {
    siteName: cleanText(rawBranding.siteName, 120, base.branding.siteName) || base.branding.siteName,
    navbarTitle:
      cleanText(rawBranding.navbarTitle, 80, base.branding.navbarTitle) ||
      base.branding.navbarTitle,
    logoUrl: cleanOptionalUrl(rawBranding.logoUrl, base.branding.logoUrl),
    faviconUrl: cleanOptionalUrl(rawBranding.faviconUrl, base.branding.faviconUrl),
    footerTagline: cleanText(rawBranding.footerTagline, 260, base.branding.footerTagline),
    footerLocation: cleanText(rawBranding.footerLocation, 120, base.branding.footerLocation),
    footerEmail: cleanText(rawBranding.footerEmail, 140, base.branding.footerEmail),
    footerWordmark:
      cleanText(rawBranding.footerWordmark, 80, base.branding.footerWordmark) ||
      base.branding.footerWordmark,
    footerCredit: cleanText(rawBranding.footerCredit, 200, base.branding.footerCredit),
  };

  const rawSeo =
    raw.seo && typeof raw.seo === 'object' ? (raw.seo as Record<string, unknown>) : {};
  const seo = {
    metaTitle: cleanText(rawSeo.metaTitle, 120, base.seo.metaTitle) || base.seo.metaTitle,
    metaDescription: cleanText(rawSeo.metaDescription, 320, base.seo.metaDescription),
    metaKeywords: cleanText(rawSeo.metaKeywords, 400, base.seo.metaKeywords),
    canonicalUrl: cleanCanonicalUrl(rawSeo.canonicalUrl, base.seo.canonicalUrl),
    ogTitle: cleanText(rawSeo.ogTitle, 120, base.seo.ogTitle),
    ogDescription: cleanText(rawSeo.ogDescription, 320, base.seo.ogDescription),
    ogImage: cleanOptionalUrl(rawSeo.ogImage, base.seo.ogImage),
    ogSiteName: cleanText(rawSeo.ogSiteName, 100, base.seo.ogSiteName),
    twitterCard:
      rawSeo.twitterCard === 'summary' || rawSeo.twitterCard === 'summary_large_image'
        ? rawSeo.twitterCard
        : base.seo.twitterCard,
    twitterHandle: cleanText(rawSeo.twitterHandle, 60, base.seo.twitterHandle),
    robots:
      rawSeo.robots === 'noindex, nofollow' || rawSeo.robots === 'index, follow'
        ? rawSeo.robots
        : base.seo.robots,
    schemaOrgType:
      rawSeo.schemaOrgType === 'Organization' ||
      rawSeo.schemaOrgType === 'LocalBusiness' ||
      rawSeo.schemaOrgType === 'EventVenue'
        ? rawSeo.schemaOrgType
        : base.seo.schemaOrgType,
    schemaOrgPhone: cleanText(rawSeo.schemaOrgPhone, 60, base.seo.schemaOrgPhone),
    schemaOrgAddress: cleanText(rawSeo.schemaOrgAddress, 220, base.seo.schemaOrgAddress),
  };

  const rawContent =
    raw.content && typeof raw.content === 'object'
      ? (raw.content as Record<string, unknown>)
      : {};

  const rawHero =
    rawContent.hero && typeof rawContent.hero === 'object'
      ? (rawContent.hero as Record<string, unknown>)
      : {};
  const hero = {
    ratingScore: cleanText(rawHero.ratingScore, 12, base.content.hero.ratingScore),
    ratingLabel: cleanText(rawHero.ratingLabel, 40, base.content.hero.ratingLabel),
    line1: cleanText(rawHero.line1, 40, base.content.hero.line1),
    superscript: cleanText(rawHero.superscript, 24, base.content.hero.superscript),
    line2: cleanText(rawHero.line2, 40, base.content.hero.line2),
    line3: cleanText(rawHero.line3, 40, base.content.hero.line3),
    tagline: cleanText(rawHero.tagline, 240, base.content.hero.tagline),
    audienceCount: cleanText(rawHero.audienceCount, 24, base.content.hero.audienceCount),
    audienceLabel: cleanText(rawHero.audienceLabel, 80, base.content.hero.audienceLabel),
    statNumber: cleanText(rawHero.statNumber, 16, base.content.hero.statNumber),
    statLabel: cleanText(rawHero.statLabel, 80, base.content.hero.statLabel),
    studioLabel: cleanText(rawHero.studioLabel, 60, base.content.hero.studioLabel),
    studioDescription: cleanText(rawHero.studioDescription, 280, base.content.hero.studioDescription),
    bestWorkLabel: cleanText(rawHero.bestWorkLabel, 40, base.content.hero.bestWorkLabel),
    bestWorkStatement: cleanText(
      rawHero.bestWorkStatement,
      200,
      base.content.hero.bestWorkStatement,
    ),
    partners: cleanStringList(rawHero.partners, base.content.hero.partners, 10, 50),
  };

  const rawAbout =
    rawContent.about && typeof rawContent.about === 'object'
      ? (rawContent.about as Record<string, unknown>)
      : {};
  const about = {
    infoLabel: cleanText(rawAbout.infoLabel, 60, base.content.about.infoLabel),
    sideCaption: cleanText(rawAbout.sideCaption, 180, base.content.about.sideCaption),
    manifestoHighlight: cleanText(
      rawAbout.manifestoHighlight,
      200,
      base.content.about.manifestoHighlight,
    ),
    manifestoMuted: cleanText(rawAbout.manifestoMuted, 200, base.content.about.manifestoMuted),
    manifestoBody: cleanText(rawAbout.manifestoBody, 500, base.content.about.manifestoBody),
    bentoLeftStat: cleanText(rawAbout.bentoLeftStat, 60, base.content.about.bentoLeftStat),
    bentoCenterNumber: cleanText(
      rawAbout.bentoCenterNumber,
      20,
      base.content.about.bentoCenterNumber,
    ),
    bentoCenterLabel: cleanText(rawAbout.bentoCenterLabel, 60, base.content.about.bentoCenterLabel),
    bentoCenterCaption: cleanText(
      rawAbout.bentoCenterCaption,
      220,
      base.content.about.bentoCenterCaption,
    ),
    bentoRightRating: cleanText(rawAbout.bentoRightRating, 40, base.content.about.bentoRightRating),
    bentoRightCaption: cleanText(
      rawAbout.bentoRightCaption,
      220,
      base.content.about.bentoRightCaption,
    ),
    bridgeTitleLine1: cleanText(rawAbout.bridgeTitleLine1, 80, base.content.about.bridgeTitleLine1),
    bridgeTitleLine2: cleanText(rawAbout.bridgeTitleLine2, 80, base.content.about.bridgeTitleLine2),
    bridgeSubtitle: cleanText(rawAbout.bridgeSubtitle, 280, base.content.about.bridgeSubtitle),
    bridgeCta: cleanText(rawAbout.bridgeCta, 40, base.content.about.bridgeCta),
  };

  let disciplines = base.content.disciplines;
  if (Array.isArray(rawContent.disciplines)) {
    const sanitized = rawContent.disciplines
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx): DisciplineContentRecord | null => {
        const catId = item.categoryId as DisciplineContentRecord['categoryId'];
        if (!VALID_DISCIPLINE_IDS.has(catId)) return null;
        const fallbackItem =
          base.content.disciplines.find((d) => d.categoryId === catId) ??
          base.content.disciplines[idx] ??
          base.content.disciplines[0];
        return {
          categoryId: catId,
          title: cleanText(item.title, 80, fallbackItem.title) || fallbackItem.title,
          subtitle: cleanText(item.subtitle, 200, fallbackItem.subtitle),
          tagline: cleanText(item.tagline, 80, fallbackItem.tagline),
          description: cleanText(item.description, 400, fallbackItem.description),
        };
      })
      .filter((item): item is DisciplineContentRecord => Boolean(item));
    if (sanitized.length > 0) {
      disciplines = sanitized;
    }
  }

  let testimonials = base.content.testimonials;
  if (Array.isArray(rawContent.testimonials)) {
    const sanitized = rawContent.testimonials
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item): TestimonialContentRecord | null => {
        const highlightQuote = cleanText(item.highlightQuote, 220, '');
        const name = cleanText(item.name, 80, '');
        if (!highlightQuote || !name) return null;
        const continuationQuote = cleanText(item.continuationQuote, 280, '');
        const role = cleanText(item.role, 120, '');
        const initials =
          cleanText(item.initials, 4, '') ||
          name
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('');
        return { highlightQuote, continuationQuote, name, role, initials };
      })
      .filter((item): item is TestimonialContentRecord => Boolean(item))
      .slice(0, 8);
    if (sanitized.length > 0) {
      testimonials = sanitized;
    }
  }

  const rawCore =
    rawContent.coreImpact && typeof rawContent.coreImpact === 'object'
      ? (rawContent.coreImpact as Record<string, unknown>)
      : {};
  const coreImpact = {
    year: cleanText(rawCore.year, 10, base.content.coreImpact.year),
    highlight: cleanText(rawCore.highlight, 220, base.content.coreImpact.highlight),
    muted: cleanText(rawCore.muted, 200, base.content.coreImpact.muted),
    body: cleanText(rawCore.body, 360, base.content.coreImpact.body),
    metricLabel: cleanText(rawCore.metricLabel, 80, base.content.coreImpact.metricLabel),
    metricValue: cleanText(rawCore.metricValue, 20, base.content.coreImpact.metricValue),
  };

  const rawContact =
    rawContent.contact && typeof rawContent.contact === 'object'
      ? (rawContent.contact as Record<string, unknown>)
      : {};
  const contact = {
    eyebrow: cleanText(rawContact.eyebrow, 60, base.content.contact.eyebrow),
    heading: cleanText(rawContact.heading, 120, base.content.contact.heading),
    description: cleanText(rawContact.description, 380, base.content.contact.description),
    email: cleanText(rawContact.email, 140, base.content.contact.email),
    address: cleanText(rawContact.address, 220, base.content.contact.address),
  };

  const rawMarquee =
    rawContent.marquee && typeof rawContent.marquee === 'object'
      ? (rawContent.marquee as Record<string, unknown>)
      : {};
  const marquee = {
    topItems: cleanStringList(rawMarquee.topItems, base.content.marquee.topItems, 10, 50),
    bottomItems: cleanStringList(rawMarquee.bottomItems, base.content.marquee.bottomItems, 10, 50),
  };

  return {
    layoutPreset,
    cursorEffect,
    branding,
    seo,
    content: {
      hero,
      about,
      disciplines,
      testimonials,
      coreImpact,
      contact,
      marquee,
    },
    updatedAt: new Date().toISOString(),
  };
}
