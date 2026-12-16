-- Sinnay Event Creation (Event Organizer) PostgreSQL Schema & Initial Seed
-- Jalankan file ini di phpPgAdmin / psql pada database PostgreSQL cPanel Dewaweb Anda.

CREATE TABLE IF NOT EXISTS events (
  id              TEXT PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL,
  client          TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (
    category IN ('concert-festival', 'brand-activation', 'conference-summit', 'fashion-gala')
  ),
  category_label  TEXT NOT NULL,
  year            VARCHAR(4) NOT NULL,
  location        TEXT NOT NULL,
  venue           TEXT NOT NULL,
  attendees       TEXT NOT NULL,
  image_url       TEXT NOT NULL,
  image_alt       TEXT NOT NULL,
  summary         TEXT NOT NULL,
  challenge       TEXT NOT NULL,
  solution        TEXT NOT NULL,
  deliverables    JSONB NOT NULL DEFAULT '[]'::jsonb,
  metrics         JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured        BOOLEAN NOT NULL DEFAULT FALSE,
  is_published    BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order      INTEGER NOT NULL DEFAULT 100,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_category_published
  ON events (category, is_published, sort_order);

CREATE TABLE IF NOT EXISTS inquiries (
  id              BIGSERIAL PRIMARY KEY,
  reference_id    VARCHAR(32) NOT NULL UNIQUE,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(160) NOT NULL,
  company         VARCHAR(120) NOT NULL,
  event_type      VARCHAR(80) NOT NULL,
  target_date     DATE NULL,
  budget_range    VARCHAR(80) NOT NULL,
  message         TEXT NOT NULL,
  status          VARCHAR(24) NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'reviewed', 'proposal_sent', 'closed')
  ),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created_at
  ON inquiries (created_at DESC);

