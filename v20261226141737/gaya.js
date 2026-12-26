// Gaya Warung: kustomisasi tampilan. HANYA hiasan, tidak memengaruhi untung atau skor.
// harga = koin Amajing Labs (0 = gratis untuk semua). v = nilai yang dibaca dunia 3D.
window.GAYA = {
  slot: [
    { id: 'sosok', nama: 'Karakter' }, { id: 'topi', nama: 'Topi' }, { id: 'seragam', nama: 'Seragam' },
    { id: 'meja', nama: 'Gerobak & meja' }, { id: 'tenda', nama: 'Atap tenda' }, { id: 'gelas', nama: 'Gelas' },
    { id: 'papan', nama: 'Papan nama' }, { id: 'lampu', nama: 'Lampu' }, { id: 'lantai', nama: 'Lantai' },
    { id: 'dinding', nama: 'Dinding' }, { id: 'hewan', nama: 'Hewan' }, { id: 'hiasan', nama: 'Hiasan' }
  ],
  item: [
    { id: 'sosok0', slot: 'sosok', nama: 'Pemilik pilihanmu', harga: 0, v: null },
    { id: 'simbah', slot: 'sosok', nama: 'Mbah Sumi', harga: 120, v: { kulit: '#c68642', rambut: 'sanggul', wr: '#d9d5cf', kain: '#8e3b46', celana: '#5a3420', baju: '#8e3b46', kacamata: true } },
    { id: 'wiryo', slot: 'sosok', nama: 'Eyang Wiryo', harga: 120, v: { kulit: '#a86b3c', rambut: 'peci', wr: '#e8e4dc', kain: '#20242f', celana: '#2f2a33', baju: '#e8dccb', kumis: true, kacamata: true } },
    { id: 'kenzo', slot: 'sosok', nama: 'Kenzo barista', harga: 180, v: { kulit: '#f1c27d', rambut: 'jambul', wr: '#2b2018', kain: '#38b6ff', celana: '#1d1d24', baju: '#2b2f3a', kacamata: true } },
    { id: 'ayu', slot: 'sosok', nama: 'Ayu penari', harga: 220, v: { kulit: '#e0ac69', rambut: 'sanggul', wr: '#1a1a1a', kain: '#f1c232', celana: '#1f7a5c', baju: '#1f9e76' } },
    { id: 'oren', slot: 'sosok', nama: 'Si Oren', harga: 350, v: { kulit: '#f2a14e', rambut: 'botak', wr: '#c46a1c', kain: '#fff8ec', celana: '#3b3f4f', baju: '#fff3df', jenis: 'kucing' } },
    { id: 'robo', slot: 'sosok', nama: 'Robo Seduh', harga: 400, v: { kulit: '#d5dde6', rambut: 'botak', wr: '#8893a3', kain: '#f29e4c', celana: '#5a6478', baju: '#aeb9c7', jenis: 'robot' } },
    { id: 'astro', slot: 'sosok', nama: 'Astronot nyasar', harga: 500, v: { kulit: '#e0ac69', rambut: 'pendek', wr: '#2b2018', kain: '#f4f7fb', celana: '#e5eaf1', baju: '#f4f7fb', jenis: 'astronot' } },

    { id: 'topi0', slot: 'topi', nama: 'Tanpa topi', harga: 0, v: null },
    { id: 'koki', slot: 'topi', nama: 'Topi koki', harga: 60, v: 'koki' },
    { id: 'caping', slot: 'topi', nama: 'Caping', harga: 60, v: 'caping' },
    { id: 'blangkon', slot: 'topi', nama: 'Blangkon', harga: 90, v: 'blangkon' },
    { id: 'bunga', slot: 'topi', nama: 'Bando bunga', harga: 90, v: 'bunga' },
    { id: 'laken', slot: 'topi', nama: 'Topi laken', harga: 120, v: 'laken' },
    { id: 'mahkota', slot: 'topi', nama: 'Mahkota emas', harga: 300, v: 'mahkota' },

    { id: 'seragam0', slot: 'seragam', nama: 'Celemek kopi', harga: 0, v: { celemek: '#8a5a2b' } },
    { id: 'sgtosca', slot: 'seragam', nama: 'Tosca segar', harga: 0, v: { baju: '#e9fbf6', celemek: '#1f9e8f' } },
    { id: 'sgmerah', slot: 'seragam', nama: 'Merah putih', harga: 50, v: { baju: '#fff8ec', celemek: '#d13b2e', aksen: '#ffffff' } },
    { id: 'sgbatik', slot: 'seragam', nama: 'Batik cokelat', harga: 100, v: { baju: '#6b3e22', celemek: '#4a2a18', aksen: '#e0b050', motif: '#e0b050' } },
    { id: 'sgpink', slot: 'seragam', nama: 'Merah muda', harga: 70, v: { baju: '#ffe3ee', celemek: '#ff7aa8', aksen: '#ffffff' } },
    { id: 'sgemas', slot: 'seragam', nama: 'Hitam emas', harga: 200, v: { baju: '#20222c', celemek: '#2b2f3a', aksen: '#f1c232', motif: '#f1c232' } },

    { id: 'meja0', slot: 'meja', nama: 'Kayu jati', harga: 0, v: null },
    { id: 'mjhijau', slot: 'meja', nama: 'Hijau daun', harga: 0, v: { a: '#3f8f5b', b: '#f3e3c3', c: '#2f6f45' } },
    { id: 'mjbiru', slot: 'meja', nama: 'Biru laut', harga: 80, v: { a: '#2f7fc4', b: '#fff8ec', c: '#1f5f9a' } },
    { id: 'mjmerah', slot: 'meja', nama: 'Merah cabai', harga: 80, v: { a: '#d13b2e', b: '#ffe3a8', c: '#9c2a20' } },
    { id: 'mjpastel', slot: 'meja', nama: 'Pastel manis', harga: 120, v: { a: '#ffc4d6', b: '#fff8ec', c: '#9fd8cf' } },
    { id: 'mjmarmer', slot: 'meja', nama: 'Marmer hitam emas', harga: 280, v: { a: '#23252f', b: '#f7f4ee', c: '#f1c232' } },

    { id: 'tenda0', slot: 'tenda', nama: 'Garis merah', harga: 0, v: { a: '#e0533d', b: '#fff3df' } },
    { id: 'tdbiru', slot: 'tenda', nama: 'Garis biru', harga: 40, v: { a: '#3d7fe0', b: '#ffffff' } },
    { id: 'tdhijau', slot: 'tenda', nama: 'Hijau bergelombang', harga: 90, v: { a: '#3f9d6a', b: '#f7ffe8', bentuk: 'gelombang' } },
    { id: 'tdsirkus', slot: 'tenda', nama: 'Pelangi', harga: 150, v: { a: '#ff5a5a', b: '#ffd23f', c: '#38b6ff', d: '#46c98a', bentuk: 'gelombang' } },
    { id: 'tdjerami', slot: 'tenda', nama: 'Atap jerami', harga: 180, v: { a: '#d9b066', b: '#c69a4e', bentuk: 'jerami' } },

    { id: 'gelas0', slot: 'gelas', nama: 'Gelas belimbing', harga: 0, v: { jenis: 'belimbing', w: '#dff2ff' } },
    { id: 'glcangkir', slot: 'gelas', nama: 'Cangkir putih', harga: 40, v: { jenis: 'cangkir', w: '#ffffff' } },
    { id: 'gllurik', slot: 'gelas', nama: 'Mug loreng hijau', harga: 70, v: { jenis: 'mug', w: '#f2f7f0', w2: '#3f8f5b' } },
    { id: 'glplastik', slot: 'gelas', nama: 'Gelas sedotan', harga: 70, v: { jenis: 'plastik', w: '#e9f7ff', w2: '#ff5a7a' } },
    { id: 'glbatok', slot: 'gelas', nama: 'Batok kelapa', harga: 120, v: { jenis: 'batok', w: '#5a3a22' } },
    { id: 'glemas', slot: 'gelas', nama: 'Piala emas', harga: 300, v: { jenis: 'piala', w: '#f1c232' } },

    { id: 'papan0', slot: 'papan', nama: 'Papan kayu', harga: 0, v: { latar: '#4a2e1a', teks: '#ffe9b8', garis: '#f29e4c', sinar: '#ffb35c' } },
    { id: 'pnpink', slot: 'papan', nama: 'Neon merah muda', harga: 90, v: { latar: '#1c1430', teks: '#ffd1ec', garis: '#ff5fc8', sinar: '#ff5fc8' } },
    { id: 'pnbiru', slot: 'papan', nama: 'Neon biru', harga: 90, v: { latar: '#0e1c33', teks: '#d6f6ff', garis: '#38b6ff', sinar: '#38b6ff' } },
    { id: 'pnputih', slot: 'papan', nama: 'Minimalis putih', harga: 110, v: { latar: '#f7f4ee', teks: '#2b2f3a', garis: '#2b2f3a', sinar: '#ffffff' } },
    { id: 'pnpelangi', slot: 'papan', nama: 'Pelangi menyala', harga: 260, v: { latar: '#171a2c', teks: '#ffffff', garis: 'pelangi', sinar: '#ffe14d' } },

    { id: 'lampu0', slot: 'lampu', nama: 'Bohlam hangat', harga: 0, v: { jenis: 'bohlam', w: ['#ffe3a0'] } },
    { id: 'lmlampion', slot: 'lampu', nama: 'Lampion merah', harga: 90, v: { jenis: 'lampion', w: ['#ff5a3c', '#ffb03c'] } },
    { id: 'lmpesta', slot: 'lampu', nama: 'Warna-warni', harga: 90, v: { jenis: 'bohlam', w: ['#ff5a5a', '#ffd23f', '#46c98a', '#38b6ff', '#c78bff'] } },
    { id: 'lmbintang', slot: 'lampu', nama: 'Bintang', harga: 160, v: { jenis: 'bintang', w: ['#ffe98a', '#fff8e0'] } },

    { id: 'lantai0', slot: 'lantai', nama: 'Bawaan', harga: 0, v: null, ket: 'Terlihat mulai tahap Warung.' },
    { id: 'ltcatur', slot: 'lantai', nama: 'Catur hitam putih', harga: 100, v: { a: '#f4f1ea', b: '#33363f' } },
    { id: 'lttegel', slot: 'lantai', nama: 'Tegel kunci', harga: 140, v: { a: '#e9dcc0', b: '#a8483a', motif: '#2f5f6f' } },
    { id: 'lthijau', slot: 'lantai', nama: 'Hijau mint', harga: 80, v: { a: '#d8f3e4', b: '#a9dcc4' } },
    { id: 'ltkayu', slot: 'lantai', nama: 'Kayu gelap', harga: 120, v: { a: '#7a4a2a', b: '#6a3f23', papan: true } },

    { id: 'dinding0', slot: 'dinding', nama: 'Bawaan', harga: 0, v: null, ket: 'Terlihat mulai tahap Warung.' },
    { id: 'dtosca', slot: 'dinding', nama: 'Tosca', harga: 70, v: { a: '#8fd6cb', b: '#1f8f83' } },
    { id: 'dkunyit', slot: 'dinding', nama: 'Kuning kunyit', harga: 70, v: { a: '#ffd66b', b: '#c9822b' } },
    { id: 'dlilac', slot: 'dinding', nama: 'Ungu lembut', harga: 90, v: { a: '#d9c8f7', b: '#7a55c7' } },
    { id: 'dmalam', slot: 'dinding', nama: 'Biru malam', harga: 120, v: { a: '#3a4a7a', b: '#f1c232' } },

    { id: 'hewan0', slot: 'hewan', nama: 'Kucing oren', harga: 0, v: { jenis: 'kucing', a: '#f2a14e', b: '#fff3df' } },
    { id: 'hwhitam', slot: 'hewan', nama: 'Kucing hitam', harga: 60, v: { jenis: 'kucing', a: '#2b2b33', b: '#ffffff' } },
    { id: 'hwjago', slot: 'hewan', nama: 'Ayam jago', harga: 100, v: { jenis: 'ayam', a: '#b5451f', b: '#1f5f4a' } },
    { id: 'hwanjing', slot: 'hewan', nama: 'Anjing cokelat', harga: 100, v: { jenis: 'anjing', a: '#b07a45', b: '#f3e3c3' } },
    { id: 'hwkelinci', slot: 'hewan', nama: 'Kelinci putih', harga: 140, v: { jenis: 'kelinci', a: '#ffffff', b: '#ffb8c8' } },
    { id: 'hwnaga', slot: 'hewan', nama: 'Naga mungil', harga: 450, v: { jenis: 'naga', a: '#46b98a', b: '#ffd23f' } },

    { id: 'hiasan0', slot: 'hiasan', nama: 'Tanpa hiasan', harga: 0, v: null },
    { id: 'hspot', slot: 'hiasan', nama: 'Taman pot bunga', harga: 50, v: 'pot' },
    { id: 'hsonthel', slot: 'hiasan', nama: 'Sepeda onthel', harga: 110, v: 'onthel' },
    { id: 'hskolam', slot: 'hiasan', nama: 'Kolam air mancur', harga: 220, v: 'kolam' },
    { id: 'hscangkir', slot: 'hiasan', nama: 'Patung cangkir raksasa', harga: 320, v: 'cangkir' }
  ]
};
