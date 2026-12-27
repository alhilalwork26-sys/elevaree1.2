/* =========================================================
   PENGATURAN ELEVAREE — satu tempat untuk semua halaman
   Isi bagian bertanda GANTI / CONTOH sebelum website online.
   ========================================================= */
window.ELEVAREE = {
  // Nomor WhatsApp admin, format internasional tanpa + / spasi. Pengunjung dibagi acak ke salah satu admin,
  // dan pengunjung yang sama selalu diarahkan ke admin yang sama.
  waAdmins: [
    '6285813369506', // Admin 1
    '6288298989171', // Admin 2
  ],
  // Isi hanya jika SEMUA chat ingin masuk ke satu nomor saja. Kosong = dibagi ke waAdmins.
  waNumber: '',

  // ---- KONTEN CONTOH ----
  // Testimoni, rating, dan profil guru yang ada sekarang masih contoh, jadi disembunyikan.
  // Ubah ke true HANYA setelah semuanya diganti dengan data asli.
  showSamples: false,

  // ---- KELAS PERCOBAAN ----
  // Setelah waktu 'until' lewat: poster promo, tombol kelas gratis, dan paket Kelas Percobaan di form hilang otomatis.
  // Untuk volume berikutnya, ganti tanggal ini (dan poster di index.html + jadwal hari di js/daftar.js).
  // Vol. 2: 4–6 Januari 2027 (Sen–Rab). poster: false = popup dan bagian poster di beranda disembunyikan.
  // clock: jam mulai kelas percobaan (tetap, peserta tidak bisa memilih jam; kosongkan bila ingin peserta memilih waktu sendiri).
  // blockRepeat: peserta yang sudah mendaftar kelas percobaan sebelum repeatBefore tidak bisa mendaftar lagi (dicek lewat nomor WhatsApp di EIMS).
  trial: { until: '2027-01-06T23:59:59+07:00', poster: true, clock: '19.00', blockRepeat: true, repeatBefore: '2026-12-24T00:00:00+07:00' },

  // URL Web App Google Apps Script (tools/google-sheets-form.gs) agar pendaftar & pesanan tercatat di Google Sheets.
  formEndpoint: '',

  // CRM Elevaree (Supabase). Pendaftar dari semua formulir ikut masuk ke CRM.
  // 'key' adalah kunci PUBLIK (publishable) dan memang aman ada di website; JANGAN pernah isi kunci rahasia (secret / service_role).
  // Selama url atau key kosong, pengiriman ke CRM dilewati.
  crm: {
    url: 'https://xzyuqwcvovbezkuixyys.supabase.co',
    key: 'sb_publishable_ZFVVMaNCD4nl1fmfEXK6Aw_2egj9_hz',
  },

  // ---- COMING SOON ----
  // Program yang belum dibuka (tampil badge "Coming soon" beranimasi; pendaftaran dinonaktifkan).
  // Hapus satu kunci dari daftar ini saat programnya sudah siap dibuka. Kunci: preschool, kids, teens, general, pte, business. (preschool belum punya harga: tampil "Hubungi kami".)
  comingSoon: ['preschool', 'teens', 'general', 'pte', 'business'],

  // ---- DISEMBUNYIKAN ----
  // Program yang disembunyikan dulu dari website: tidak tampil di form pendaftaran, katalog kelas, dan tes level.
  // Halamannya (pte-for-whv.html, business-english.html) tidak ditautkan dan tidak diindeks Google (lihat HIDDEN di tools/seo.py).
  // Untuk menampilkannya lagi: kosongkan daftar ini, kosongkan HIDDEN di tools/seo.py, jalankan `python3 tools/build_programs.py`,
  // lalu pasang lagi kartu, menu, dan footer-nya di index.html (lihat riwayat git "Hide PTE and Business English").
  hidden: ['pte', 'business'],

  // ---- KARIR TUTOR (karir.html) ----
  // Lamaran tutor masuk ke CRM Supabase (blok crm di atas) sebagai lead bertanda 'tutor', dan ke Sheet "Pelamar Tutor" jika formEndpoint diisi.
  // crmWebhook (opsional): URL webhook lain (Make / Zapier / n8n / dll) yang menerima JSON. Kosong = dilewati.
  careers: {
    crmWebhook: '',
    crmSource: 'website-karir',
  },

  // ---- TES LEVEL (tes-level.html) ----
  // Peserta mengisi data diri dulu (jadi data marketing, masuk Sheet "Tes Level"), lalu tes berjalan ketat.
  // Pembatasan di browser hanya pencegah, bukan jaminan mutlak.
  levelTest: {
    strict: true,          // matikan copy/cut/paste/seleksi/klik kanan/cetak & pantau pindah tab
    blockPaste: true,      // false = tempel (paste) diizinkan di kolom data diri
    maxWarnings: 3,        // pindah tab/jendela sebanyak ini -> tes dihentikan
    minutesAdult: 15,      // batas waktu tes dewasa/remaja
    minutesKids: 8,        // batas waktu tes anak
    cooldownHours: 24,     // jeda sebelum perangkat yang sama boleh tes lagi (0 = tanpa jeda; otomatis nonaktif saat formEndpoint kosong / mode demo)
  },

  // ---- HARGA PER GELOMBANG (10 sesi) ----
  // Kids, Teens, General English: 160.000. PTE dan Business: 150.000 (CONTOH, belum final). Pre School belum punya harga: tampil "Hubungi kami".
  prices: {
    kids: 160000,
    teens: 160000,
    general: 160000,
    pte: 150000,
    business: 150000,
    privat: 70000,   // Kelas Privat: per pertemuan (wajib 10 pertemuan = Rp700.000)
  },

  // ---- PROMO HARGA (harga coret) ----
  // Selama promo: harga tampil prices (160.000) dengan harga normal 'was' dicoret. Setelah 'until' lewat, harga otomatis
  // menjadi 'was' dan tampilan coret hilang. Ubah 'until' untuk memperpanjang, atau hapus blok ini untuk mematikan promo.
  // was = harga normal per program. 'privat' = harga PER PERTEMUAN, wajib privatSessions pertemuan (total = harga x pertemuan).
  promo: { until: '2027-02-25T23:59:59+07:00', was: { kids: 185000, teens: 185000, general: 185000, privat: 90000 } },
  privatSessions: 10,

  // ---- GELOMBANG KELAS ----
  // Kelas dibuka tiap tanggal 10 dan 25. Jika jatuh di Sabtu/Minggu, gelombang mulai Senin berikutnya.
  // Setiap gelombang = 10 hari efektif (Senin–Jumat), sekitar 2 minggu. Tanggal dihitung otomatis.
  batches: {
    startDays: [10, 25],
    sessions: 10,            // jumlah sesi (hari efektif) per gelombang
    closeBeforeDays: 3,      // pendaftaran ditutup 3 hari sebelum mulai (H-3)
    show: 4,                 // jumlah gelombang yang ditampilkan di halaman program

    // Penyesuaian satu gelombang, kuncinya tanggal nominal 'YYYY-MM-DD'.
    // start = tanggal mulai pengganti, note = catatan yang tampil di gelombang itu.
    // Mis. 25 Des 2026 libur Natal. (Sesi yang jatuh di hari libur dalam gelombang diganti di hari lain
    // sesuai kesepakatan murid, tutor, dan Elevaree — itu diatur di luar website.)
    overrides: {
      '2026-12-25': { start: '2026-12-28', note: { id: 'Mulai Senin 28 Des karena 25 Des libur Natal.', en: 'Starts Monday 28 Dec because 25 Dec is a public holiday.' } },
    },

    // Jam kelas per program (berlaku untuk setiap gelombang). time: pagi | siang | sore | malam.
    // CONTOH: Kids pagi & malam sesuai kebutuhan (sore anak-anak mengaji); jam persisnya GANTI sesuai kenyataan.
    // Program lain masih contoh. level bersifat opsional.
    slots: {
      kids: [
        { id: 'kids-pagi', time: 'pagi', start: '08:00', end: '09:00', teacher: 'Miss Nadia', capacity: 8 },
        { id: 'kids-malam', time: 'malam', start: '19:30', end: '20:30', teacher: 'Miss Nadia', capacity: 8 },
      ],
      teens: [
        { id: 'teens-sore', time: 'sore', start: '16:00', end: '17:00', teacher: 'Mr. Dani', capacity: 8 },
        { id: 'teens-malam', time: 'malam', start: '19:30', end: '20:30', teacher: 'Mr. Dani', capacity: 8 },
      ],
      general: [
        { id: 'general-pagi', time: 'pagi', start: '08:00', end: '09:00', teacher: 'Mr. Dani', capacity: 8 },
        { id: 'general-malam', time: 'malam', start: '20:00', end: '21:00', teacher: 'Mr. Dani', capacity: 8 },
      ],
      pte: [
        { id: 'pte-pagi', time: 'pagi', start: '09:00', end: '10:30', teacher: 'Mr. Arif', capacity: 8 },
        { id: 'pte-malam', time: 'malam', start: '19:00', end: '20:30', teacher: 'Mr. Arif', capacity: 8 },
      ],
      business: [
        { id: 'business-siang', time: 'siang', start: '12:00', end: '13:00', teacher: 'Miss Laras', capacity: 8 },
        { id: 'business-malam', time: 'malam', start: '19:00', end: '20:00', teacher: 'Miss Laras', capacity: 8 },
      ],
    },

    // Kursi TERISI per gelombang. Kunci = tanggal nominal gelombang, lalu id jam kelas = jumlah terisi.
    // Update angka ini setiap ada pembayaran yang terverifikasi. Tidak ditulis = 0 terisi.
    // Jika terisi >= kapasitas, jam kelas tampil "Penuh". CONTOH angka di bawah.
    booked: {
      '2026-11-10': { 'kids-pagi': 4, 'kids-malam': 6, 'pte-pagi': 6, 'pte-malam': 6, 'teens-sore': 3, 'general-pagi': 7, 'business-siang': 2 },
      '2026-11-25': { 'kids-pagi': 1, 'kids-malam': 2, 'teens-sore': 1, 'pte-pagi': 2, 'general-pagi': 1 },
      '2026-12-10': { 'kids-pagi': 0 },
    },
  },

  // ---- PEMBAYARAN ----
  payment: {
    deadlineHours: 24,     // batas waktu pembayaran setelah pesanan dibuat
    uniqueCode: true,      // tambahkan 3 digit unik di nominal transfer agar mudah dicocokkan
    // Rekening tujuan. GANTI nomor & nama pemilik rekening. Rekening dengan nomor kosong tidak ditampilkan.
    banks: [
      { bank: 'BCA', number: '', holder: '' },
      { bank: 'Mandiri', number: '', holder: '' },
    ],
    // Gambar QRIS statis, mis. 'assets/img/qris.png'. Kosong = tampil pesan "belum dipasang".
    qrisImage: '',
    // Opsional: URL server yang membuat transaksi Midtrans/Xendit dan membalas JSON { "redirect_url": "..." }.
    // Kosong = pembayaran manual (transfer/QRIS + konfirmasi WhatsApp).
    gatewayEndpoint: '',
  },
};

