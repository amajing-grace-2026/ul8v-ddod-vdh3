// Pesan malam per hari (teks cerita, bukan angka tuning). Hari tanpa entri memakai TIPS.
window.CERITA = {
  1: { dari: 'Ibu', teks: 'Nak, gerobak Bapak sudah dibersihkan? Ibu doakan laris seperti dulu. Jangan lupa makan.' },
  2: { dari: 'Bu Ratmi', teks: 'Saya izinkan gerobakmu mangkal di depan toko saya. Sewa lima ribu sehari, bayar tiap malam ya.' },
  3: { dari: 'Dinda', teks: '{sapa}, kopi susunya enak! Besok saya ajak teman satu kos. Tapi bikin yang dingin juga dong, panas banget di kampus.' },
  4: { dari: 'Mas Bayu', teks: 'Habis narik ojek kehujanan, kopi hitammu paling pas. Kalau ada tenda saya bisa neduh sambil ngopi.' },
  5: { dari: 'Bu Ratmi', teks: 'Gerobakmu ramai juga. Kalau kamu sanggup, kios kosong sebelah bisa kamu sewa jadi warung.' },
  7: { dari: 'Ibu', teks: 'Adikmu cerita, katanya kamu pulang malam terus. Capek boleh, tapi jangan menyerah ya.' },
  9: { dari: 'Pak Darto', teks: 'Saya buka kafe waralaba di seberang minggu depan. Kopi sachet tidak akan bisa bersaing, Dik.' },
  11: { dari: 'Dinda', teks: 'Teman-teman kos sekarang nongkrongnya di sini, bukan di kafe seberang. Musiknya enak kalau ada speaker, hehe.' },
  13: { dari: 'Mas Bayu', teks: 'Penumpang saya tanya, warung kopi yang enak di mana. Saya sebut warungmu. Komisi kopi gratis ya!' },
  15: { dari: 'Ibu', teks: 'Setengah jalan. Ibu lihat fotomu di grup RT, warungnya makin bagus. Bapak pasti bangga.' },
  17: { dari: 'Pak Darto', teks: 'Pelanggan saya bilang es kopi aren di tempatmu lebih manusiawi harganya. Hmm.' },
  19: { dari: 'Bu Ratmi', teks: 'Kalau mau jadi kafe, kamu butuh tempat lebih besar. Ruko ujung jalan mau dikontrakkan.' },
  21: { dari: 'Dinda', teks: 'Saya sidang skripsi minggu depan! Nanti syukurannya di warungmu ya, {sapa}.' },
  23: { dari: 'Mas Bayu', teks: 'Hujan terus belakangan ini. Untung ada tempat neduh yang kopinya hangat.' },
  25: { dari: 'Pak Darto', teks: 'Saya akui kamu ulet. Kalau suatu hari jadi kafe, jangan lupa ajari saya bikin kopi tubruk yang benar.' },
  27: { dari: 'Ibu', teks: 'Tinggal beberapa hari. Apa pun hasilnya, kamu sudah berusaha. Ibu bangga.' },
  29: { dari: 'Dinda', teks: 'Saya lulus! Besok hari terakhir sebelum saya pulang kampung. Saya pasti mampir untuk pamit.' }
};

window.TIPS = [
  'Pesanan yang resepnya sudah hafal tidak menampilkan resep lagi. Perhatikan nama minumannya.',
  'Pelanggan yang pergi menurunkan reputasi. Reputasi tinggi = pelanggan datang lebih sering.',
  'Barista melayani pelanggan terdepan otomatis, tapi tidak dapat tip. Tip besar hanya dari racikanmu yang cepat.',
  'Menu mahal menaikkan pendapatan, tapi resepnya lebih panjang.',
  'Naik kelas menaikkan harga jual dan jumlah pelanggan, tapi sewanya juga naik.',
  'Kulkas mati saat mati lampu. Genset membuat menu es tetap bisa dijual.'
];