CREATE TABLE IF NOT EXISTS admin_settings (
  key             TEXT PRIMARY KEY,
  value           TEXT NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed awal katalog proyek (aman dijalankan ulang / idempotent)
INSERT INTO events (
  id, slug, title, client, category, category_label, year, location, venue,
  attendees, image_url, image_alt, summary, challenge, solution,
  deliverables, metrics, featured, sort_order
)
VALUES
  (
    'evt-01',
    'resonansi-arena-tour',
    'Resonansi Arena Tour',
    'Suara Nusantara Live',
    'concert-festival',
    'Konser & Festival',
    '2025',
    'Jakarta',
    'Indonesia Arena, Senayan',
    '16.500 penonton',
    '/src/assets/images/hero_concert_stage_1797420172990.jpg',
    'Panggung konser arena dengan sorotan cahaya tungsten dan monolit LED hitam',
    'Produksi panggung monolitik 360 derajat dengan koreografi pencahayaan kinetik terprogram penuh sepanjang 2,5 jam pertunjukan.',
    'Menciptakan skala visual panggung arena yang intim sekaligus memastikan garis pandang bersih dari seluruh tribun melingkar.',
    'Kami merancang tiga menara pencahayaan modular yang tersinkronisasi via timecode SMPTE dengan sistem line-array akustik presisi tinggi.',
    '["Arsitektur Panggung & Rigging","Timecode Lighting Design","Show Calling & Stage Management","Sistem Audio Line-Array Arena"]'::jsonb,
    '[{"label":"Kapasitas Terjual","value":"16.500"},{"label":"Cue Pencahayaan","value":"420+"},{"label":"Waktu Load-In","value":"36 jam"}]'::jsonb,
    TRUE,
    1
  ),
  (
    'evt-02',
    'senja-sound-festival',
    'Senja Sound Festival',
    'Kolektif Senja Indonesia',
    'concert-festival',
    'Konser & Festival',
    '2025',
    'Bali',
    'GWK Cultural Park, Uluwatu',
    '24.000 penonton / 2 hari',
    '/src/assets/images/event_music_festival_1797420172564.jpg',
    'Panggung utama festival musik luar ruang saat senja dengan matriks lampu geometris',
    'Festival musik luar ruang dua hari dengan struktur baja terbuka yang membingkai cakrawala senja Uluwatu.',
    'Kecepatan angin pesisir tinggi dan transisi pencahayaan dari matahari terbenam ke malam hari menuntut struktur rigging tahan beban angin.',
    'Menggabungkan rangka truss baja geometris bersertifikat beban angin dengan matriks lampu linear tungsten yang menyatu dengan siluet alam.',
    '["Masterplan Area Festival","Mainstage & Secondary Stage","Manajemen Alur Penonton & Keamanan","Produksi Teknis & Backline"]'::jsonb,
    '[{"label":"Pengunjung 2 Hari","value":"24.000"},{"label":"Penampil Internasional","value":"18"},{"label":"Ketepatan Rundown","value":"99,4%"}]'::jsonb,
    TRUE,
    2
  ),
  (
    'evt-03',
    'aetheria-spatial-pavilion',
    'Aetheria Spatial Pavilion',
    'Aetheria Mobility & Design',
    'brand-activation',
    'Brand Activation',
    '2025',
    'Jakarta',
    'M Bloc Warehouse, Jakarta Selatan',
    '4.800 tamu terkurasi',
    '/src/assets/images/event_brand_activation_1797420172379.jpg',
    'Instalasi ruang brand activation di galeri beton gelap dengan cincin cahaya gantung',
    'Transformasi gudang beton brutalist menjadi paviliun pengalaman merek dengan patung cahaya kinetik melayang.',
    'Mewujudkan peluncuran flagship yang terasa seperti pameran seni kontemporer tanpa kehilangan fokus produk utama.',
    'Menghadirkan cincin cahaya tungsten berdiameter 4,5 meter di atas plinth obsidian reflektif, dilengkapi tata suara spasial 12 kanal.',
    '["Desain Spasial & Instalasi Cahaya","Fabrikasi Plinth & Set Kustom","Pengalaman Tamu VIP & Media","Dokumentasi Editorial & Film"]'::jsonb,
    '[{"label":"Rata-rata Durasi Kunjungan","value":"48 mnt"},{"label":"Liputan Media","value":"64"},{"label":"Tamu Terkurasi","value":"4.800"}]'::jsonb,
    TRUE,
    3
  ),
  (
    'evt-04',
    'nusantara-innovation-summit',
    'Nusantara Innovation Summit',
    'Forum Teknologi Asia Tenggara',
    'conference-summit',
    'Konferensi & Summit',
    '2024',
    'Jakarta',
    'Ciputra Artpreneur Theater',
    '2.200 eksekutif & pembicara',
    '/src/assets/images/event_tech_summit_1797420173559.jpg',
    'Auditorium konferensi modern dengan layar LED melengkung panoramik dan panggung minimalis',
    'Konferensi teknologi eksekutif dengan layar LED melengkung panoramik selebar 26 meter dan sistem siaran multi-kamera.',
    'Menjaga kualitas visual presentasi 32 pembicara global sekaligus menyiarkan secara langsung ke 14 negara tanpa jeda teknis.',
    'Membangun pipeline konten real-time dengan layar lengkung resolusi 8K, pencahayaan teater terarah, dan tim show-caller bilingual.',
    '["Layar LED Lengkung 26 Meter","Manajemen Pembicara & Konten","Broadcast Multi-Kamera 4K","Registrasi & Hospitality Eksekutif"]'::jsonb,
    '[{"label":"Delegasi Hadir","value":"2.200"},{"label":"Pemirsa Siaran Langsung","value":"18.400"},{"label":"Zero Downtime","value":"100%"}]'::jsonb,
    FALSE,
    4
  ),
  (
    'evt-05',
    'monolith-autumn-runway',
    'Monolith Autumn Runway',
    'Atelier Karsa',
    'fashion-gala',
    'Runway & Gala',
    '2024',
    'Jakarta',
    'Gudang Sarinah Ekosistem',
    '900 undangan & pers mode',
    '/src/assets/images/event_fashion_runway_1797420173899.jpg',
    'Peragaan busana avant-garde dengan lintasan catwalk hitam reflektif dan lampu garis panjang',
    'Peragaan busana industrial dengan lintasan catwalk cermin hitam sepanjang 42 meter dan garis cahaya linear dramatis.',
    'Menciptakan pantulan lantai yang tajam untuk fotografi editorial tanpa menimbulkan silau berlebih pada mata tamu baris depan.',
    'Mengkalibrasi sudut pencahayaan overhead linear bersuhu warna 3200K di atas lantai akrilik hitam matte-gloss khusus.',
    '["Desain Runway & Arsitektur Cahaya","Komposisi Soundscape Langsung","Backstage & Koreografi Model","Pengaturan Seating & Press Pit"]'::jsonb,
    '[{"label":"Panjang Catwalk","value":"42 m"},{"label":"Koleksi Ditampilkan","value":"48 look"},{"label":"Media & Buyer","value":"140+"}]'::jsonb,
    FALSE,
    5
  ),
  (
    'evt-06',
    'lumina-architectural-gala',
    'Lumina Architectural Gala',
    'Yayasan Desain & Arsitektur Nusantara',
    'fashion-gala',
    'Runway & Gala',
    '2024',
    'Bali',
    'The Apurva Cliff Pavilion, Nusa Dua',
    '450 kolektor & pimpinan industri',
    '/src/assets/images/event_gala_installation_1797420176286.jpg',
    'Malam gala eksklusif dengan instalasi lampu gantung kuningan kinetik di ruang arsitektur gelap',
    'Malam penghargaan dan jamuan gala dengan instalasi lampu kuningan gantung kustom yang bereaksi terhadap musik orkestra.',
    'Mengintegrasikan instalasi kinetik berskala monumental di ruang jamuan formal tanpa mengganggu alur layanan kuliner fine-dining.',
    'Merancang struktur gantung ringan dengan 280 titik LED hangat terprogram yang bergerak halus mengikuti dinamika ansambel ruang.',
    '["Instalasi Cahaya Kinetik Kustom","Desain Meja Monolitik & Tata Ruang","Kurasi Pertunjukan Musik Ruang","Manajemen Protokol Tamu VVIP"]'::jsonb,
    '[{"label":"Tamu VVIP","value":"450"},{"label":"Titik Cahaya Terprogram","value":"280"},{"label":"Kepuasan Klien","value":"4,9/5"}]'::jsonb,
    FALSE,
    6
  )
ON CONFLICT (slug) DO NOTHING;