(function (C) {
  var list = C.waAdmins || [];
  if (C.waNumber || !list.length) return;
  var i = -1;
  try { i = parseInt(window.localStorage.getItem('elv-wa-admin'), 10); } catch (e) { /* abaikan */ }
  if (!(i >= 0 && i < list.length)) {
    i = Math.floor(Math.random() * list.length);
    try { window.localStorage.setItem('elv-wa-admin', String(i)); } catch (e) { /* abaikan */ }
  }
  C.waNumber = list[i];
})(window.ELEVAREE);

// Kelas percobaan tutup otomatis setelah ELEVAREE.trial.until
(function () {
  var t = window.ELEVAREE.trial, end = t && t.until ? Date.parse(t.until) : NaN;
  window.ELEVAREE_TRIAL_CLOSED = !isNaN(end) && Date.now() > end;
  if (window.ELEVAREE_TRIAL_CLOSED) document.documentElement.classList.add('trial-closed');
  if (t && t.poster === false) document.documentElement.classList.add('trial-poster-off');
})();

// Konten contoh: tampil hanya jika showSamples true
(function () {
  var C = window.ELEVAREE;
  if (C.showSamples) { document.documentElement.classList.add('show-samples'); return; }
  (function strip(o) {
    if (!o || typeof o !== 'object') return;
    if ('teacher' in o) o.teacher = '';
    Object.keys(o).forEach(function (k) { strip(o[k]); });
  })(C.batches);
})();

