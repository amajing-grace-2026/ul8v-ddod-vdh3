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
  boosterKali: [1.5, 2, 3],           // pilihan acak pengali pendapatan (bukan untuk ?tune)
  bonusModal: [25000, 50000, 100000], // pilihan acak tambahan modal (bukan untuk ?tune)

  // --- kamera ---
  zoomMin: 0.8,              // [0.5, 1]
  zoomMaks: 2.5,             // [1, 4]

  // --- tahap usaha (bukan untuk ?tune: daftar) ---
  tahap: [
    { id: 'gerobak', nama: 'Gerobak',     antre: 2, datangTiap: 6,   hargaKali: 1.0,  sewa: 5000,   biaya: 0 },
    { id: 'warung',  nama: 'Warung',      antre: 3, datangTiap: 4.5, hargaKali: 1.1,  sewa: 20000,  biaya: 350000 },
    { id: 'kedai',   nama: 'Kedai Kopi',  antre: 4, datangTiap: 3.3, hargaKali: 1.25, sewa: 50000,  biaya: 1600000 },
    { id: 'kafe',    nama: 'Kafe',        antre: 5, datangTiap: 2.6, hargaKali: 1.5,  sewa: 110000, biaya: 5500000 }
  ],

  // --- bahan (urutan = tombol 1..7) ---
  bahan: [
    { id: 'kopi',   nama: 'Kopi',   warna: '#6b4226' },
    { id: 'teh',    nama: 'Teh',    warna: '#b5651d' },
    { id: 'gula',   nama: 'Gula',   warna: '#e8e2d0' },
    { id: 'susu',   nama: 'Susu',   warna: '#fdf6e3' },
    { id: 'es',     nama: 'Es',     warna: '#9fd8ff', butuh: 'kulkas' },
    { id: 'aren',   nama: 'Aren',   warna: '#8a5a2b', butuh: 'menu:aren' },
    { id: 'coklat', nama: 'Coklat', warna: '#4a2c1a', butuh: 'menu:coklat' }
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
    { id: 'coklatkopi',nama: 'Es Coklat Kopi', resep: ['kopi', 'coklat', 'susu', 'es'],harga: 18000, biaya: 900000, butuh: 'menu:coklat', tahapMin: 'kafe' }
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
  hafalSetelah: 3             // resep disembunyikan setelah menu disajikan sekian kali [1, 20]
};
