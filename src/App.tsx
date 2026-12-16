import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { HeroSection } from './components/HeroSection';
import { ProcessSection } from './components/ProcessSection';
import { AdminPage } from './features/admin/AdminPage';
import { InquirySection } from './features/inquiry/InquirySection';
import { PortfolioSection } from './features/portfolio/PortfolioSection';
import { ProjectDetailModal } from './features/portfolio/ProjectDetailModal';
import { DualMarquee } from './motion/DualMarquee';
import { MagneticCursor } from './motion/MagneticCursor';
import { fetchEvents } from './services/apiClient';
import { FALLBACK_EVENTS } from './services/fallbackData';
import type { EventCategoryId, EventProject } from './types/event';
import { INQUIRY_EVENT_TYPES } from './types/inquiry';
import { Footer } from './ui/Footer';
import { Navbar } from './ui/Navbar';

const MARQUEE_DISCIPLINES = [
  'Konser & Festival',
  'Arsitektur Panggung',
  'Brand Activation',
  'Konferensi & Summit',
  'Fashion Runway & Gala',
  'Timecode Lighting',
];

const MARQUEE_RIBBON = [
  'Sinnay Event Creation',
  'Event Organizer',
  '2025',
  'Jakarta',
  'Bali',
  'Live Production',
];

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
  const [activeModalProject, setActiveModalProject] = useState<EventProject | null>(null);
  const [preselectedInquiry, setPreselectedInquiry] = useState<{
    eventType?: string;
    contextNote?: string;
  }>({});

  const loadPublicEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    const response = await fetchEvents('all');
    if (response.source === 'api' || response.events.length > 0) {
      setEvents(response.events);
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
      loadPublicEvents();
    }
  }, [isAdminRoute, loadPublicEvents]);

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
        <AdminPage onBackToSite={() => navigateTo('/')} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080909] text-[#F4F5F4]">
        <MagneticCursor />
        <Navbar onStartProject={scrollToInquiry} />

        <main>
          <HeroSection featuredEvents={events} onOpenProject={setActiveModalProject} />
          <CapabilitiesSection onStartProject={scrollToInquiry} />
          <PortfolioSection
            events={events}
            isLoading={isLoadingEvents}
            onOpenProject={setActiveModalProject}
          />
          <ProcessSection events={events} onOpenProject={setActiveModalProject} />
          <InquirySection
            preselectedEventType={preselectedInquiry.eventType}
            preselectedContextNote={preselectedInquiry.contextNote}
          />
          <DualMarquee topItems={MARQUEE_DISCIPLINES} bottomItems={MARQUEE_RIBBON} />
        </main>

        <Footer onOpenAdmin={() => navigateTo('/admin')} />

        <ProjectDetailModal
          project={activeModalProject}
          onClose={() => setActiveModalProject(null)}
          onInquireSimilar={handleInquireSimilar}
        />
      </div>
    </MotionConfig>
  );
}