/* =========================================================
   GOOGLE ANALYTICS 4 — statistik pengunjung (ID bukan rahasia)
   Tidak aktif di localhost, di halaman admin, atau bila browser mengirim Do Not Track.
   Kosongkan analytics.id untuk mematikannya.
   ========================================================= */
window.ELEVAREE.analytics = { id: 'G-BEXWJQSFT5' };
window.elvTrack = function () {}; // diganti di bawah bila Analytics aktif
(function () {
  var id = (window.ELEVAREE.analytics || {}).id;
  var host = location.hostname;
  if (!id || host === 'localhost' || host === '127.0.0.1' || /(^|\/)admin\.html$/.test(location.pathname) || navigator.doNotTrack === '1') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true });
  var sc = document.createElement('script');
  sc.async = true;
  sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(sc);
  window.elvTrack = function (name, params) { try { window.gtag('event', name, params || {}); } catch (e) {} };
  // klik penting: daftar / kelas percobaan, dan WhatsApp
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a, button') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.matches('[data-wa], .wa-fab, .wa-pop *') || /wa\.me|api\.whatsapp/.test(href)) { window.elvTrack('klik_whatsapp', { halaman: location.pathname }); return; }
    if (/daftar\.html/.test(href) || a.hasAttribute('data-trial')) {
      window.elvTrack('klik_daftar', { halaman: location.pathname, paket: /paket=(\w+)/.test(href) ? RegExp.$1 : '' });
    }
  }, true);
})();

/* Promo harga: aktif sampai promo.until; sesudahnya harga otomatis naik ke harga normal dan coretan hilang. */
(function () {
  var C = window.ELEVAREE, P = C.promo;
  C.promoFor = function () { return null; };
  if (!P || !P.was) return;
  var end = Date.parse(P.until || '');
  if (end && Date.now() > end) { // promo selesai
    Object.keys(P.was).forEach(function (k) { if (C.prices && C.prices[k]) C.prices[k] = P.was[k]; });
    C.promo = null;
    return;
  }
  C.promoFor = function (key) {
    var was = C.promo && C.promo.was[key];
    if (!was || !C.prices[key] || C.prices[key] >= was) return null;
    var lang = document.documentElement.lang === 'en' ? 'en-GB' : 'id-ID';
    var until = end ? new Date(end).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }) : '';
    return { was: was, save: was - C.prices[key], until: until };
  };
})();
