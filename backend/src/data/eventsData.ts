export type EventCategoryId =
  | 'all'
  | 'concert-festival'
  | 'brand-activation'
  | 'conference-summit'
  | 'fashion-gala';

export interface EventCategoryRecord {
  id: EventCategoryId;
  label: string;
}

export interface EventMetricRecord {
  label: string;
  value: string;
}

export interface EventProjectRecord {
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
  metrics: EventMetricRecord[];
  featured: boolean;
}

export const EVENT_CATEGORIES: EventCategoryRecord[] = [
  { id: 'all', label: 'Semua Karya' },
  { id: 'concert-festival', label: 'Konser & Festival' },
  { id: 'brand-activation', label: 'Brand Activation' },
  { id: 'conference-summit', label: 'Konferensi & Summit' },
  { id: 'fashion-gala', label: 'Runway & Gala' },
];

export const EVENTS_CATALOG: EventProjectRecord[] = [
  {
    id: 'evt-01',
    slug: 'resonansi-arena-tour',
    title: 'Resonansi Arena Tour',
    client: 'Suara Nusantara Live',
    category: 'concert-festival',
    categoryLabel: 'Konser & Festival',
    year: '2025',
    location: 'Jakarta',
    venue: 'Indonesia Arena, Senayan',
    attendees: '16.500 penonton',
    imageUrl: '/src/assets/images/hero_concert_stage_1797420172990.jpg',
    imageAlt: 'Panggung konser arena dengan sorotan cahaya tungsten dan monolit LED hitam',
    summary:
      'Produksi panggung monolitik 360 derajat dengan koreografi pencahayaan kinetik terprogram penuh sepanjang 2,5 jam pertunjukan.',
    challenge:
      'Menciptakan skala visual panggung arena yang intim sekaligus memastikan garis pandang bersih dari seluruh tribun melingkar.',
    solution:
      'Kami merancang tiga menara pencahayaan modular yang tersinkronisasi via timecode SMPTE dengan sistem line-array akustik presisi tinggi.',
    deliverables: [
      'Arsitektur Panggung & Rigging',
      'Timecode Lighting Design',
      'Show Calling & Stage Management',
      'Sistem Audio Line-Array Arena',
    ],
    metrics: [
      { label: 'Kapasitas Terjual', value: '16.500' },
      { label: 'Cue Pencahayaan', value: '420+' },
      { label: 'Waktu Load-In', value: '36 jam' },
    ],
    featured: true,
  },
  {
    id: 'evt-02',
    slug: 'senja-sound-festival',
    title: 'Senja Sound Festival',
    client: 'Kolektif Senja Indonesia',
    category: 'concert-festival',
    categoryLabel: 'Konser & Festival',
    year: '2025',
    location: 'Bali',
    venue: 'GWK Cultural Park, Uluwatu',
    attendees: '24.000 penonton / 2 hari',
    imageUrl: '/src/assets/images/event_music_festival_1797420172564.jpg',
    imageAlt: 'Panggung utama festival musik luar ruang saat senja dengan matriks lampu geometris',
    summary:
      'Festival musik luar ruang dua hari dengan struktur baja terbuka yang membingkai cakrawala senja Uluwatu.',
    challenge:
      'Kecepatan angin pesisir tinggi dan transisi pencahayaan dari matahari terbenam ke malam hari menuntut struktur rigging tahan beban angin.',
    solution:
      'Menggabungkan rangka truss baja geometris bersertifikat beban angin dengan matriks lampu linear tungsten yang menyatu dengan siluet alam.',
    deliverables: [
      'Masterplan Area Festival',
      'Mainstage & Secondary Stage',
      'Manajemen Alur Penonton & Keamanan',
      'Produksi Teknis & Backline',
    ],
    metrics: [
      { label: 'Pengunjung 2 Hari', value: '24.000' },
      { label: 'Penampil Internasional', value: '18' },
      { label: 'Ketepatan Rundown', value: '99,4%' },
    ],
    featured: true,
  },
  {
    id: 'evt-03',
    slug: 'aetheria-spatial-pavilion',
    title: 'Aetheria Spatial Pavilion',
    client: 'Aetheria Mobility & Design',
    category: 'brand-activation',
    categoryLabel: 'Brand Activation',
    year: '2025',
    location: 'Jakarta',
    venue: 'M Bloc Warehouse, Jakarta Selatan',
    attendees: '4.800 tamu terkurasi',
    imageUrl: '/src/assets/images/event_brand_activation_1797420172379.jpg',
    imageAlt: 'Instalasi ruang brand activation di galeri beton gelap dengan cincin cahaya gantung',
    summary:
      'Transformasi gudang beton brutalist menjadi paviliun pengalaman merek dengan patung cahaya kinetik melayang.',
    challenge:
      'Mewujudkan peluncuran flagship yang terasa seperti pameran seni kontemporer tanpa kehilangan fokus produk utama.',
    solution:
      'Menghadirkan cincin cahaya tungsten berdiameter 4,5 meter di atas plinth obsidian reflektif, dilengkapi tata suara spasial 12 kanal.',
    deliverables: [
      'Desain Spasial & Instalasi Cahaya',
      'Fabrikasi Plinth & Set Kustom',
      'Pengalaman Tamu VIP & Media',
      'Dokumentasi Editorial & Film',
    ],
    metrics: [
      { label: 'Rata-rata Durasi Kunjungan', value: '48 mnt' },
      { label: 'Liputan Media', value: '64' },
      { label: 'Tamu Terkurasi', value: '4.800' },
    ],
    featured: true,
  },
  {
    id: 'evt-04',
    slug: 'nusantara-innovation-summit',
    title: 'Nusantara Innovation Summit',
    client: 'Forum Teknologi Asia Tenggara',
    category: 'conference-summit',
    categoryLabel: 'Konferensi & Summit',
    year: '2024',
    location: 'Jakarta',
    venue: 'Ciputra Artpreneur Theater',
    attendees: '2.200 eksekutif & pembicara',
    imageUrl: '/src/assets/images/event_tech_summit_1797420173559.jpg',
    imageAlt: 'Auditorium konferensi modern dengan layar LED melengkung panoramik dan panggung minimalis',
    summary:
      'Konferensi teknologi eksekutif dengan layar LED melengkung panoramik selebar 26 meter dan sistem siaran multi-kamera.',
    challenge:
      'Menjaga kualitas visual presentasi 32 pembicara global sekaligus menyiarkan secara langsung ke 14 negara tanpa jeda teknis.',
    solution:
      'Membangun pipeline konten real-time dengan layar lengkung resolusi 8K, pencahayaan teater terarah, dan tim show-caller bilingual.',
    deliverables: [
      'Layar LED Lengkung 26 Meter',
      'Manajemen Pembicara & Konten',
      'Broadcast Multi-Kamera 4K',
      'Registrasi & Hospitality Eksekutif',
    ],
    metrics: [
      { label: 'Delegasi Hadir', value: '2.200' },
      { label: 'Pemirsa Siaran Langsung', value: '18.400' },
      { label: 'Zero Downtime', value: '100%' },
    ],
    featured: false,
  },
  {
    id: 'evt-05',
    slug: 'monolith-autumn-runway',
    title: 'Monolith Autumn Runway',
    client: 'Atelier Karsa',
    category: 'fashion-gala',
    categoryLabel: 'Runway & Gala',
    year: '2024',
    location: 'Jakarta',
    venue: 'Gudang Sarinah Ekosistem',
    attendees: '900 undangan & pers mode',
    imageUrl: '/src/assets/images/event_fashion_runway_1797420173899.jpg',
    imageAlt: 'Peragaan busana avant-garde dengan lintasan catwalk hitam reflektif dan lampu garis panjang',
    summary:
      'Peragaan busana industrial dengan lintasan catwalk cermin hitam sepanjang 42 meter dan garis cahaya linear dramatis.',
    challenge:
      'Menciptakan pantulan lantai yang tajam untuk fotografi editorial tanpa menimbulkan silau berlebih pada mata tamu baris depan.',
    solution:
      'Mengkalibrasi sudut pencahayaan overhead linear bersuhu warna 3200K di atas lantai akrilik hitam matte-gloss khusus.',
    deliverables: [
      'Desain Runway & Arsitektur Cahaya',
      'Komposisi Soundscape Langsung',
      'Backstage & Koreografi Model',
      'Pengaturan Seating & Press Pit',
    ],
    metrics: [
      { label: 'Panjang Catwalk', value: '42 m' },
      { label: 'Koleksi Ditampilkan', value: '48 look' },
      { label: 'Media & Buyer', value: '140+' },
    ],
    featured: false,
  },
  {
    id: 'evt-06',
    slug: 'lumina-architectural-gala',
    title: 'Lumina Architectural Gala',
    client: 'Yayasan Desain & Arsitektur Nusantara',
    category: 'fashion-gala',
    categoryLabel: 'Runway & Gala',
    year: '2024',
    location: 'Bali',
    venue: 'The Apurva Cliff Pavilion, Nusa Dua',
    attendees: '450 kolektor & pimpinan industri',
    imageUrl: '/src/assets/images/event_gala_installation_1797420176286.jpg',
    imageAlt: 'Malam gala eksklusif dengan instalasi lampu gantung kuningan kinetik di ruang arsitektur gelap',
    summary:
      'Malam penghargaan dan jamuan gala dengan instalasi lampu kuningan gantung kustom yang bereaksi terhadap musik orkestra.',
    challenge:
      'Mengintegrasikan instalasi kinetik berskala monumental di ruang jamuan formal tanpa mengganggu alur layanan kuliner fine-dining.',
    solution:
      'Merancang struktur gantung ringan dengan 280 titik LED hangat terprogram yang bergerak halus mengikuti dinamika ansambel ruang.',
    deliverables: [
      'Instalasi Cahaya Kinetik Kustom',
      'Desain Meja Monolitik & Tata Ruang',
      'Kurasi Pertunjukan Musik Ruang',
      'Manajemen Protokol Tamu VVIP',
    ],
    metrics: [
      { label: 'Tamu VVIP', value: '450' },
      { label: 'Titik Cahaya Terprogram', value: '280' },
      { label: 'Kepuasan Klien', value: '4,9/5' },
    ],
    featured: false,
  },
];
