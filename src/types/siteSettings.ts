export type LayoutPresetId =
  | 'maadu-kinetic'
  | 'editorial-magazine'
  | 'monolith-grid'
  | 'cinematic-showcase'
  | 'executive-corporate';

export type CursorEffectId =
  | 'precision-ring'
  | 'stage-spotlight'
  | 'crosshair-tech'
  | 'volt-trail'
  | 'none';

export interface DisciplineContent {
  categoryId: 'concert-festival' | 'brand-activation' | 'conference-summit' | 'fashion-gala';
  title: string;
  subtitle: string;
  tagline: string;
  description: string;
}

export interface TestimonialContent {
  highlightQuote: string;
  continuationQuote: string;
  name: string;
  role: string;
  initials: string;
}

export interface SiteBranding {
  siteName: string;
  navbarTitle: string;
  logoUrl: string;
  faviconUrl: string;
  footerTagline: string;
  footerLocation: string;
  footerEmail: string;
  footerWordmark: string;
  footerCredit: string;
}

export interface SiteSeo {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogSiteName: string;
  twitterCard: 'summary_large_image' | 'summary';
  twitterHandle: string;
  robots: 'index, follow' | 'noindex, nofollow';
  schemaOrgType: 'Organization' | 'LocalBusiness' | 'EventVenue';
  schemaOrgPhone: string;
  schemaOrgAddress: string;
}

export interface SitePageContent {
  hero: {
    ratingScore: string;
    ratingLabel: string;
    line1: string;
    superscript: string;
    line2: string;
    line3: string;
    tagline: string;
    audienceCount: string;
    audienceLabel: string;
    statNumber: string;
    statLabel: string;
    studioLabel: string;
    studioDescription: string;
    bestWorkLabel: string;
    bestWorkStatement: string;
    partners: string[];
  };
  about: {
    infoLabel: string;
    sideCaption: string;
    manifestoHighlight: string;
    manifestoMuted: string;
    manifestoBody: string;
    bentoLeftStat: string;
    bentoCenterNumber: string;
    bentoCenterLabel: string;
    bentoCenterCaption: string;
    bentoRightRating: string;
    bentoRightCaption: string;
    bridgeTitleLine1: string;
    bridgeTitleLine2: string;
    bridgeSubtitle: string;
    bridgeCta: string;
  };
  disciplines: DisciplineContent[];
  testimonials: TestimonialContent[];
  coreImpact: {
    year: string;
    highlight: string;
    muted: string;
    body: string;
    metricLabel: string;
    metricValue: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    description: string;
    email: string;
    address: string;
  };
  marquee: {
    topItems: string[];
    bottomItems: string[];
  };
}

export interface SiteSettings {
  layoutPreset: LayoutPresetId;
  cursorEffect: CursorEffectId;
  branding: SiteBranding;
  seo: SiteSeo;
  content: SitePageContent;
  updatedAt?: string;
}

export const LAYOUT_PRESET_META: Array<{
  id: LayoutPresetId;
  code: string;
  name: string;
  tagline: string;
  description: string;
}> = [
  {
    id: 'maadu-kinetic',
    code: '01',
    name: 'Kinetic Studio',
    tagline: 'Asimetris · Showreel · Accordion',
    description:
      'Komposisi 3 kolom editorial dengan bingkai Karya Terbaik lebar penuh, strip Bento chartreuse, dan baris layanan interaktif.',
  },
  {
    id: 'editorial-magazine',
    code: '02',
    name: 'Editorial Magazine',
    tagline: 'Masthead · Split Manifesto · 2-Kolom',
    description:
      'Tipografi kepala halaman besar ala majalah arsitektur, manifesto berdampingan, dan galeri studi kasus asimetris 2 kolom.',
  },
  {
    id: 'monolith-grid',
    code: '03',
    name: 'Monolith Grid',
    tagline: 'Indeks Brutalist · Matriks 3-Kolom',
    description:
      'Header indeks dengan pita metrik horizontal, grid portofolio 3 kolom seragam berbingkai tajam, dan matriks layanan bernomor.',
  },
  {
    id: 'cinematic-showcase',
    code: '04',
    name: 'Cinematic Showcase',
    tagline: 'Layar Penuh · Filmstrip Panggung',
    description:
      'Hero panggung widescreen penuh dengan bar kontrol bawah, deretan proyek layar lebar bergantian, dan panggung testimoni dramatis.',
  },
  {
    id: 'executive-corporate',
    code: '05',
    name: 'Executive Corporate',
    tagline: 'B2B Terstruktur · Pilar · Konversi Cepat',
    description:
      'Hero split profesional dengan tombol brief langsung di atas lipatan, 4 kartu pilar kapabilitas, dan dek portofolio berfilter kategori.',
  },
];

