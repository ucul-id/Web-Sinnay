import { useEffect } from 'react';
import type { SiteSettings } from '../types/siteSettings';
import { resolveSafeImageSrc } from '../ui/SafeMedia';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    if (rel === 'canonical') link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Synchronizes document title, favicon, meta SEO, OpenGraph, Twitter cards,
 * canonical URL, and Schema.org JSON-LD with live admin SiteSettings.
 */
export function useSiteHeadSync(settings: SiteSettings, isAdminRoute: boolean): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const { branding, seo } = settings;
    const baseTitle = seo.metaTitle || branding.siteName;
    document.title = isAdminRoute ? `Admin — ${branding.siteName}` : baseTitle;

    const resolvedUrl =
      seo.canonicalUrl ||
      (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');

    const resolvedOgImage = seo.ogImage
      ? resolveSafeImageSrc(seo.ogImage).startsWith('http')
        ? resolveSafeImageSrc(seo.ogImage)
        : typeof window !== 'undefined'
          ? `${window.location.origin}${resolveSafeImageSrc(seo.ogImage)}`
          : resolveSafeImageSrc(seo.ogImage)
      : '';

    upsertMetaTag('name', 'description', seo.metaDescription);
    upsertMetaTag('name', 'keywords', seo.metaKeywords);
    upsertMetaTag('name', 'robots', isAdminRoute ? 'noindex, nofollow' : seo.robots);

    // OpenGraph
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:title', seo.ogTitle || baseTitle);
    upsertMetaTag('property', 'og:description', seo.ogDescription || seo.metaDescription);
    upsertMetaTag('property', 'og:site_name', seo.ogSiteName || branding.siteName);
    upsertMetaTag('property', 'og:url', resolvedUrl);
    upsertMetaTag('property', 'og:image', resolvedOgImage);

    // Twitter / X Card
    upsertMetaTag('name', 'twitter:card', seo.twitterCard);
    upsertMetaTag('name', 'twitter:title', seo.ogTitle || baseTitle);
    upsertMetaTag('name', 'twitter:description', seo.ogDescription || seo.metaDescription);
    upsertMetaTag('name', 'twitter:image', resolvedOgImage);
    upsertMetaTag('name', 'twitter:site', seo.twitterHandle);

    // Canonical
    if (!isAdminRoute && resolvedUrl) {
      upsertLinkTag('canonical', resolvedUrl);
    }

    // Dynamic Favicon
    if (branding.faviconUrl) {
      const resolvedFavicon = resolveSafeImageSrc(branding.faviconUrl);
      upsertLinkTag('icon', resolvedFavicon);
      upsertLinkTag('shortcut icon', resolvedFavicon);
    }

    // Schema.org JSON-LD
    const scriptId = 'sinnay-schema-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!isAdminRoute) {
      const jsonLd: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': seo.schemaOrgType || 'Organization',
        name: branding.siteName,
        description: seo.metaDescription,
        url: resolvedUrl,
        email: branding.footerEmail,
      };
      if (branding.logoUrl) {
        jsonLd.logo = resolveSafeImageSrc(branding.logoUrl);
      }
      if (resolvedOgImage) {
        jsonLd.image = resolvedOgImage;
      }
      if (seo.schemaOrgPhone) {
        jsonLd.telephone = seo.schemaOrgPhone;
      }
      if (seo.schemaOrgAddress) {
        jsonLd.address = {
          '@type': 'PostalAddress',
          streetAddress: seo.schemaOrgAddress,
          addressCountry: 'ID',
        };
      }

      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [settings, isAdminRoute]);
}