window.ENDING = {
  kafe: { judul: 'Kafe Legendaris!', teks: 'Dari gerobak sachet menjadi kafe di ruko yang selalu ramai. Ibu datang tiap Minggu, Bu Ratmi memotong pita cabang baru, dan Pak Darto mengaku kalah. Kamu boleh terus mengelola kafe ini.' },
  kedai: { judul: 'Kedai Kebanggaan Kampung', teks: 'Belum jadi kafe, tapi kedaimu jadi tempat berkumpul warga. Mimpi kafe tinggal selangkah lagi.' },
  warung: { judul: 'Warung yang Bertahan', teks: 'Warungmu bertahan di tengah persaingan. Pelanggan setia tetap datang setiap pagi.' },
  gerobak: { judul: 'Tetap di Gerobak', teks: 'Tiga puluh hari berlalu dan gerobakmu masih di tempat yang sama. Tapi kamu sudah belajar banyak. Coba lagi?' },
  bangkrut: { judul: 'Gulung Tikar', teks: 'Sewa menunggak terlalu sering dan Bu Ratmi terpaksa meminta lapaknya kembali. Setiap usaha besar pernah jatuh. Coba lagi?' }
};

// Babak 2: pindah ke ruko
window.BABAK2 = {
  judul: 'Naik Kelas! Babak 2',
  teks: 'Ruko di belakang lapakmu akhirnya kamu sewa. Sekarang kamu pemilik kafe sungguhan: atur meja dan dekorasi, rekrut kasir, barista, dan pelayan, pilih cara beriklan, dan belanja stok bahan tiap malam. Hati-hati: salah saji ke tamu atau salah pakai uang bisa membuat kafe gulung tikar. Tidak ada batas hari lagi. Target: Kafe Legendaris (reputasi 90, dekorasi level 3, dan untung Rp 800.000 dalam sehari).',
  surat: { dari: 'Bu Ratmi', teks: 'Selamat ya, Nak! Ini kunci rukonya. Ibu titipkan stok bahan pindahan untuk hari pertama. Ingat: di kafe, tiap tamu harus kamu sajikan pesanannya sendiri. Ketuk tamunya dulu, baru Sajikan.' }
};
window.TIPS_KAFE = [
  'Bahan seperti susu, roti, dan pisang bisa basi. Beli secukupnya, lihat saran di tab Stok.',
  'Iklan hanya berguna kalau kafemu sanggup melayani. Kalau banyak tamu batal karena antrean penuh, tambah meja dulu.',
  'Kasir yang kurang teliti membuat kas bocor sedikit demi sedikit. Cek laporan "Kas hilang".',
  'Coba bahan-bahan di Dapur. Pelanggan suka makanan baru, dan harganya lebih mahal dari minuman.',
  'Meja kotor mengurangi tempat. Ketuk meja kotor untuk membersihkan, atau rekrut pelayan.',
  'Promo diskon membuat ramai, tapi untung per gelas turun. Lihat analisis iklan besok malam.',
  'Barista yang teliti jarang salah racik. Barista ceroboh membuat tamu kesal dan stok terbuang.',
  'Dekorasi menarik lebih banyak tamu dan tip. Biayanya besar, jadi pastikan stok dan karyawan sudah beres.'
];

// Celetukan pembeli biasa setelah dilayani, menurut lama menunggu.
window.KOMENTAR = {
  cepat: ['Wah, cepat banget!', 'Mantap, pas manisnya!', 'Suwun, ya!', 'Besok mampir lagi', 'Ini baru kopi!', 'Harum sekali', 'Pas buat pagi ini'],
  biasa: ['Makasih ya', 'Enak, seperti biasa', 'Lumayan, bikin melek', 'Hangatnya pas', 'Sip, terima kasih'],
  lama: ['Lama juga ya...', 'Akhirnya jadi juga', 'Hampir telat kerja nih', 'Untung enak']
};

// Kisah pembuka (film 3D). {nama} = pemilik yang dipilih.
window.KISAH = [
  'Kampung Kenanga, bertahun-tahun yang lalu...',
  'Setiap malam Bapak mendorong gerobak kopinya ke sudut jalan ini. Satu kampung hafal aromanya.',
  'Lalu Bapak tiada. Gerobaknya diam, dan sudut jalan itu ikut sepi.',
  '"Ini kunci gerobak Bapak," kata Ibu pelan. "Teruskan, kalau kamu sudah siap."',
  'Satu gerobak. Dua puluh ribu rupiah. Dan satu janji: bikin sudut ini ramai lagi.',
  'Mimpinya sederhana. Gerobak ini akan menjadi warung...',
  '...warung menjadi kedai, tempat orang betah bercerita...',
  '...sampai suatu hari, kafe kebanggaan satu kampung.',
  'Tapi semuanya dimulai dari gelas pertama. Selamat pagi, {nama}!'
];
