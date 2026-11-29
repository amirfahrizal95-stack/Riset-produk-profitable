// Katalog niche → kata kunci pendeteksi + ide produk digital yang terbukti laku di pasar Indonesia.
// Dipakai sebagai klasifikasi cepat (tanpa AI) dan sebagai cadangan rekomendasi bila Claude API tidak aktif.

export const NICHES = [
  {
    id: 'kuliner', name: 'Kuliner & Resep', potential: 'high',
    audience: 'Ibu rumah tangga & pemula masak yang ingin masak praktis atau jualan makanan',
    keywords: ['resep', 'masak', 'kuliner', 'food', 'makanan', 'kue', 'baking', 'cake', 'dapur', 'menu', 'cooking', 'kuliner', 'frozen food', 'sambal', 'mpasi', 'recipe', 'foodie', 'jajanan'],
    products: [
      { name: 'E-book 50 Resep Andalan + Hitungan HPP untuk Jualan', format: 'E-book PDF', price: 'Rp49.000–99.000' },
      { name: 'Kelas Video "Ide Jualan Makanan Rumahan Modal Kecil"', format: 'Kelas video', price: 'Rp149.000–299.000' },
      { name: 'Meal Prep Planner Mingguan + Daftar Belanja', format: 'Template printable', price: 'Rp29.000–59.000' },
    ],
  },
  {
    id: 'parenting', name: 'Parenting & Keluarga', potential: 'high',
    audience: 'Orang tua muda dengan anak usia 0–10 tahun',
    keywords: ['parenting', 'ibu', 'mom', 'mama', 'bunda', 'anak', 'balita', 'bayi', 'baby', 'mpasi', 'toddler', 'keluarga', 'family', 'menyusui', 'hamil', 'kehamilan', 'montessori', 'homeschool'],
    products: [
      { name: 'Paket Printable Aktivitas Anak 30 Hari (Montessori di Rumah)', format: 'Printable PDF', price: 'Rp39.000–79.000' },
      { name: 'E-book Panduan MPASI 6–12 Bulan + Jadwal Menu', format: 'E-book PDF', price: 'Rp59.000–99.000' },
      { name: 'Webinar Rekaman "Mengatasi Tantrum Tanpa Teriak"', format: 'Webinar rekaman', price: 'Rp99.000–199.000' },
    ],
  },
  {
    id: 'fitness', name: 'Fitness & Diet', potential: 'high',
    audience: 'Usia 20–40 tahun yang ingin turun berat badan atau membentuk badan',
    keywords: ['fitness', 'gym', 'workout', 'diet', 'olahraga', 'sehat', 'healthy', 'body goals', 'yoga', 'pilates', 'lari', 'running', 'kalori', 'defisit', 'turun berat', 'pt ', 'personal trainer', 'bodybuilding', 'calisthenics'],
    products: [
      { name: 'Program Workout di Rumah 8 Minggu (Video + Tracker)', format: 'Program video + PDF', price: 'Rp99.000–249.000' },
      { name: 'Meal Plan Defisit Kalori Ala Indonesia 30 Hari', format: 'E-book PDF', price: 'Rp59.000–129.000' },
      { name: 'Grup Coaching Online 4 Minggu', format: 'Membership/grup', price: 'Rp199.000–499.000' },
    ],
  },
  {
    id: 'beauty', name: 'Kecantikan & Skincare', potential: 'high',
    audience: 'Perempuan 17–35 tahun yang ingin rutinitas skincare/makeup yang tepat',
    keywords: ['skincare', 'makeup', 'make up', 'beauty', 'kecantikan', 'mua', 'glowing', 'jerawat', 'acne', 'kulit', 'cosmetic', 'review produk', 'serum', 'sunscreen', 'hair care', 'rambut'],
    products: [
      { name: 'E-book "Skincare Routine Sesuai Jenis Kulit + Budget"', format: 'E-book PDF', price: 'Rp39.000–89.000' },
      { name: 'Kelas Makeup Sehari-hari untuk Pemula', format: 'Kelas video', price: 'Rp149.000–299.000' },
      { name: 'Kelas "Jadi MUA Freelance: dari Portofolio sampai Harga"', format: 'Kelas video', price: 'Rp199.000–499.000' },
    ],
  },
  {
    id: 'fashion', name: 'Fashion & Hijab', potential: 'medium',
    audience: 'Perempuan 18–35 tahun yang ingin tampil stylish dengan budget terbatas',
    keywords: ['fashion', 'ootd', 'outfit', 'hijab', 'style', 'styling', 'mix and match', 'modest', 'gamis', 'thrift', 'baju', 'outfit inspo'],
    products: [
      { name: 'Lookbook Capsule Wardrobe 30 Outfit dari 15 Item', format: 'E-book PDF', price: 'Rp39.000–79.000' },
      { name: 'Kelas Tutorial Hijab & Styling Sesuai Bentuk Wajah', format: 'Kelas video', price: 'Rp79.000–149.000' },
      { name: 'Panduan "Mulai Bisnis Thrift/Fashion Online"', format: 'E-book + template', price: 'Rp99.000–199.000' },
    ],
  },
  {
    id: 'finance', name: 'Keuangan & Investasi', potential: 'high',
    audience: 'Pekerja muda 22–35 tahun yang ingin mengatur gaji dan mulai investasi',
    keywords: ['keuangan', 'finansial', 'finance', 'investasi', 'saham', 'reksadana', 'nabung', 'menabung', 'budgeting', 'uang', 'crypto', 'kripto', 'trading', 'financial', 'gaji', 'utang', 'dana darurat'],
    products: [
      { name: 'Template Budgeting Google Sheets "Gaji Aman Sampai Akhir Bulan"', format: 'Template spreadsheet', price: 'Rp39.000–99.000' },
      { name: 'Kelas "Investasi Pertama untuk Pemula"', format: 'Kelas video', price: 'Rp149.000–399.000' },
      { name: 'E-book Strategi Lunas Utang & Dana Darurat', format: 'E-book PDF', price: 'Rp49.000–99.000' },
    ],
  },
  {
    id: 'business', name: 'Bisnis & Marketing', potential: 'high',
    audience: 'UMKM, pemula bisnis online, dan calon affiliate',
    keywords: ['bisnis', 'business', 'umkm', 'jualan', 'marketing', 'digital marketing', 'ads', 'iklan', 'affiliate', 'entrepreneur', 'pengusaha', 'reseller', 'dropship', 'owner', 'ceo', 'founder', 'closing', 'copywriting', 'sales'],
    products: [
      { name: 'Kelas "Jualan Laris di TikTok & Instagram dari Nol"', format: 'Kelas video', price: 'Rp199.000–499.000' },
      { name: 'Bank 100 Template Copywriting & Caption Jualan', format: 'Template (Notion/PDF)', price: 'Rp49.000–129.000' },
      { name: 'Mentoring Grup Bisnis 30 Hari', format: 'Membership/grup', price: 'Rp299.000–999.000' },
    ],
  },
  {
    id: 'creator', name: 'Konten Kreator, Fotografi & Editing', potential: 'high',
    audience: 'Calon kreator, UMKM, dan penghobi foto/video',
    keywords: ['content creator', 'kreator', 'creator', 'fotografi', 'photography', 'photographer', 'videografi', 'editing', 'capcut', 'lightroom', 'canva', 'desain', 'design', 'reels', 'konten', 'videographer', 'filmmaker'],
    products: [
      { name: 'Paket Preset Lightroom + Tutorial Editing', format: 'Preset + video', price: 'Rp49.000–129.000' },
      { name: 'Template CapCut/Canva Siap Pakai 50 Konten', format: 'Template', price: 'Rp59.000–149.000' },
      { name: 'Kelas "Dari 0 ke 10K Followers" Strategi Konten', format: 'Kelas video', price: 'Rp199.000–399.000' },
    ],
  },
  {
    id: 'education', name: 'Edukasi, Bahasa & Akademik', potential: 'high',
    audience: 'Pelajar, mahasiswa, dan pekerja yang ingin upgrade skill',
    keywords: ['belajar', 'edukasi', 'education', 'bahasa inggris', 'english', 'ielts', 'toefl', 'bahasa', 'guru', 'teacher', 'mahasiswa', 'kuliah', 'skripsi', 'beasiswa', 'scholarship', 'utbk', 'snbt', 'cpns', 'tips belajar', 'study', 'japanese', 'korean'],
    products: [
      { name: 'E-book & Bank Soal Persiapan (UTBK/CPNS/IELTS) Sesuai Niche', format: 'E-book + latihan', price: 'Rp49.000–149.000' },
      { name: 'Kelas Speaking Harian 30 Hari', format: 'Kelas video + grup', price: 'Rp149.000–349.000' },
      { name: 'Template & Panduan Lolos Beasiswa (Essay, CV, LoR)', format: 'Template + PDF', price: 'Rp79.000–199.000' },
    ],
  },
  {
    id: 'religi', name: 'Islami & Spiritual', potential: 'medium',
    audience: 'Muslim muda & keluarga yang ingin rutin ibadah dan belajar agama',
    keywords: ['islam', 'islami', 'muslim', 'muslimah', 'dakwah', 'hijrah', 'quran', 'al-quran', 'ustadz', 'ustadzah', 'kajian', 'sunnah', 'doa', 'ngaji', 'tahfidz', 'sholat', 'ramadhan'],
    products: [
      { name: 'Jurnal/Planner Ibadah Harian (Printable & Digital)', format: 'Planner printable', price: 'Rp29.000–69.000' },
      { name: 'Kelas Belajar Ngaji Dewasa dari Nol', format: 'Kelas video', price: 'Rp99.000–249.000' },
      { name: 'E-book Kumpulan Doa & Kisah untuk Anak', format: 'E-book PDF', price: 'Rp39.000–79.000' },
    ],
  },
  {
    id: 'selfdev', name: 'Pengembangan Diri & Kesehatan Mental', potential: 'high',
    audience: 'Usia 18–35 tahun yang sedang mencari arah hidup, karier, atau healing',
    keywords: ['self love', 'self improvement', 'mental health', 'kesehatan mental', 'motivasi', 'motivation', 'mindset', 'healing', 'psikolog', 'psikologi', 'journaling', 'produktif', 'productivity', 'quotes', 'overthinking', 'relationship', 'hubungan'],
    products: [
      { name: 'Guided Journal 30 Hari "Berdamai dengan Overthinking"', format: 'Jurnal printable/digital', price: 'Rp39.000–79.000' },
      { name: 'Planner Produktivitas Notion', format: 'Template Notion', price: 'Rp49.000–99.000' },
      { name: 'Webinar Rekaman Self-Growth + Workbook', format: 'Webinar + workbook', price: 'Rp99.000–199.000' },
    ],
  },
  {
    id: 'career', name: 'Karier & Dunia Kerja', potential: 'high',
    audience: 'Fresh graduate & pekerja yang ingin pindah/naik karier',
    keywords: ['karier', 'karir', 'career', 'cv', 'interview', 'loker', 'lowongan', 'hrd', 'recruiter', 'kerja', 'fresh graduate', 'linkedin', 'remote', 'freelance', 'portfolio', 'corporate'],
    products: [
      { name: 'Paket Template CV ATS + Contoh Jawaban Interview', format: 'Template + PDF', price: 'Rp49.000–99.000' },
      { name: 'Kelas "Lolos Interview Kerja dalam 7 Hari"', format: 'Kelas video', price: 'Rp149.000–299.000' },
      { name: 'Panduan Freelance & Remote Job untuk Pemula', format: 'E-book PDF', price: 'Rp79.000–149.000' },
    ],
  },
  {
    id: 'travel', name: 'Travel & Lifestyle', potential: 'medium',
    audience: 'Usia 20–35 tahun yang suka jalan-jalan hemat',
    keywords: ['travel', 'traveling', 'jalan-jalan', 'wisata', 'trip', 'backpacker', 'liburan', 'staycation', 'hotel', 'explore', 'traveler', 'jepang', 'korea', 'bali', 'itinerary'],
    products: [
      { name: 'Itinerary Lengkap + Budget Detail Destinasi Favorit', format: 'E-book/Notion', price: 'Rp49.000–99.000' },
      { name: 'Panduan Hunting Tiket & Hotel Murah', format: 'E-book PDF', price: 'Rp39.000–79.000' },
      { name: 'Kelas "Jadi Travel Content Creator"', format: 'Kelas video', price: 'Rp149.000–299.000' },
    ],
  },
  {
    id: 'home', name: 'Rumah, Dekorasi & Berkebun', potential: 'medium',
    audience: 'Pasangan muda & pemilik rumah pertama',
    keywords: ['rumah', 'home', 'interior', 'dekorasi', 'decor', 'renovasi', 'minimalis', 'beberes', 'decluttering', 'berkebun', 'tanaman', 'plant', 'garden', 'hidroponik', 'kebun', 'bersih-bersih'],
    products: [
      { name: 'E-book Desain Rumah Kecil Minimalis + Estimasi Biaya', format: 'E-book PDF', price: 'Rp59.000–129.000' },
      { name: 'Checklist & Planner Beberes 30 Hari', format: 'Printable', price: 'Rp29.000–59.000' },
      { name: 'Kelas Hidroponik/Berkebun di Lahan Sempit', format: 'Kelas video', price: 'Rp99.000–199.000' },
    ],
  },
  {
    id: 'pets', name: 'Hewan Peliharaan', potential: 'medium',
    audience: 'Pemilik kucing/anjing, terutama pemula',
    keywords: ['kucing', 'cat', 'anjing', 'dog', 'pet', 'anabul', 'meong', 'kitten', 'puppy', 'peliharaan', 'reptil', 'ikan hias', 'burung'],
    products: [
      { name: 'Panduan Lengkap Merawat Anabul untuk Pemula', format: 'E-book PDF', price: 'Rp39.000–79.000' },
      { name: 'Kelas Grooming Kucing Sendiri di Rumah', format: 'Kelas video', price: 'Rp99.000–199.000' },
      { name: 'Jadwal Vaksin, Makan & Kesehatan (Tracker)', format: 'Template printable', price: 'Rp19.000–49.000' },
    ],
  },
  {
    id: 'tech', name: 'Teknologi, Gadget & Gaming', potential: 'medium',
    audience: 'Penggemar gadget/gaming usia 15–30 tahun',
    keywords: ['tech', 'teknologi', 'gadget', 'hp', 'smartphone', 'laptop', 'gaming', 'gamer', 'game', 'mobile legends', 'esports', 'pc', 'review gadget', 'coding', 'programmer', 'ai', 'excel'],
    products: [
      { name: 'Kelas Excel/AI untuk Kerja Kantoran', format: 'Kelas video', price: 'Rp99.000–249.000' },
      { name: 'Panduan Rakit PC/Pilih Gadget Sesuai Budget', format: 'E-book PDF', price: 'Rp39.000–79.000' },
      { name: 'Kelas Coaching Gaming/Rank Up', format: 'Kelas video + grup', price: 'Rp99.000–199.000' },
    ],
  },
  {
    id: 'wedding', name: 'Pernikahan & Hubungan', potential: 'medium',
    audience: 'Pasangan yang akan menikah dalam 6–18 bulan',
    keywords: ['wedding', 'pernikahan', 'nikah', 'menikah', 'bride', 'lamaran', 'engagement', 'prewedding', 'couple', 'suami', 'istri', 'pasutri'],
    products: [
      { name: 'Wedding Planner + Checklist Budget (Sheets/Notion)', format: 'Template', price: 'Rp49.000–99.000' },
      { name: 'E-book "Nikah Hemat di Bawah 50 Juta"', format: 'E-book PDF', price: 'Rp49.000–99.000' },
      { name: 'Template Undangan Digital & Seserahan', format: 'Template Canva', price: 'Rp39.000–99.000' },
    ],
  },
  {
    id: 'art', name: 'Seni, Kerajinan & Musik', potential: 'medium',
    audience: 'Penghobi seni/musik yang ingin belajar atau jualan karya',
    keywords: ['art', 'artist', 'ilustrasi', 'illustration', 'gambar', 'drawing', 'lukis', 'painting', 'crochet', 'rajut', 'craft', 'kerajinan', 'musik', 'music', 'gitar', 'piano', 'nyanyi', 'cover lagu', 'calligraphy', 'lettering'],
    products: [
      { name: 'Kelas Menggambar/Ilustrasi Digital untuk Pemula', format: 'Kelas video', price: 'Rp99.000–249.000' },
      { name: 'Pola (Pattern) Rajut/Crochet PDF', format: 'Pattern PDF', price: 'Rp29.000–79.000' },
      { name: 'Brush Pack / Worksheet Lettering', format: 'Aset digital', price: 'Rp29.000–69.000' },
    ],
  },
  {
    id: 'automotive', name: 'Otomotif', potential: 'low',
    audience: 'Pemilik motor/mobil yang ingin merawat atau modifikasi',
    keywords: ['otomotif', 'motor', 'mobil', 'car', 'bengkel', 'modifikasi', 'modif', 'riders', 'touring', 'automotive', 'detailing'],
    products: [
      { name: 'Panduan Perawatan Kendaraan Sendiri (Hemat Servis)', format: 'E-book + video', price: 'Rp49.000–99.000' },
      { name: 'Kelas "Buka Usaha Detailing/Cuci Kendaraan"', format: 'Kelas video', price: 'Rp149.000–299.000' },
      { name: 'Checklist Beli Mobil/Motor Bekas Anti Zonk', format: 'PDF checklist', price: 'Rp29.000–59.000' },
    ],
  },
  {
    id: 'lifestyle', name: 'Lifestyle & Hiburan', potential: 'low',
    audience: 'Pengikut umum yang dekat dengan kepribadian kreator',
    keywords: ['lifestyle', 'daily', 'vlog', 'comedy', 'komedi', 'lucu', 'entertainment', 'hiburan', 'random', 'artis', 'actor', 'aktris', 'model', 'influencer', 'selebgram', 'public figure'],
    products: [
      { name: 'Kelas "Personal Branding & Jadi Influencer"', format: 'Kelas video', price: 'Rp149.000–349.000' },
      { name: 'Media Kit & Rate Card Template untuk Kreator', format: 'Template Canva', price: 'Rp49.000–99.000' },
      { name: 'Membership "Close Friends" Konten Eksklusif', format: 'Membership', price: 'Rp25.000–50.000/bulan' },
    ],
  },
];

