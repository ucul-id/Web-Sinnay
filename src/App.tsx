import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { PublicLayoutRenderer } from './components/PublicLayoutRenderer';
import { AdminPage } from './features/admin/AdminPage';
import { ProjectDetailModal } from './features/portfolio/ProjectDetailModal';
import { useSiteHeadSync } from './hooks/useSiteHeadSync';
import { MagneticCursor } from './motion/MagneticCursor';
import { fetchEvents, fetchSiteSettings } from './services/apiClient';
import { FALLBACK_EVENTS } from './services/fallbackData';
import type { EventCategoryId, EventProject } from './types/event';
import { INQUIRY_EVENT_TYPES } from './types/inquiry';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from './types/siteSettings';
import { Footer } from './ui/Footer';
import { Navbar } from './ui/Navbar';
import { StageCueBackToTop } from './ui/StageCueBackToTop';

function mapCategoryToInquiryType(category: Exclude<EventCategoryId, 'all'>): string {
  switch (category) {
    case 'concert-festival':
      return INQUIRY_EVENT_TYPES[0];
    case 'brand-activation':
      return INQUIRY_EVENT_TYPES[1];
    case 'conference-summit':
      return INQUIRY_EVENT_TYPES[2];
    case 'fashion-gala':
      return INQUIRY_EVENT_TYPES[3];
    default:
      return INQUIRY_EVENT_TYPES[4];
  }
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    isAdminPath(window.location.pathname),
  );
  const [events, setEvents] = useState<EventProject[]>(FALLBACK_EVENTS);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [activeModalProject, setActiveModalProject] = useState<EventProject | null>(null);
  const [preselectedInquiry, setPreselectedInquiry] = useState<{
    eventType?: string;
    contextNote?: string;
  }>({});

  // Sync dynamic <title>, <meta> SEO, OpenGraph, Twitter Card, Favicon, and Schema.org JSON-LD
  useSiteHeadSync(siteSettings, isAdminRoute);

  const loadPublicData = useCallback(async () => {
    setIsLoadingEvents(true);
    const [eventsRes, settingsRes] = await Promise.all([
      fetchEvents('all'),
      fetchSiteSettings(),
    ]);
    if (eventsRes.source === 'api' || eventsRes.events.length > 0) {
      setEvents(eventsRes.events);
    }
    if (settingsRes) {
      setSiteSettings(settingsRes);
    }
    setIsLoadingEvents(false);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextIsAdmin = isAdminPath(window.location.pathname);
      setIsAdminRoute(nextIsAdmin);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isAdminRoute) {
      loadPublicData();
    } else {
      // Still fetch settings once when opening /admin directly so favicon/title stay synced
      fetchSiteSettings().then((settingsRes) => {
        if (settingsRes) setSiteSettings(settingsRes);
      });
    }
  }, [isAdminRoute, loadPublicData]);

  const navigateTo = useCallback((path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setIsAdminRoute(isAdminPath(path));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const scrollToInquiry = () => {
    document.getElementById('kontak')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquireSimilar = (project: EventProject) => {
    setActiveModalProject(null);
    setPreselectedInquiry({
      eventType: mapCategoryToInquiryType(project.category),
      contextNote: `Kami tertarik mendiskusikan produksi panggung dengan skala dan pendekatan serupa proyek "${project.title}".`,
    });
    window.setTimeout(() => {
      scrollToInquiry();
    }, 80);
  };

  if (isAdminRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPage
          onBackToSite={() => navigateTo('/')}
          onSettingsUpdated={setSiteSettings}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080909] text-[#F4F5F4]">
        <MagneticCursor effect={siteSettings.cursorEffect} />
        <Navbar branding={siteSettings.branding} onStartProject={scrollToInquiry} />

        <PublicLayoutRenderer
          settings={siteSettings}
          events={events}
          isLoadingEvents={isLoadingEvents}
          preselectedInquiry={preselectedInquiry}
          onOpenProject={setActiveModalProject}
          onStartProject={scrollToInquiry}
        />

        <Footer
          branding={siteSettings.branding}
          onOpenAdmin={() => navigateTo('/admin')}
        />

        <StageCueBackToTop />

        <ProjectDetailModal
          project={activeModalProject}
          onClose={() => setActiveModalProject(null)}
          onInquireSimilar={handleInquireSimilar}
        />
      </div>
    </MotionConfig>
  );
}