export const CURSOR_EFFECT_META: Array<{
  id: CursorEffectId;
  name: string;
  description: string;
}> = [
  {
    id: 'precision-ring',
    name: 'Ring Presisi Cepat (Default)',
    description:
      'Kursor OS tetap aktif tanpa delay, didampingi cincin chartreuse super ringan yang langsung membesar di elemen interaktif.',
  },
  {
    id: 'stage-spotlight',
    name: 'Sorotan Panggung (Spotlight)',
    description:
      'Efek sorotan lampu panggung lembut yang menerangi permukaan gelap mengikuti posisi pointer secara instan.',
  },
  {
    id: 'crosshair-tech',
    name: 'Crosshair Teknis Rigging',
    description:
      'Retikel presisi X/Y bergaya konsol lighting & stage rigging dengan respons 0ms tanpa lag.',
  },
  {
    id: 'volt-trail',
    name: 'Jejak Cahaya Volt',
    description:
      'Kursor OS normal dengan jejak 5 titik cahaya chartreuse halus yang cepat memudar saat digerakkan.',
  },
  {
    id: 'none',
    name: 'Standar OS (Tanpa Efek)',
    description: 'Menonaktifkan seluruh efek kursor tambahan untuk performa paling minimalis.',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  layoutPreset: 'maadu-kinetic',
  cursorEffect: 'precision-ring',
  branding: {
    siteName: 'Sinnay Event Creation',
    navbarTitle: 'Sinnay Event Creation',
    logoUrl: '',
    faviconUrl: '',
    footerTagline:
      'Visi acara Anda layak mendapatkan lebih dari sekadar panggung—ia layak menjadi identitas yang tak terlupakan.',
    footerLocation: 'Event Organizer · Jakarta · Bali',
    footerEmail: 'hello@sinnayevent.id',
    footerWordmark: 'Sinnay Event Creation',
    footerCredit: '© 2025 Sinnay Event Creation. Seluruh hak cipta dilindungi.',
  },
  seo: {
    metaTitle: 'Sinnay Event Creation — Event Organizer & Live Production',
    metaDescription:
      'Sinnay Event Creation adalah perusahaan Event Organizer & Live Production modern di Jakarta dan Bali untuk konser, festival, konferensi, gala, dan brand activation.',
    metaKeywords:
      'event organizer jakarta, event organizer bali, live production, stage design, konser, brand activation, konferensi, sinnay event creation',
    canonicalUrl: '',
    ogTitle: 'Sinnay Event Creation — Event Organizer & Live Production',
    ogDescription:
      'Arsitektur panggung, tata cahaya kinetik, dan produksi acara presisi untuk konser, brand activation, konferensi, dan gala.',
    ogImage: '/src/assets/images/hero_concert_stage_1797420172990.jpg',
    ogSiteName: 'Sinnay Event Creation',
    twitterCard: 'summary_large_image',
    twitterHandle: '@sinnayevent',
    robots: 'index, follow',
    schemaOrgType: 'Organization',
    schemaOrgPhone: '+62 21 7190 4800',
    schemaOrgAddress: 'Kemang Timur No. 48, Jakarta Selatan, Indonesia',
  },
  content: {
    hero: {
      ratingScore: '4.9',
      ratingLabel: 'dari 5.0',
      line1: 'Sinnay.',
      superscript: '® 2025',
      line2: 'Event',
      line3: 'Creation',
      tagline:
        'Visi acara Anda layak mendapatkan lebih dari sekadar panggung—ia layak menjadi identitas.',
      audienceCount: '+820k',
      audienceLabel: 'Total Pengunjung Terkelola',
      statNumber: '140',
      statLabel: 'Produksi panggung terlaksana',
      studioLabel: 'Event Organizer',
      studioDescription:
        'Perencanaan acara, panggung arsitektural, tata cahaya kinetik, dan produksi presisi untuk brand dan konser skala besar.',
      bestWorkLabel: 'Karya Terbaik',
      bestWorkStatement:
        'Kami merancang pengalaman panggung yang tegas, strategis, dan tak terlupakan.',
      partners: [
        'Suara Nusantara',
        'Aetheria',
        'Kolektif Senja',
        'Atelier Karsa',
        'Nusantara Summit',
        'Apurva Pavilion',
      ],
    },
    about: {
      infoLabel: 'Info studio',
      sideCaption: 'Dari brand rintisan hingga konser & summit berskala internasional.',
      manifestoHighlight: 'Kami bukan sekadar EO — kami arsitek panggung,',
      manifestoMuted: 'desainer cahaya, dan produser ruang untuk Anda.',
      manifestoBody:
        'Fokus kami adalah mengubah konsep menjadi pengalaman langsung yang memikat secara visual dan tertib secara teknis. Kami menghadirkan kejelasan perencanaan, presisi eksekusi, dan kualitas produksi di setiap proyek.',
      bentoLeftStat: '820.000+ Pengunjung',
      bentoCenterNumber: '140+',
      bentoCenterLabel: '[Brand Tertransformasi]',
      bentoCenterCaption:
        'Produksi panggung hebat bukan sekadar estetika — melainkan dampak yang bertahan lama.',
      bentoRightRating: '4.9 dari 5.0',
      bentoRightCaption:
        'Dari konser arena hingga instalasi brand, kami menyatukan arahan kreatif dan ketepatan produksi.',
      bridgeTitleLine1: 'Wujudkan Visi Anda',
      bridgeTitleLine2: 'Menjadi Nyata',
      bridgeSubtitle:
        'Dari konsep panggung arsitektural hingga eksekusi lapangan tanpa celah, kami membawa kreativitas dan strategi untuk menghidupkan acara Anda.',
      bridgeCta: '[Mulai Proyek]',
    },
    disciplines: [
      {
        categoryId: 'concert-festival',
        title: 'Konser & Festival',
        subtitle: 'Visual panggung skala arena yang menghentikan waktu dan menghidupkan massa.',
        tagline: 'ARENA & OUTDOOR MAINSTAGE',
        description:
          'Merancang struktur panggung monolitik, kalkulasi rigging beban angin, dan ratusan cue pencahayaan timecode untuk pertunjukan ribuan penonton.',
      },
      {
        categoryId: 'brand-activation',
        title: 'Brand Activation',
        subtitle: 'Instalasi ruang dan paviliun merek yang berinteraksi langsung dengan audiens.',
        tagline: 'SPATIAL & LIGHT INSTALLATION',
        description:
          'Mengubah ruang beton maupun venue flagship menjadi pameran interaktif dengan fabrikasi kustom, patung cahaya kinetik, dan tata suara spasial.',
      },
      {
        categoryId: 'conference-summit',
        title: 'Konferensi & Summit',
        subtitle: 'Layar LED panoramik dan siaran langsung multi-kamera dengan presisi teater.',
        tagline: 'EXECUTIVE KEYNOTE & BROADCAST',
        description:
          'Mendukung forum eksekutif dan pembicara global melalui layar lengkung 8K, manajemen konten real-time, dan pipeline siaran tanpa jeda.',
      },
      {
        categoryId: 'fashion-gala',
        title: 'Runway & Gala',
        subtitle: 'Koreografi cahaya editorial, catwalk reflektif, dan jamuan arsitektural.',
        tagline: 'EDITORIAL RUNWAY & VVIP GALA',
        description:
          'Menyatukan lintasan peragaan busana industrial, instalasi gantung kuningan kinetik, dan protokol hospitality untuk malam penghargaan eksklusif.',
      },
    ],
    testimonials: [
      {
        highlightQuote: 'Kreativitas spasial dan profesionalisme mereka melampaui',
        continuationQuote:
          'seluruh ekspektasi tim kami. Panggung dan aktivasi brand kami belum pernah tampil sekuat ini.',
        name: 'Nadia Kusuma',
        role: 'Head of Brand Experience, Aetheria',
        initials: 'NK',
      },
      {
        highlightQuote: 'Satu-satunya mitra produksi yang memadukan visi artistik dan',
        continuationQuote:
          'ketepatan teknis arena. Seluruh 420+ cue pencahayaan berjalan mulus di hadapan 16.500 penonton.',
        name: 'Dimas Prawira',
        role: 'Festival Director, Suara Nusantara Live',
        initials: 'DP',
      },
      {
        highlightQuote: 'Konferensi eksekutif kami terasa seperti pertunjukan kelas dunia',
        continuationQuote:
          'dengan layar lengkung 26 meter dan siaran 4K ke 14 negara tanpa satu pun jeda teknis.',
        name: 'Sinta Wijaya',
        role: 'VP of Corporate Events, Nusantara Summit',
        initials: 'SW',
      },
    ],
    coreImpact: {
      year: '2025',
      highlight:
        'Brand yang bermitra bersama kami meningkatkan dampak acara hingga 3 kali lipat melalui',
      muted: 'desain panggung strategis & gaya visual yang kuat',
      body: 'Peningkatan rata-rata durasi kunjungan audiens, jangkauan liputan media, dan ketepatan produksi di seluruh proyek konser, aktivasi, serta konferensi.',
      metricLabel: 'Skala dampak hingga',
      metricValue: '300',
    },
    contact: {
      eyebrow: '[Mulai Diskusi]',
      heading: 'Rancang Event Berikutnya',
      description:
        'Kirimkan brief singkat mengenai kategori acara, target tanggal, dan estimasi skala produksi. Tim Event Organizer Sinnay Event Creation akan merespons dalam 1×24 jam kerja.',
      email: 'hello@sinnayevent.id',
      address: 'Kemang Timur No. 48, Jakarta Selatan · Canggu, Bali',
    },
    marquee: {
      topItems: [
        'Konser & Festival',
        'Arsitektur Panggung',
        'Brand Activation',
        'Konferensi & Summit',
        'Fashion Runway & Gala',
        'Timecode Lighting',
      ],
      bottomItems: [
        'Sinnay Event Creation',
        'Event Organizer',
        '2025',
        'Jakarta',
        'Bali',
        'Live Production',
      ],
    },
  },
};