const BY_ID = new Map(NICHES.map((n) => [n.id, n]));
export const nicheById = (id) => BY_ID.get(id) || BY_ID.get('lifestyle');

const norm = (s) => ` ${String(s || '').toLowerCase().replace(/[#@_]/g, ' ').replace(/\s+/g, ' ')} `;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Cocok per kata utuh (boleh berakhiran -nya/-ku/-mu/-an/-s), agar "cat" tidak cocok dengan "catatan".
const PATTERNS = new Map(
  NICHES.flatMap((n) => n.keywords).map((k) => [k, new RegExp(`(?<![\\p{L}\\p{N}])${escape(k.trim())}(?:nya|ku|mu|an|s)?(?![\\p{L}\\p{N}])`, 'u')]),
);
const has = (text, k) => PATTERNS.get(k).test(text);

// Skor tiap niche dari bio & kategori bisnis (bobot 3), hashtag & caption (1), keyword pencarian (2).
export function detectNiche({ biography = '', category = '', captions = [], hashtags = [], keyword = '' }) {
  const bio = norm(`${biography} ${category}`);
  const posts = norm(`${captions.join(' ')} ${hashtags.join(' ')}`);
  const hint = norm(keyword);
  const scored = NICHES.map((n) => {
    let score = 0;
    for (const k of new Set(n.keywords)) {
      if (has(bio, k)) score += 3;
      if (has(posts, k)) score += 1;
      if (has(hint, k)) score += 2;
    }
    return { niche: n, score };
  }).sort((a, b) => b.score - a.score);
  const [top, second] = scored;
  if (!top.score) return { niche: nicheById('lifestyle'), confidence: 'low', secondary: null };
  const confidence = top.score >= 6 && top.score >= (second?.score || 0) * 1.5 ? 'high' : top.score >= 3 ? 'medium' : 'low';
  return { niche: top.niche, confidence, secondary: second?.score ? second.niche : null };
}
