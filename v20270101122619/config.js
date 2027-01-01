// Semua angka tuning Warung Kopi Naik Kelas. Buka game dengan ?tune untuk menggeser angka utama.
// Uang dalam rupiah, waktu dalam detik.
window.CONFIG = {
  // --- hari ---
  hariDetik: 180,            // panjang satu hari buka [60, 600]
  jumlahHari: 30,            // panjang kampanye [5, 60]
  uangAwal: 20000,           // modal awal [0, 200000]
  reputasiAwal: 50,          // 0..100 [0, 100]

  // --- pelanggan ---
  sabarDasar: 16,            // detik kesabaran pelanggan [8, 60]
  sabarSpeakerKali: 1.25,    // pengali sabar bila punya speaker [1, 2]
  datangAcak: 0.35,          // variasi jeda datang (0 = teratur) [0, 0.9]
  modalPersen: 0.3,          // modal bahan per gelas terjual (pecahan harga) [0, 0.8]
  bahanTerbuang: 700,        // rugi per bahan saat salah racik/buang [0, 3000]
  tipMaks: 0.35,             // tip maksimum (pecahan harga) saat dilayani sangat cepat [0, 1]

  // --- reputasi ---
  repDilayani: 1,            // [0, 5]
  repCepat: 1,               // tambahan bila sisa sabar > 60% [0, 5]
  repPergi: 4,               // hukuman pelanggan pergi [0, 15]
  repSalah: 1,               // hukuman salah sajikan [0, 10]
  repBatal: 1,               // hukuman pelanggan batal datang karena antrean penuh [0, 10]
  repPengaruhDatang: 0.6,    // reputasi 0 -> datang x1.3 lebih jarang, 100 -> x0.7 [0, 1]

  // --- barista ---
  baristaTiap: 7,            // detik per pelanggan dilayani barista [2, 20]
  baristaMahirTiap: 4.5,     // [1.5, 15]
  baristaGaji: 35000,        // per hari [0, 150000]
  baristaMaksBahan: 2,       // barista hanya bisa menu dengan bahan sebanyak ini [1, 4]
  baristaMahirMaksBahan: 3,  // [1, 4]

  // --- bangkrut ---
  nunggakMaks: 3,            // kali tidak bisa bayar sewa sebelum bangkrut [1, 10]

  // --- bos besar & video berhadiah ---
  bosMulaiHari: 2,           // bos besar mulai mampir sejak hari ke- [1, 30]
  bosPeluang: 0.7,           // peluang bos mampir dalam satu hari [0, 1]
  bosTunggu: 25,             // detik bos menunggu diketuk sebelum pergi [5, 60]
  boosterDetik: 60,          // lama booster pendapatan (detik waktu game) [10, 180]
  peluangBooster: 0.6,       // peluang tawaran booster (sisanya tawaran modal) [0, 1]
  iklanContohDetik: 15,      // panjang video contoh selama belum ada jaringan iklan [3, 30]

  // --- musik latar (game/musik/*.mp3) ---
  musikKeras: 0.25,          // penguatan berkas lagu terhadap efek suara [0.1, 1]
  musikPudarDetik: 1.2,      // lama lagu masuk/keluar saat berganti [0, 5]

  // --- iklan selingan sebelum hari baru dibuka (promosi Amajing Portal) ---
  selinganMulaiHari: 3,      // pertama kali tayang sebelum hari ke- [2, 30]
  selinganTiapHari: 3,       // lalu tiap sekian hari; 0 = tidak pernah [0, 10]
  selinganMinDetik: 15,      // setelah ini tombol lanjut bisa ditekan [5, 30]
  selinganMaksDetik: 30,     // setelah ini lanjut sendiri [15, 60]
  bannerDetik: 5,            // lama tiap banner [3, 15]

  // --- penjual mengantar pesanan (tampilan 3D) ---
  antarLaju: 9,              // meter per detik saat lari mengantar [4, 16]
  antarPulangLaju: 6.5,      // meter per detik saat kembali [3, 16]
  antarSerahDetik: 0.38,     // lama menyerahkan gelas [0.1, 1.5]
  antarTahanMaks: 2.2,       // tamu paling lama menunggu gelasnya sampai [0.5, 4]
  boosterKali: [1.5, 2, 3],           // pilihan acak pengali pendapatan (bukan untuk ?tune)
  bonusModal: [25000, 50000, 100000], // pilihan acak tambahan modal (bukan untuk ?tune)

  // --- kamera ---
  zoomMin: 0.7,              // [0.5, 1]
  zoomMaks: 2.5,             // [1, 4]

  // --- tahap usaha (bukan untuk ?tune: daftar) ---
  tahap: [
    { id: 'gerobak', nama: 'Gerobak',     antre: 2, datangTiap: 6,   hargaKali: 1.0,  sewa: 5000,   biaya: 0 },
    { id: 'warung',  nama: 'Warung',      antre: 3, datangTiap: 4.5, hargaKali: 1.1,  sewa: 20000,  biaya: 350000 },
    { id: 'kedai',   nama: 'Kedai Kopi',  antre: 4, datangTiap: 3.3, hargaKali: 1.25, sewa: 50000,  biaya: 1600000 },
    { id: 'kafe',    nama: 'Kafe (Ruko)', antre: 5, datangTiap: 2.6, hargaKali: 1.5,  sewa: 200000, biaya: 5500000 }
  ],

  // --- bahan: kelompok minuman = tombol 1..7, makanan = tombol 1..7 di tab Makanan ---
  // beli = harga per porsi stok di kafe; basi = pecahan stok yang rusak tiap malam (kafe)
  bahan: [
    { id: 'kopi',   nama: 'Kopi',   warna: '#6b4226', beli: 1500, basi: 0 },
    { id: 'teh',    nama: 'Teh',    warna: '#b5651d', beli: 800, basi: 0 },
    { id: 'gula',   nama: 'Gula',   warna: '#e8e2d0', beli: 300, basi: 0 },
    { id: 'susu',   nama: 'Susu',   warna: '#fdf6e3', beli: 1500, basi: 0.3 },
    { id: 'es',     nama: 'Es',     warna: '#9fd8ff', butuh: 'kulkas', tanpaStok: true },
    { id: 'aren',   nama: 'Aren',   warna: '#8a5a2b', butuh: 'menu:aren', beli: 2000, basi: 0.05 },
    { id: 'coklat', nama: 'Coklat', warna: '#4a2c1a', butuh: 'menu:coklat', beli: 2000, basi: 0 },
    { id: 'roti',   nama: 'Roti',   warna: '#e3b46a', butuh: 'dapur', makanan: true, beli: 2000, basi: 0.25 },
    { id: 'telur',  nama: 'Telur',  warna: '#f6e7b0', butuh: 'dapur', makanan: true, beli: 2000, basi: 0.1 },
    { id: 'pisang', nama: 'Pisang', warna: '#f1d04b', butuh: 'dapur', makanan: true, beli: 1500, basi: 0.35 },
    { id: 'keju',   nama: 'Keju',   warna: '#f7a928', butuh: 'dapur', makanan: true, beli: 3000, basi: 0.05 },
    { id: 'mie',    nama: 'Mie',    warna: '#d9b36c', butuh: 'dapur', makanan: true, beli: 2500, basi: 0 },
    { id: 'meses',  nama: 'Meses',  warna: '#5a3420', butuh: 'dapur', makanan: true, beli: 1000, basi: 0 },
    { id: 'cabai',  nama: 'Cabai',  warna: '#d33b2c', butuh: 'dapur', makanan: true, beli: 500, basi: 0.15 }
  ],

  // --- menu: resep = daftar bahan (urutan bebas) ---
  menu: [
    { id: 'kopihitam', nama: 'Kopi Hitam',     resep: ['kopi', 'gula'],                harga: 5000,  biaya: 0 },
    { id: 'tehmanis',  nama: 'Teh Manis',      resep: ['teh', 'gula'],                 harga: 4000,  biaya: 0 },
    { id: 'kopisusu',  nama: 'Kopi Susu',      resep: ['kopi', 'susu', 'gula'],        harga: 7000,  biaya: 40000 },
    { id: 'esteh',     nama: 'Es Teh',         resep: ['teh', 'gula', 'es'],           harga: 5000,  biaya: 30000,  butuh: 'kulkas' },
    { id: 'eskopisusu',nama: 'Es Kopi Susu',   resep: ['kopi', 'susu', 'es'],          harga: 10000, biaya: 150000, butuh: 'kulkas' },
    { id: 'coklat',    nama: 'Coklat Panas',   resep: ['coklat', 'susu', 'gula'],      harga: 11000, biaya: 250000 },
    { id: 'aren',      nama: 'Es Kopi Aren',   resep: ['kopi', 'susu', 'aren', 'es'],  harga: 15000, biaya: 450000, butuh: 'kulkas', tahapMin: 'kedai' },
    { id: 'coklatkopi',nama: 'Es Coklat Kopi', resep: ['kopi', 'coklat', 'susu', 'es'],harga: 18000, biaya: 900000, butuh: 'menu:coklat', tahapMin: 'kafe' },
    // makanan: tersembunyi, ditemukan lewat dapur eksperimen (harga juga dikali harga tahap)
    { id: 'rotimeses',   nama: 'Roti Bakar Meses',   resep: ['roti', 'meses'],          harga: 8000,  makanan: true, petunjuk: 'Sarapan manis: roti dipanggang lalu ditaburi cokelat.' },
    { id: 'rotikeju',    nama: 'Roti Bakar Keju',    resep: ['roti', 'keju'],           harga: 9000,  makanan: true, petunjuk: 'Roti panggang yang asin gurih, taburannya kuning.' },
    { id: 'rotitelur',   nama: 'Roti Telur',         resep: ['roti', 'telur'],          harga: 9000,  makanan: true, petunjuk: 'Roti dengan isian yang biasa digoreng mata sapi.' },
    { id: 'piscok',      nama: 'Pisang Coklat',      resep: ['pisang', 'meses'],        harga: 9000,  makanan: true, petunjuk: 'Buah kuning manis berbalut cokelat.' },
    { id: 'pisangkeju',  nama: 'Pisang Keju',        resep: ['pisang', 'keju'],         harga: 10000, makanan: true, petunjuk: 'Buah kuning hangat dengan parutan yang asin.' },
    { id: 'mietelur',    nama: 'Mie Telur',          resep: ['mie', 'telur'],           harga: 10000, makanan: true, petunjuk: 'Makanan berkuah anak kos, ditambah protein bulat.' },
    { id: 'miepedas',    nama: 'Mie Pedas Telur',    resep: ['mie', 'telur', 'cabai'],  harga: 12000, makanan: true, petunjuk: 'Mie telur untuk yang suka kepedasan.' },
    { id: 'rotispesial', nama: 'Roti Bakar Spesial', resep: ['roti', 'meses', 'keju'],  harga: 13000, makanan: true, petunjuk: 'Roti dengan dua taburan sekaligus: manis dan asin.' },
    { id: 'pisangspesial', nama: 'Pisang Bakar Spesial', resep: ['pisang', 'meses', 'keju'], harga: 12000, makanan: true, petunjuk: 'Buah kuning dengan cokelat dan keju sekaligus.' }
  ],

  // --- upgrade sekali beli ---
  upgrade: [
    { id: 'kulkas',  nama: 'Kulkas Mini',     ket: 'Bahan es terbuka',                         biaya: 120000 },
    { id: 'payung',  nama: 'Tenda & Payung',  ket: 'Hujan tidak mengurangi pelanggan',         biaya: 80000 },
    { id: 'meja1',   nama: 'Kursi Tambahan',  ket: 'Antrean +1',                               biaya: 150000 },
    { id: 'speaker', nama: 'Speaker Musik',   ket: 'Pelanggan lebih sabar',                    biaya: 200000 },
    { id: 'barista', nama: 'Rekrut Barista',  ket: 'Melayani menu 2 bahan otomatis tiap 7 dtk (gaji harian)', biaya: 150000 },
    { id: 'genset',  nama: 'Genset',          ket: 'Mati lampu tidak mematikan kulkas',        biaya: 250000 },
    { id: 'neon',    nama: 'Papan Nama Neon', ket: 'Pelanggan datang 15% lebih sering',        biaya: 350000 },
    { id: 'meja2',   nama: 'Teras Duduk',     ket: 'Antrean +1 lagi',                          biaya: 600000, butuh: 'meja1' },
    { id: 'mahir',   nama: 'Barista Mahir',   ket: 'Barista tiap 4,5 dtk & bisa menu 3 bahan',            biaya: 700000, butuh: 'barista' }
  ],
  neonKali: 0.85,             // pengali jeda datang dengan papan neon [0.5, 1]

  // --- kejadian harian ---
  kejadian: [
    { id: 'biasa',   nama: 'Hari biasa',     ket: 'Semoga ramai!',                                   datangKali: 1,    sabarKali: 1,   bobot: 5 },
    { id: 'hujan',   nama: 'Hujan',          ket: 'Pelanggan berkurang (kecuali punya tenda). Minuman panas laris.', datangKali: 1.4, sabarKali: 1, bobot: 3 },
    { id: 'gajian',  nama: 'Gajian',         ket: 'Orang-orang habis gajian, ramai!',                datangKali: 0.65, sabarKali: 1,   bobot: 2 },
    { id: 'matilampu', nama: 'Mati lampu',   ket: 'Kulkas mati: menu es tidak bisa (kecuali punya genset).', datangKali: 1, sabarKali: 1, bobot: 2 },
    { id: 'bazar',   nama: 'Bazar kampung',  ket: 'Ramai sekali, tapi semua terburu-buru.',          datangKali: 0.55, sabarKali: 0.75, bobot: 1 },
    { id: 'rombongan', nama: 'Rombongan',    ket: 'Rombongan pesepeda mampir di tengah hari.',       datangKali: 1,    sabarKali: 1,   bobot: 2 }
  ],
  rombonganJumlah: 4,         // pelanggan sekaligus saat rombongan [2, 8]
  hafalSetelah: 3,            // resep disembunyikan setelah menu disajikan sekian kali [1, 20]

  // ===== PELANGGAN TETAP: datang berkala, pesan menu favorit, makin akrab makin royal (bukan untuk ?tune) =====
  langganan: {
    perHari: [1, 2],            // jumlah pelanggan tetap yang mampir per hari (min, maks)
    tipKali: 2,                 // tip pelanggan tetap dikali ini
    sabarKali: 1.3,             // pelanggan tetap lebih sabar
    hadiahLevel: { 3: 30000, 5: 100000 },   // hadiah uang saat keakraban mencapai level ini (dikali 1 + tahap)
    orang: [
      { id: 'rt', nama: 'Pak RT', favorit: ['kopihitam', 'kopisusu'], rupa: { kulit: '#c68642', rambut: 'peci', wr: '#1a1a1a', kain: '#1a1a1a', celana: '#3b3f4f', baju: '#f2efe9' },
        cerita: ['Mampir sebelum keliling kampung.', 'Kopimu jadi bahan obrolan di pos ronda.', 'Pak RT mengajak warga ngopi di tempatmu. (hadiah)', 'Katanya kopimu yang terenak se-RW.', 'Pak RT memasang namamu di papan pengumuman kampung. (hadiah)'] },
      { id: 'rina', nama: 'Mbak Rina', favorit: ['esteh', 'tehmanis'], rupa: { kulit: '#f1c27d', rambut: 'panjang', wr: '#2b2018', kain: '#c27ba0', celana: '#2f4a6b', baju: '#c27ba0' },
        cerita: ['Anak kos yang selalu buru-buru.', 'Sekarang dia mengerjakan tugas sambil nongkrong di sini.', 'Teman-teman kosnya ikut berlangganan. (hadiah)', 'Dia menggambar warungmu di bukunya.', 'Mbak Rina lulus dan mentraktir semua temannya di sini. (hadiah)'] },
      { id: 'bayu', nama: 'Mas Bayu', favorit: ['kopisusu', 'eskopisusu'], rupa: { kulit: '#a86b3c', rambut: 'pendek', wr: '#1a1a1a', kain: '#6aa84f', celana: '#2b2b2b', baju: '#6aa84f' },
        cerita: ['Tukang ojek yang mangkal di ujung jalan.', 'Penumpangnya sering dia ajak mampir.', 'Mas Bayu jadi "duta" warungmu di grup ojek. (hadiah)', 'Hujan-hujan pun tetap mampir.', 'Semua ojek di kampung sekarang langganan. (hadiah)'] },
      { id: 'lastri', nama: 'Bu Guru Lastri', favorit: ['tehmanis', 'coklat'], rupa: { kulit: '#e0ac69', rambut: 'hijab', wr: '#2b2018', kain: '#45818e', celana: '#5a4a3a', baju: '#e8dccb' },
        cerita: ['Mampir sepulang mengajar.', 'Murid-muridnya dia beri contoh: "lihat, usaha kecil bisa besar".', 'Rapat guru kini diadakan di tempatmu. (hadiah)', 'Dia memuji kerapianmu melayani.', 'Bu Lastri mengajak muridnya kunjungan belajar usaha ke sini. (hadiah)'] },
      { id: 'dika', nama: 'Dika', favorit: ['eskopisusu', 'aren'], rupa: { kulit: '#e0ac69', rambut: 'topi', wr: '#1a1a1a', kain: '#e69138', celana: '#3b3f4f', baju: '#2b2b2b' },
        cerita: ['Mahasiswa yang suka begadang.', 'Laptopnya sering menumpang listrik di sini.', 'Dia mengunggah kopimu ke media sosial. (hadiah)', 'Teman satu angkatannya ikut datang.', 'Dika membuat ulasan video tentang warungmu. (hadiah)'] },
      { id: 'harjo', nama: 'Mbah Harjo', favorit: ['kopihitam', 'tehmanis'], rupa: { kulit: '#8d5524', rambut: 'peci', wr: '#cfcfcf', kain: '#1a1a1a', celana: '#5a4a3a', baju: '#8a5a2b' },
        cerita: ['Pensiunan yang suka cerita masa muda.', 'Katanya kopimu mengingatkan pada warung zaman dulu.', 'Mbah Harjo membagikan resep rahasia keluarganya. (hadiah)', 'Dia mengajari cara menyeduh yang benar.', 'Mbah Harjo menitipkan cerita kampung untuk anak cucu. (hadiah)'] }
    ]
  },

  // ===== MISI HARIAN: 3 misi tiap hari, angka per tahap [gerobak, warung, kedai, kafe] (bukan untuk ?tune) =====
  misi: {
    jumlah: 3,
    hadiah: [6000, 15000, 40000, 100000],       // uang per misi selesai
    repHadiah: 2,                                // reputasi per misi selesai
    saji: [15, 25, 35, 45],                      // sajikan N pesanan
    menu: [5, 6, 8, 8],                          // sajikan N menu tertentu
    tip: [8000, 20000, 45000, 90000],            // kumpulkan tip
    cepat: [8, 12, 16, 20],                      // layani N tamu sebelum kesabaran turun 40%
    untung: [30000, 100000, 250000, 400000],     // untung sehari
    makanan: [0, 0, 0, 10],                      // (kafe + dapur) sajikan N makanan
    bersihMin: 10                                // misi "hari sempurna": minimal N pesanan, tanpa tamu pergi & salah saji
  },
  efek: { koinMs: 620, konfeti: 36, komentarPeluang: 0.4, panduPesanan: 3 }, // animasi layar, celetukan pembeli, panduan hari 1
  // ===== SKOR & PAPAN (bukan untuk ?tune) =====
  skor: { saji: 10, barista: 4, cepat: 5, kombo: 12, latte: 25, misi: 40, pergi: 15, salah: 10,   // poin per kejadian dalam satu hari
    tahapKali: [1, 1.1, 1.2, 1.3], repDasar: 0.8, ng: 0.05,       // pengali: tahap usaha, reputasi (0.8 di rep 0, 1.0 di rep 50, 1.2 di rep 100), New Game+
    terbaik: { minggu: 10, bulan: 30, tahun: 100 },              // papan = jumlah N hari terbaik dalam periode itu
    target: [{ nama: 'Perunggu', skor: 2500, koin: 10 }, { nama: 'Perak', skor: 8000, koin: 20 }, { nama: 'Emas', skor: 18000, koin: 40 }] }, // target mingguan -> koin Amajing
  papanUrl: '',               // alamat Apps Script papan skor online; kosong = papan hanya di perangkat ini (papan-server/PANDUAN.md)
  hadiahElus: 1000,           // uang dari mengelus hewan, sekali tiap hari permainan, dikali (1 + tahap) [0, 10000]
  capaianHadiah: 10000,       // uang sekali saat pencapaian terbuka (bila sedang bermain) [0, 100000]

  // ===== KOMBO SAJI CEPAT =====
  komboJeda: 8,               // detik maksimal antar sajian agar kombo tidak putus [3, 20]
  komboPerLevel: 3,           // tiap N kombo, pengali tip naik [1, 10]
  komboTipNaik: 0.25,         // kenaikan pengali tip per level [0, 2]
  komboTipMaks: 2,            // pengali tip maksimum [1, 6]

  // ===== BONUS MASUK HARIAN (tanggal sungguhan) =====
  bonusHarian: [10000, 15000, 20000, 30000, 40000, 60000, 100000], // hari beruntun 1..7, lalu berulang; dikali (1 + tahap) saat masuk (bukan untuk ?tune)
  bonusHarianRep: 5,          // reputasi tambahan di hari ke-7 [0, 20]

  // ===== NEW GAME+ (terbuka setelah tamat tanpa bangkrut) =====
  ngMaks: 5,                  // level NG+ tertinggi [1, 10]
  ngModal: 50000,             // modal awal tambahan per level [0, 500000]
  ngHarga: 0.05,              // harga jual +5% per level [0, 0.3]
  ngSabar: 0.06,              // tamu 6% kurang sabar per level [0, 0.2]

  // ===== TAMU VIP + MINI-GAME LATTE ART (bukan untuk ?tune) =====
  latte: { tahapMin: 2, menu: 'kopisusu', perHari: [1, 2], sabarKali: 1.6, tipKali: [1, 2, 3, 5], repPerBintang: 1,
    kecepatan: [0.9, 1.25, 1.6], zona: [0.24, 0.18, 0.13] },  // kecepatan = bolak-balik per detik; zona = lebar zona emas (pecahan bar)

  // ===== EVENT MUSIMAN (tanggal sungguhan; uji dengan ?event=ramadan|merdeka|akhirtahun) (bukan untuk ?tune) =====
  event: [
    { id: 'ramadan', nama: 'Ramadan', ket: 'Siang sepi, sore ramai menjelang berbuka. Es Teh Takjil laris!', menu: 'esteh', namaMenu: 'Es Teh Takjil', hargaNaik: 0.3, bobotMenu: 3,
      tanggal: [['2026-02-18', '2026-03-19'], ['2027-02-08', '2027-03-09'], ['2028-01-28', '2028-02-26'], ['2029-01-16', '2029-02-14']], siangKali: 1.6, soreKali: 0.6, soreMulai: 0.62 },
    { id: 'merdeka', nama: 'Agustusan', ket: 'Kampung meriah menyambut 17 Agustus. Pengunjung bertambah!', menu: 'kopisusu', namaMenu: 'Kopi Susu Merdeka', hargaNaik: 0.2, bobotMenu: 3,
      tahunan: ['08-10', '08-20'], datangKali: 0.85 },
    { id: 'akhirtahun', nama: 'Akhir Tahun', ket: 'Musim hujan dan libur panjang. Minuman cokelat hangat dicari!', menu: 'coklat', namaMenu: 'Coklat Akhir Tahun', hargaNaik: 0.25, bobotMenu: 3,
      tahunan: ['12-20', '01-03'], hujanBobot: 3 }
  ],

  // ===== PEMILIK WARUNG: dipilih saat Mulai baru, masing-masing satu kelebihan =====
  // efek: harga (x harga jual), datang (x frekuensi tamu), sabar (x kesabaran), bahan (x modal/harga stok), sewa (x sewa)
  pemilik: [
    { id: 'joko', nama: 'Pak Joko', julukan: 'Mantan barista hotel', buff: 'Harga jual +10%', efek: { harga: 1.1 },
      cerita: 'Dua puluh tahun meracik kopi di hotel, kini ingin punya usaha sendiri.', rupa: { kulit: '#c68642', rambut: 'peci', wr: '#1a1a1a', kain: '#1a1a1a', celana: '#3b3f4f', baju: '#6aa84f' } },
    { id: 'sari', nama: 'Mbak Sari', julukan: 'Selebgram kampung', buff: 'Pengunjung +10%', efek: { datang: 1.1 },
      cerita: 'Pengikutnya banyak. Sekali unggah foto, orang-orang berdatangan.', rupa: { kulit: '#e0ac69', rambut: 'hijab', wr: '#2b2018', kain: '#c27ba0', celana: '#2f4a6b', baju: '#f1c232' } },
    { id: 'ucok', nama: 'Bang Ucok', julukan: 'Si paling ramah', buff: 'Tamu 20% lebih sabar', efek: { sabar: 1.2 },
      cerita: 'Suka mengobrol dengan siapa saja. Tamu betah menunggu sambil bercerita.', rupa: { kulit: '#a86b3c', rambut: 'pendek', wr: '#1a1a1a', kain: '#e0533d', celana: '#2b2b2b', baju: '#e0533d' } },
    { id: 'tini', nama: 'Bu Tini', julukan: 'Juragan hemat', buff: 'Modal & stok bahan 20% lebih murah', efek: { bahan: 0.8 },
      cerita: 'Kenal semua pedagang di pasar. Selalu dapat harga grosir.', rupa: { kulit: '#f1c27d', rambut: 'hijab', wr: '#2b2018', kain: '#45818e', celana: '#5a4a3a', baju: '#8e7cc3' } },
    { id: 'dimas', nama: 'Mas Dimas', julukan: 'Jago lobi', buff: 'Sewa 25% lebih murah', efek: { sewa: 0.75 },
      cerita: 'Pandai bernegosiasi. Pemilik lapak dan ruko selalu memberi potongan.', rupa: { kulit: '#e0ac69', rambut: 'topi', wr: '#1a1a1a', kain: '#3d7fe0', celana: '#3b3f4f', baju: '#f2efe9' } }
  ],

  // ===== BABAK 2: KAFE DI RUKO =====
  kafeAntreDasar: 2,          // antrean kafe = dasar + level meja - meja kotor [1, 5]
  kafeAntreMaks: 7,           // [3, 7]
  mejaBiaya: [0, 0, 450000, 900000, 1600000, 2600000],    // biaya naik KE level 1..5 (level 1 didapat saat pindah)
  dekorBiaya: [0, 300000, 650000, 1200000, 2000000, 3200000],
  dekorDatang: 0.07,          // tiap level dekorasi: pelanggan datang 7% lebih sering [0, 0.2]
  dekorTip: 0.04,             // tiap level dekorasi: tip +4% [0, 0.2]
  dapurBiaya: 500000,         // membuka dapur: bahan makanan & eksperimen [0, 3000000]
  makananPeluang: 0.4,        // peluang pelanggan pesan makanan (bila ada menu makanan) [0, 1]
  duduKafePeluang: 0.7,       // peluang pelanggan kafe duduk dulu (meja jadi kotor) [0, 1]
  repSalahSaji: 3,            // salah menyajikan ke tamu [0, 15]
  salahSajiSabar: 0.3,        // pecahan kesabaran tamu yang hilang saat salah saji [0, 1]
  repHabis: 0.5,              // tamu kecewa karena bahan habis [0, 10]
  tanpaKasirSabar: 0.8,       // tanpa kasir tamu harus menunggu bayar: sabar x0.8 [0.3, 1]
  kasirBocor: 0.015,          // kas hilang per poin ketelitian kasir di bawah 5 [0, 0.05]
  baristaKafeDasar: 9,        // detik dasar barista kafe; dibagi (0.5 + 0.2 x cepat) [3, 20]
  pelayanBersihDasar: 7,      // detik dasar pelayan membersihkan satu meja [2, 20]
  stafSalahPerPoin: 0.04,     // peluang barista salah racik per poin ketelitian di bawah 5 [0, 0.15]
  legendaRep: 90,             // syarat "Kafe Legendaris": reputasi [50, 100]
  legendaUntung: 800000,      // ... dan untung satu hari [100000, 5000000]
  legendaDekor: 3,            // ... dan dekorasi minimal level ini [0, 5]
  repKafeKali: 0.12,          // di kafe reputasi naik lebih lambat per tamu (tamu jauh lebih banyak) [0.05, 1]
  repBatalKafe: 0.25,         // di kafe hukuman tamu batal (antrean penuh) dikali ini [0, 1]
  repPergiKafe: 0.4,          // di kafe hukuman tamu pergi karena lama dikali ini [0, 1]
  stokAwal: 30,               // hadiah stok pindahan per bahan minuman yang sudah dipakai [0, 80]
  staf: {                     // gaji dasar per hari; gaji kandidat = dasar x (0.5 + 0.05 x total nilai) x variasi (bukan untuk ?tune)
    kasir:   { nama: 'Kasir',   gaji: 50000, efek: 'Cepat & Ramah: tamu lebih sabar. Teliti: kas tidak bocor.' },
    barista: { nama: 'Barista', gaji: 80000, efek: 'Cepat: lebih sering membuat minuman. Teliti: jarang salah racik.' },
    pelayan: { nama: 'Pelayan', gaji: 40000, efek: 'Cepat: meja kotor cepat bersih. Ramah: tip lebih besar.' }
  },
  namaStaf: ['Andi', 'Sari', 'Budi', 'Rina', 'Dedi', 'Wulan', 'Agus', 'Tika', 'Rizky', 'Nisa', 'Fajar', 'Dewi', 'Yoga', 'Lia', 'Hendra', 'Putri', 'Bayu', 'Mega'],
  iklan: [                    // kali = pengali kedatangan per hari kampanye (bukan untuk ?tune)
    { id: 'brosur', nama: 'Brosur', biaya: 75000, kali: [1.15], ket: 'Disebar di sekitar kampung. Murah, efek kecil, 1 hari.' },
    { id: 'koran', nama: 'Iklan koran lokal', biaya: 250000, kali: [1.35, 1.2, 1.1], ket: '3 hari, efek menurun tiap hari.' },
    { id: 'influencer', nama: 'Influencer', biaya: 700000, kali: [1.9, 1.4], gagalPeluang: 0.4, kaliGagal: [1.1, 1.0], ket: '2 hari. Bisa viral, bisa sepi. Untung-untungan.' },
    { id: 'promo', nama: 'Promo diskon 20%', biaya: 0, kali: [1.6], diskon: 0.2, ket: '1 hari. Sangat ramai, tapi semua harga turun 20%.' }
  ]
};
