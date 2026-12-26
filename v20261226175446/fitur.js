// Fitur v2: dunia 3D, film pembuka, Gaya Warung (koin), papan skor, foto. Dipasang oleh game.js: FITUR(A).
// A = jembatan ke isi game.js (keadaan g, layar, suara, dst). Tidak ada hitungan ekonomi di sini.
window.FITUR = function (A) {
  'use strict';
  var g = A.g, C = A.C, $ = A.$, el = A.el, F = {}, D3 = null, GAYA = window.GAYA, SK = C.skor;
  var KUNCI_GAYA = 'amj-warung-kopi-naik-kelas-gaya', KUNCI_SKOR = 'amj-warung-kopi-naik-kelas-skor';
  function baca(k, awal) { try { return JSON.parse(localStorage.getItem(k)) || awal; } catch (e) { return awal; } }
  function tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function aman(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  // ================= DUNIA 3D =================
  F.mulai3D = function (mau) {
    var kanvas = $('dunia');
    if (mau && !D3 && window.DUNIA) { D3 = window.DUNIA.buat(kanvas, { hp: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) }); if (D3) { D3.pandang('awal'); D3.zoom(g.zoom); } }
    F.d3 = mau && D3 ? D3 : null; kanvas.hidden = !F.d3; document.body.classList.toggle('tiga-d', !!F.d3);
    return !!F.d3;
  };
  F.P = function (x, y, z) { return D3.P(x, y, z); };
  var NAMA_TAHAP = ['Kopi Gerobak', 'Warung Kopi', 'Kedai Kopi', 'Kafe Naik Kelas'];
  F.namaWarung = function (t) { return gaya.nama || NAMA_TAHAP[t]; };
  function hudBawah() { var h = $('hud'); return h.hidden ? 8 : h.getBoundingClientRect().bottom; }
  var bebasCache = null, bebasT = 0;
  function bebas() { // bagian layar yang tidak tertutup panel
    var t = performance.now(); if (bebasCache && t - bebasT < 120 && bebasCache.l === g.layar) return bebasCache.r; bebasT = t;
    var W = innerWidth, H = innerHeight, r = { x: 0, y: 0, w: W, h: H }, L = g.layar, lebar = W > 820 && W > H;
    if (L === 'judul') { if (lebar) { r.x = W * 0.36; r.w = W * 0.62; r.y = H * 0.06; r.h = H * 0.86; } else { var a = $('judul-atas').getBoundingClientRect().bottom, b = $('judul-bawah').getBoundingClientRect().top; r.y = Math.min(a, H * 0.4); r.h = Math.max(H * 0.24, b - r.y + 20); } }
    else if (L === 'film') { r.y = H * 0.04; r.h = H * 0.78; }
    else if (L === 'gaya') { var ge = $('gaya'), q = { left: ge.offsetLeft, top: ge.offsetTop }; if (lebar) { r.w = Math.max(200, q.left); r.y = 10; r.h = H - 20; } else { r.y = 6; r.h = Math.max(140, q.top - 6); } }
    else { r.y = hudBawah(); var p = $('panel-racik'); if (!p.hidden) { F.atasPanel = p.getBoundingClientRect().top; $('zoom').style.bottom = Math.round(H - F.atasPanel + 8) + 'px'; } r.h = Math.max(140, (F.atasPanel || H * 0.72) + 10 - r.y); }
    bebasCache = { l: L, r: r }; return r;
  }
  var RUPA_BARISTA = { kulit: '#e0ac69', rambut: 'topi', wr: '#1a1a1a', kain: '#2b2b2b', celana: '#2b2b2b', baju: '#45818e' };
  function rupiahPendek(n) { return Math.round(n / 1000) + 'rb'; }
  function model() {
    var L = g.layar, p = g.p, G = gayaAktif(), demo = !p, m = { mode: 'main', hemat: A.hemat(), gaya: G, ev: A.event() ? A.event().id : null, bebas: bebas(), langsung: false };
    m.namaT = [0, 1, 2, 3].map(F.namaWarung);
    m.pemilik = p && A.pemilik() ? A.pemilik().rupa : A.rupaContoh();
    m.menu = C.menu.filter(function (x) { return !x.makanan && (demo ? true : p.menu[x.id]); }).slice(-4).map(function (x) { return [x.nama, rupiahPendek(x.harga * C.tahap[demo ? 3 : p.tahap].hargaKali)]; });
    if (L === 'judul' || (demo && L !== 'gaya')) { m.mode = 'judul'; m.nama = F.namaWarung(3); m.tahap = 3; return m; }
    var t = demo ? 2 : p.tahap; if (L === 'gaya' && t === 0 && (slotAktif === 'lantai' || slotAktif === 'dinding')) t = 2;
    var asli = !demo && t === p.tahap, punya = {}; if (asli) Object.keys(p.punya).forEach(function (k) { punya[k] = 1; }); else punya = { neon: 1, kulkas: 1, payung: 1 };
    m.tahap = t; m.nama = F.namaWarung(t); m.beli = punya; m.kafe = asli && t === 3 ? { meja: p.kafe.meja, dekor: p.kafe.dekor, dapur: !!p.kafe.dapur } : { meja: 1, dekor: 0, dapur: false };
    m.mejaList = asli ? A.mejaList(t) : [[1.3, 4.0], [3.3, 4.0]];
    m.antre = []; m.keluar = []; m.meja = []; m.gelas = []; m.kap = 0; m.f = 0.2;
    if (L === 'gaya') { m.f = slotAktif === 'papan' || slotAktif === 'lampu' ? 0.93 : 0.2; m.sorot = slotAktif; if (slotAktif === 'gelas') m.gelas = ['#4a2c1a', '#8a5a2b', '#fdf6e3']; return m; }
    m.malam = L === 'malam' || L === 'kalah' || L === 'babak2'; m.f = Math.min(1, (g.waktu || 0) / C.hariDetik); m.kj = !m.malam && g.kejadian ? g.kejadian.id : 'biasa';
    if (m.malam) { m.keluar = g.keluar.filter(function (o) { return o.duduk > 0; }); }
    else {
      m.hujan = m.kj === 'hujan'; m.mati = A.lampuMati(); m.kap = A.kapasitas(); m.antre = g.antre; m.keluar = g.keluar; m.rombongan = g.rombonganSudah; m.meja = g.meja || [];
      g.antre.forEach(function (q) { var fr = q.sabar / q.sabarMaks; q.wajah = fr < 0.3 ? 'kesal' : g.gelas.length && A.cocok(A.MENU[q.menu].resep, g.gelas) ? 'senang' : 'biasa'; });
      m.gelas = g.gelas.map(function (b) { return A.BAHAN[b].warna; }); m.target = A.target();
      if (g.bos) { m.bos = g.bos; g.bos.rupa = A.RUPA_BOS; }
    }
    m.antar = L0 && !m.malam ? { x: L0.x, z: L0.z, jalan: L0.serah > 0 ? 0 : L0.jalan, bawa: L0.bawa, serah: L0.serah > 0 } : null;
    m.aksi = g.aksiT > 0; m.barAksi = g.baristaAksi > 0;
    if (t === 3) { var s = p.staf; if (s.barista) m.barista = { rupa: A.rupaDari(s.barista.rupa), baju: '#2b2b2b', celemek: '#3b2a20' }; if (s.kasir) m.kasir = A.rupaDari(s.kasir.rupa); if (s.pelayan && g.pelayan) m.pelayan = { rupa: A.rupaDari(s.pelayan.rupa), vx: g.pelayan.vx, vy: g.pelayan.vy, jalan: g.pelayanTugas >= 0 && g.pelayan.jalan, kerja: g.pelayanTugas >= 0 && g.pelayanTunggu > 0 && !g.pelayan.jalan }; }
    else if (punya.barista) m.barista = { rupa: RUPA_BARISTA, baju: punya.mahir ? '#2b2b2b' : '#45818e', celemek: '#3b2a20' };
    return m;
  }
  // ---------- penjual mengantar pesanan: lari ke depan, serahkan, lari kembali ----------
  // Semua posisi dalam meter dunia 3D. Hitungan uang tidak menunggu animasi ini.
  var L0 = null; // { x, z, jalan, tugas: [{o, x, z}], rute, serah, bawa }
  F.antarUlang = function () { L0 = null; };
  function jarakRute(x, z, r) { var d = 0; r.forEach(function (q) { d += Math.hypot(q[0] - x, q[1] - z); x = q[0]; z = q[1]; }); return d; }
  F.antar = function (o) {
    if (!F.d3 || !o || g.layar !== 'main') return;
    var R = D3.rumahPenjual(g.p.tahap); if (!L0) L0 = { x: R.x, z: R.z, jalan: 0, tugas: [], rute: null, serah: 0, bawa: false };
    var a = D3.ruteAntar(g.p.tahap, L0.x, L0.z, o.vx * 1.6), akhir = L0.tugas[L0.tugas.length - 1], u = a[a.length - 1];
    var t = akhir ? akhir.o.tahan + Math.hypot(u[0] - akhir.x, u[1] - akhir.z) / C.antarLaju + C.antarSerahDetik : jarakRute(L0.x, L0.z, a) / C.antarLaju + C.antarSerahDetik;
    o.tahan = Math.min(C.antarTahanMaks, t); L0.tugas.push({ o: o, x: u[0], z: u[1] });
    if (L0.tugas.length === 1) { L0.rute = a; L0.serah = 0; }
  };
  F.antarTik = function (dt) {
    if (!L0) return; if (!F.d3) { L0.tugas.forEach(function (t) { t.o.tahan = 0; }); L0 = null; return; }
    var t = L0.tugas[0], sisa = (t ? C.antarLaju : C.antarPulangLaju) * dt;
    if (L0.serah > 0) { // berdiri di depan tamu, gelas berpindah tangan
      L0.serah -= dt; L0.jalan = 0; if (L0.serah > 0) return;
      t.o.tahan = 0; L0.bawa = false; L0.tugas.shift(); L0.rute = null; t = L0.tugas[0];
    }
    if (!L0.rute) L0.rute = t ? D3.ruteAntar(g.p.tahap, L0.x, L0.z, t.o.vx * 1.6) : D3.rutePulang(g.p.tahap, L0.x, L0.z);
    L0.bawa = !!t;
    while (sisa > 0 && L0.rute.length) {
      var q = L0.rute[0], dx = q[0] - L0.x, dz = q[1] - L0.z, d = Math.hypot(dx, dz), s = Math.min(d, sisa); sisa -= s; L0.jalan += s * 3.4;
      if (s >= d - 1e-6) { L0.x = q[0]; L0.z = q[1]; L0.rute.shift(); } else { L0.x += dx / d * s; L0.z += dz / d * s; }
    }
    if (L0.rute.length) return;
    if (!t) { L0 = null; return; }
    L0.serah = C.antarSerahDetik; if (t.o.tahan > 0) t.o.tahan = C.antarSerahDetik + 0.05; if (g.p.tahap > 0) { L0.bawa = false; D3.operGelas(L0.x, L0.z, t.o.vx * 1.6, t.o.vy * 1.6, C.antarSerahDetik); }
  };
  F.gambar3D = function (dt, mentah) {
    D3.gambar(model(), dt, mentah);
    if (!g.p || g.layar !== 'main') return;
    g.antre.forEach(function (p) { p.kepala = D3.P(p.vx, p.vy, 1.16); p.kaki = p.kepala[0] < -999 ? null : D3.P(p.vx, p.vy, 0); if (!p.kaki) p.kepala = null; });
    if (g.bos) g.bos.kepala = g.bos.fase === 'tunggu' ? D3.P(g.bos.vx, g.bos.vy, 1.3) : null;
    g.mejaLayar = A.mejaList(g.p.tahap).map(function (m) { return D3.P(m[0] + 0.35, m[1] + 0.3, 0.5); });
  };
  // sudut pandang
  var SUDUT = [['awal', 'Sudut'], ['depan', 'Depan'], ['kanan', 'Kanan'], ['belakang', 'Belakang'], ['kiri', 'Kiri'], ['atas', 'Atas']], iSudut = 0;
  F.sudut = function (n) { if (!F.d3) return; if (n == null) { iSudut = (iSudut + 1) % SUDUT.length; n = SUDUT[iSudut][0]; } D3.pandang(n); if (n === 'awal') { g.zoom = 1; } SUDUT.forEach(function (s, i) { if (s[0] === n) { iSudut = i; $('btn-sudut').textContent = s[1]; } }); };
  $('btn-sudut').onclick = function () { F.sudut(); };

  // ketuk hewan & penjual: reaksi kecil, hewan memberi hadiah satu kali tiap hari permainan
  F.ketukDunia = function (x, y) {
    if (!F.d3) return false; var a = D3.posHewan(), r = Math.max(30, D3.petak() * 0.4);
    if (Math.hypot(a[0] - x, a[1] - y) < r) { D3.elusHewan(); A.nada(900, 1300, 0.16, 'sine', 0.12); if (g.p.elus !== g.p.hari) { g.p.elus = g.p.hari; var h = C.hadiahElus * (1 + g.p.tahap); g.p.uang += h; g.lap.bonus += h; A.toast('Dia senang dielus! Menemukan ' + A.rupiah(h), 1.8); } return true; }
    var s = D3.posPenjual(); if (Math.hypot(s[0] - x, s[1] - y) < r) { D3.sorak('penjual'); A.nada(600, 900, 0.12, 'triangle', 0.12); return true; }
    return false;
  };
  F.sorak = function () { if (F.d3) D3.sorak('penjual'); };

  // ================= FILM PEMBUKA =================
  var filmSelesai = null, filmT = 0;
  function teksFilm(i) { var k = $('film-teks'); if (i < 0) { k.textContent = ''; return; } var t = window.KISAH[i].replace(/\{nama\}/g, filmNama); k.classList.remove('muncul'); void k.offsetWidth; k.textContent = t; k.classList.add('muncul'); $('film-bar').style.width = Math.round(100 * (i + 1) / window.KISAH.length) + '%'; }
  var filmNama = '';
  F.film = function (o, selesai) {
    filmNama = o.nama; filmSelesai = selesai; tulis('amj-warung-kopi-naik-kelas-film', 1);
    if (!F.d3 || A.hemat()) { // tanpa 3D: cerita tetap bisa dibaca sebagai kartu
      g.layar = 'film'; A.tampil(); $('film').classList.add('kartu-cerita'); $('film-teks').classList.remove('muncul'); $('film-teks').textContent = window.KISAH.join(' ').replace(/\{nama\}/g, filmNama); $('film-bar').style.width = '100%'; $('btn-lewati').textContent = 'Mulai'; return;
    }
    $('film').classList.remove('kartu-cerita'); $('btn-lewati').textContent = 'Lewati'; $('film-bar').style.width = '0'; $('film-teks').textContent = '';
    g.layar = 'film'; A.tampil(); D3.mulaiFilm({ rupa: o.rupa, nama: o.nama, teks: teksFilm, bunyi: bunyiFilm, selesai: tutupFilm });
  };
  function bunyiFilm(n) { var N = { hangat: [392, 494, 587], sedih: [330, 311, 247], pagi: [523, 659, 784], semangat: [523, 659, 784, 1047], naik: [587, 740, 880] }[n]; if (N) N.forEach(function (f, i) { A.nada(f, f, 0.9, 'triangle', 0.09, i * 0.16); }); }
  function tutupFilm() { var s = filmSelesai; filmSelesai = null; if (s) s(); }
  F.lewatiFilm = function () { if (g.layar !== 'film') return; if ($('film').classList.contains('kartu-cerita')) tutupFilm(); else D3.lewatiFilm(); };
  $('btn-lewati').onclick = function () { F.lewatiFilm(); };
  $('btn-cerita').onclick = function () { A.suaraInit(); var o = A.pemilikContoh(); F.film(o, function () { g.layar = 'judul'; A.tampil(); }); };

  // ================= GAYA WARUNG =================
  var ITEM = {}, slotAktif = 'sosok', coba = null, yakin = null, layarSebelumGaya = 'judul';
  GAYA.item.forEach(function (x) { ITEM[x.id] = x; });
  function rapikanGaya(d) { d = d && typeof d === 'object' ? d : {}; return { punya: Array.isArray(d.punya) ? d.punya.filter(function (i) { return ITEM[i]; }) : [], pakai: d.pakai && typeof d.pakai === 'object' ? d.pakai : {}, nama: String(d.nama || '').slice(0, 20), pemain: String(d.pemain || '').slice(0, 16) }; }
  var gaya = rapikanGaya(baca(KUNCI_GAYA, {}));
  function milik(i) { return !i.harga || gaya.punya.indexOf(i.id) >= 0; }
  function dipakai(slot) { var i = ITEM[gaya.pakai[slot]]; return i && i.slot === slot && milik(i) ? i : GAYA.item.filter(function (x) { return x.slot === slot; })[0]; }
  function gayaAktif() { var r = {}; GAYA.slot.forEach(function (s) { r[s.id] = (coba && coba.slot === s.id ? coba : dipakai(s.id)).v; }); return r; }
  F.gaya = function () { return gaya; };
  function koin() { return window.amajing ? window.amajing.koin() : null; }
  F.beliGaya = function (id) { // hasil: 'ok' | 'milik' | 'kurang' | 'tanpa-koin'
    var i = ITEM[id]; if (!i) return null; if (milik(i)) return 'milik'; if (!window.amajing) return 'tanpa-koin';
    var ok = window.amajing.ubah(function (d) { if (d.koin < i.harga) return false; window.amajing.beri(d, -i.harga, 'Warung Kopi: ' + i.nama); return true; });
    if (!ok) return 'kurang'; gaya.punya.push(id); tulis(KUNCI_GAYA, gaya); return 'ok';
  };
  F.pakaiGaya = function (id) { var i = ITEM[id]; if (!i || !milik(i)) return false; gaya.pakai[i.slot] = id; coba = null; tulis(KUNCI_GAYA, gaya); return true; };
  F.bukaGaya = function () { layarSebelumGaya = g.layar; coba = null; yakin = null; g.layar = 'gaya'; A.tampil(); renderGaya(); if (F.d3) D3.pandang('awal'); };
  function renderGaya() {
    var k = koin(); $('gaya-koin').textContent = k == null ? '' : k + ' koin';
    $('gaya-info').textContent = k == null ? 'Koin aktif bila game dibuka dari alamat online Amajing Portal. Item gratis tetap bisa dipakai.' : 'Koin didapat dari bermain dan masuk harian di Amajing Portal, serta target skor mingguan. Gaya hanya mengubah tampilan.';
    $('gaya-nama').value = gaya.nama; $('gaya-nama').placeholder = 'Bebas, misalnya Kopi Ibu';
    $('gaya-tab').innerHTML = GAYA.slot.map(function (s) { return '<button data-s="' + s.id + '" class="' + (s.id === slotAktif ? 'aktif' : '') + '">' + s.nama + '</button>'; }).join('');
    $('gaya-tab').querySelectorAll('button').forEach(function (b) { b.onclick = function () { slotAktif = b.dataset.s; coba = null; yakin = null; renderGaya(); }; });
    var act = $('gaya-tab').querySelector('.aktif'); if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' });
    var box = $('gaya-daftar'), pk = dipakai(slotAktif), G = gayaAktif(); box.innerHTML = '';
    GAYA.item.filter(function (x) { return x.slot === slotAktif; }).forEach(function (i) {
      var mk = milik(i), dicoba = coba === i, st = pk === i ? 'Dipakai' : mk ? 'Pakai' : yakin === i.id ? 'Yakin beli?' : i.harga + ' koin';
      var b = el('div', 'gaya-item' + (pk === i ? ' pakai' : '') + (dicoba ? ' coba' : ''), '<button class="gambar" aria-label="Coba ' + i.nama + '"><canvas width="132" height="110"></canvas></button><b>' + i.nama + '</b><button class="aksi' + (mk ? '' : ' beli') + '"' + (pk === i ? ' disabled' : '') + '>' + st + '</button>');
      b.querySelector('.gambar').onclick = function () { coba = i; yakin = null; renderGaya(); };
      b.querySelector('.aksi').onclick = function () {
        if (milik(i)) { F.pakaiGaya(i.id); yakin = null; A.nada(700, 1000, 0.12, 'triangle', 0.12); F.sorak(); renderGaya(); return; }
        coba = i; if (yakin !== i.id) { yakin = i.id; renderGaya(); return; }
        yakin = null; var h = F.beliGaya(i.id); if (h === 'ok') { F.pakaiGaya(i.id); A.toast(i.nama + ' jadi milikmu!', 1.8); A.bunyi.denting(); A.konfeti(); F.sorak(); } else A.toast(h === 'kurang' ? 'Koin belum cukup. Kurang ' + (i.harga - koin()) + ' koin.' : 'Koin hanya bisa dipakai di alamat online Amajing Portal.', 2.4); renderGaya();
      };
      box.appendChild(b); potretItem(b.querySelector('canvas'), i, G);
    });
    var ket = GAYA.item.filter(function (x) { return x.slot === slotAktif; })[0].ket; if (ket) box.appendChild(el('p', 'kecil', ket));
  }
  var simpanPotret = {};
  function potretItem(cv, i, G) {
    var c = cv.getContext('2d'); c.fillStyle = '#39405c'; c.fillRect(0, 0, 132, 110); if (!F.d3) return potretDatar(c, i);
    var kunci = i.id + (i.slot === 'topi' || i.slot === 'seragam' || i.id === 'sosok0' ? JSON.stringify([G.sosok, G.topi, G.seragam, g.p && g.p.pemilik]) : ''); if (simpanPotret[kunci]) { c.drawImage(simpanPotret[kunci], 0, 0); return; }
    if (i.slot === 'sosok' || i.slot === 'topi' || i.slot === 'seragam') { var sg = i.slot === 'seragam' ? i.v : G.seragam, r = i.slot === 'sosok' ? i.v : G.sosok; D3.potret(cv, 'orang', { rupa: r || (A.pemilik() ? A.pemilik().rupa : A.rupaContoh()), opt: { topi: i.slot === 'topi' ? i.v : i.slot === 'sosok' ? null : G.topi, baju: sg.baju, celemek: sg.celemek, aksen: sg.aksen, motif: sg.motif } }); }
    else if (i.slot === 'hiasan' && !i.v) return; else D3.potret(cv, i.slot, i.v, G);
    var s = document.createElement('canvas'); s.width = 132; s.height = 110; s.getContext('2d').drawImage(cv, 0, 0); simpanPotret[kunci] = s;
  }
  function potretDatar(c, i) { var v = i.v || {}, w = [v.a, v.b, v.baju, v.celemek, v.latar, v.garis, v.w && [].concat(v.w)[0]].filter(function (x) { return x && x[0] === '#'; }).slice(0, 3); w.forEach(function (x, k) { c.fillStyle = x; c.beginPath(); c.arc(36 + k * 30, 55, 22, 0, 7); c.fill(); }); }
  F.potretPemilik = function (cv, rupa) { if (!F.d3) return false; D3.potret(cv, 'orang', { rupa: rupa, opt: { celemek: '#8a5a2b' } }); return true; };
  $('gaya-nama').addEventListener('input', function () { gaya.nama = this.value.replace(/[<>]/g, '').slice(0, 20).trim(); tulis(KUNCI_GAYA, gaya); });
  $('btn-tutup-gaya').onclick = function () { coba = null; yakin = null; g.layar = layarSebelumGaya; A.tampil(); };
  document.querySelectorAll('.btn-gaya').forEach(function (b) { b.onclick = function () { A.suaraInit(); F.bukaGaya(); }; });

  // ================= SKOR & PAPAN =================
  // Skor dihitung per hari permainan. Papan menjumlahkan N hari TERBAIK dalam satu minggu/bulan/tahun kalender,
  // jadi main bagus lebih berarti daripada sekadar main lama.
  F.hitungSkor = function (L, tahap, rep, ng) {
    var misi = (L.misi || []).filter(function (m) { return m.selesai; }).length, oleh = L.dilayani - (L.barista || 0);
    var r = [['Pesanan racikanmu', oleh, SK.saji], ['Pesanan barista', L.barista || 0, SK.barista], ['Saji cepat', L.cepat || 0, SK.cepat], ['Kombo tertinggi', L.komboMaks || 0, SK.kombo], ['Bintang latte art', L.latteBintang || 0, SK.latte], ['Misi selesai', misi, SK.misi], ['Tamu pergi', L.pergi || 0, -SK.pergi], ['Salah saji', L.salah || 0, -SK.salah]].filter(function (x) { return x[1]; });
    var dasar = r.reduce(function (s, x) { return s + x[1] * x[2]; }, 0), kali = SK.tahapKali[tahap] * (SK.repDasar + rep / 100 * (1 - SK.repDasar) * 2) * (1 + SK.ng * (ng || 0));
    return { rinci: r, dasar: dasar, kali: kali, total: Math.max(0, Math.round(dasar * kali)) };
  };
  var skor = baca(KUNCI_SKOR, null); if (!skor || !Array.isArray(skor.hari)) skor = { hari: [], klaim: {} };
  function awalMinggu(d) { d = new Date(d); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return +d; }
  F.rentang = function (j, kini) { var d = new Date(kini || Date.now()); if (j === 'minggu') return awalMinggu(d); return +new Date(d.getFullYear(), j === 'bulan' ? d.getMonth() : 0, 1); };
  function kunciMinggu() { var d = new Date(awalMinggu(Date.now())); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  F.papanLokal = function (j) { var a = F.rentang(j), x = skor.hari.filter(function (h) { return h.t >= a; }).sort(function (p, q) { return q.s - p.s; }); return { top: x.slice(0, 5), total: x.slice(0, SK.terbaik[j]).reduce(function (s, h) { return s + h.s; }, 0), n: x.length }; };
  F.catatHari = function (L) {
    var h = F.hitungSkor(L, g.p.tahap, g.p.rep, g.p.ng); L.skor = h.total; L.skorRinci = h; var lama = F.papanLokal('tahun').top[0];
    L.skorRekor = h.total > 0 && (!lama || h.total > lama.s); if (!h.total) return h;
    skor.hari.push({ t: Date.now(), s: h.total, h: L.hari, k: g.p.tahap, n: F.namaWarung(g.p.tahap) });
    var batasT = Date.now() - 370 * 864e5; skor.hari = skor.hari.filter(function (x) { return x.t > batasT; });
    if (skor.hari.length > 700) { var seb = Date.now() - 32 * 864e5, baru = skor.hari.filter(function (x) { return x.t >= seb; }), tua = skor.hari.filter(function (x) { return x.t < seb; }).sort(function (p, q) { return q.s - p.s; }).slice(0, 300); skor.hari = tua.concat(baru.slice(-600)); }
    L.targetBaru = klaimTarget(); tulis(KUNCI_SKOR, skor); kirimOnline(L, h); return h;
  };
  function klaimTarget() { // target mingguan memberi koin Amajing, masing-masing sekali per minggu
    var k = kunciMinggu(), tot = F.papanLokal('minggu').total, sudah = skor.klaim && skor.klaim.k === k ? skor.klaim.n : 0, dapat = [];
    if (!window.amajing) return dapat;
    SK.target.forEach(function (t, i) { if (i >= sudah && tot >= t.skor) { window.amajing.ubah(function (d) { window.amajing.beri(d, t.koin, 'Warung Kopi: target ' + t.nama); }); dapat.push(t); sudah = i + 1; } });
    skor.klaim = { k: k, n: sudah }; return dapat;
  }
  // papan online: hanya aktif bila C.papanUrl diisi (lihat papan-server/PANDUAN.md)
  function idPemain() { if (!skor.id) { skor.id = 'p' + Date.now().toString(36) + Math.floor(A.acak(Date.now() % 1e9) * 1e9).toString(36); tulis(KUNCI_SKOR, skor); } return skor.id; }
  function kirimOnline(L, h) {
    if (!C.papanUrl || !gaya.pemain) return;
    var isi = { id: idPemain(), nama: gaya.pemain, warung: F.namaWarung(g.p.tahap), hari: L.hari, tahap: g.p.tahap, ng: g.p.ng || 0, rep: Math.round(g.p.rep), skor: h.total, r: { dilayani: L.dilayani, barista: L.barista || 0, cepat: L.cepat || 0, kombo: L.komboMaks || 0, latte: L.latteBintang || 0, misi: (L.misi || []).filter(function (m) { return m.selesai; }).length, pergi: L.pergi || 0, salah: L.salah || 0 } };
    try { fetch(C.papanUrl, { method: 'POST', body: JSON.stringify(isi) }).catch(function () { }); } catch (e) { /* luring: abaikan */ }
  }
  var tabPapan = 'minggu', layarSebelumPapan = 'judul', online = null;
  F.bukaPapan = function () { layarSebelumPapan = g.layar; g.layar = 'papan'; A.tampil(); renderPapan(); if (C.papanUrl && !online) fetch(C.papanUrl + '?aksi=papan').then(function (r) { return r.json(); }).then(function (d) { online = d; if (g.layar === 'papan') renderPapan(); }).catch(function () { }); };
  function angka(n) { return Math.round(n).toLocaleString('id-ID'); }
  function renderPapan() {
    var N = { minggu: 'Minggu ini', bulan: 'Bulan ini', tahun: 'Tahun ini' }, d = F.papanLokal(tabPapan), h = '';
    $('papan-tab').innerHTML = Object.keys(N).map(function (k) { return '<button data-p="' + k + '" class="' + (k === tabPapan ? 'aktif' : '') + '">' + N[k] + '</button>'; }).join('');
    $('papan-tab').querySelectorAll('button').forEach(function (b) { b.onclick = function () { tabPapan = b.dataset.p; renderPapan(); }; });
    h += '<div class="skor-total"><small>Skormu ' + N[tabPapan].toLowerCase() + '</small><b>' + angka(d.total) + '</b><small>jumlah ' + SK.terbaik[tabPapan] + ' hari terbaik (' + d.n + ' hari dimainkan)</small></div>';
    if (tabPapan === 'minggu') { var ks = skor.klaim && skor.klaim.k === kunciMinggu() ? skor.klaim.n : 0; h += '<div class="target">' + SK.target.map(function (t, i) { var ok = d.total >= t.skor; return '<div class="' + (ok ? 'ok' : '') + '"><b>' + t.nama + '</b><span>' + angka(t.skor) + '</span><small>' + (i < ks ? 'diterima' : '+' + t.koin + ' koin') + '</small></div>'; }).join('') + '</div>'; }
    if (online && online[tabPapan]) h += '<h3>Top 5 pemain ' + (tabPapan === 'minggu' ? 'minggu lalu' : N[tabPapan].toLowerCase()) + '</h3>' + daftar(online[tabPapan].map(function (x) { return [aman(x.nama), aman(x.warung || ''), x.skor]; })) + '<p class="kecil">Diperbarui setiap Senin.</p>';
    h += '<h3>5 hari terbaikmu di perangkat ini</h3>' + (d.top.length ? daftar(d.top.map(function (x) { return [aman(x.n), 'Hari ' + x.h + ', ' + C.tahap[x.k].nama + ' - ' + new Date(x.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), x.s]; })) : '<p class="kecil">Belum ada skor. Selesaikan satu hari di warungmu.</p>');
    h += '<p class="kecil">Skor sehari = pesanan (' + SK.saji + '), saji cepat (+' + SK.cepat + '), kombo (x' + SK.kombo + '), latte art, dan misi (+' + SK.misi + '), dikurangi tamu pergi (-' + SK.pergi + ') dan salah saji (-' + SK.salah + '). Dikali tahap usaha dan reputasi. Item gaya tidak menambah skor.</p>';
    $('papan-isi').innerHTML = h; $('papan-pemain').hidden = !C.papanUrl; $('nama-pemain').value = gaya.pemain;
  }
  function daftar(a) { return '<ol class="papan-daftar">' + a.map(function (x, i) { return '<li class="m' + (i + 1) + '"><span class="medali">' + (i + 1) + '</span><span><b>' + x[0] + '</b><small>' + x[1] + '</small></span><em>' + angka(x[2]) + '</em></li>'; }).join('') + '</ol>'; }
  $('nama-pemain').addEventListener('input', function () { gaya.pemain = this.value.replace(/[<>]/g, '').slice(0, 16).trim(); tulis(KUNCI_GAYA, gaya); });
  $('btn-tutup-papan').onclick = function () { g.layar = layarSebelumPapan; A.tampil(); };
  document.querySelectorAll('.btn-papan').forEach(function (b) { b.onclick = F.bukaPapan; });
  F.htmlSkor = function (L) {
    if (!L.skorRinci) return ''; var h = L.skorRinci, d = F.papanLokal('minggu');
    return '<div class="skor-malam"><small>Skor hari ini</small><b>' + angka(h.total) + '</b>' + (L.skorRekor ? '<i>Rekor baru!</i>' : '') + '<small>Minggu ini ' + angka(d.total) + '</small></div>' + (L.targetBaru || []).map(function (t) { return '<p class="target-baru">Target ' + t.nama + ' tercapai: +' + t.koin + ' koin Amajing</p>'; }).join('');
  };

  // ================= FOTO WARUNG =================
  var fotoCv = null, layarSebelumFoto = 'jeda';
  F.foto = function () {
    if (!F.d3) { A.toast('Foto hanya tersedia di tampilan 3D.', 2); return; }
    var t = g.p ? g.p.tahap : 3, f = D3.foto(1080, 1080), c = f.getContext('2d'), nm = F.namaWarung(t), gr = c.createLinearGradient(0, 780, 0, 1080);
    gr.addColorStop(0, 'rgba(20,16,30,0)'); gr.addColorStop(0.55, 'rgba(20,16,30,.86)'); c.fillStyle = gr; c.fillRect(0, 780, 1080, 300);
    c.textAlign = 'left'; c.fillStyle = '#ffe9b8'; var px = 72; c.font = '900 72px system-ui'; while (px > 34 && c.measureText(nm).width > 960) { px -= 4; c.font = '900 ' + px + 'px system-ui'; } c.fillText(nm, 56, 960);
    c.font = '600 34px system-ui'; c.fillStyle = '#fff8ec'; c.fillText(g.p ? 'Hari ' + g.p.hari + '  -  ' + C.tahap[t].nama + '  -  ' + angka(g.p.total.dilayani + (g.lap && g.layar !== 'malam' ? g.lap.dilayani : 0)) + ' pesanan disajikan' : 'Dari gerobak menjadi kafe', 56, 1010);
    c.font = '600 28px system-ui'; c.fillStyle = 'rgba(255,248,236,.75)'; c.fillText('Warung Kopi Naik Kelas  -  Amajing Labs', 56, 1052);
    fotoCv = f; var v = $('foto-kanvas'); v.width = v.height = 1080; v.getContext('2d').drawImage(f, 0, 0); layarSebelumFoto = g.layar; g.layar = 'foto'; A.tampil();
  };
  function unduhFoto() { var a = document.createElement('a'); a.href = fotoCv.toDataURL('image/jpeg', 0.92); a.download = 'warung-kopiku.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
  $('btn-bagi-foto').onclick = function () {
    fotoCv.toBlob(function (b) {
      var u = location.protocol.indexOf('http') === 0 ? location.origin + location.pathname : '', d = { title: 'Warung Kopi Naik Kelas', text: 'Ini ' + F.namaWarung(g.p ? g.p.tahap : 3) + ' milikku! Coba bangun warungmu sendiri: ' + u };
      try { var f = new File([b], 'warung-kopiku.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { d.files = [f]; navigator.share(d).catch(function () { }); return; } } catch (e) { /* lanjut unduh */ }
      unduhFoto(); A.toast('Foto diunduh. Kirim lewat WhatsApp atau Instagram.', 2.4);
    }, 'image/jpeg', 0.92);
  };
  $('btn-unduh-foto').onclick = unduhFoto; $('btn-tutup-foto').onclick = function () { g.layar = layarSebelumFoto; A.tampil(); };
  document.querySelectorAll('.btn-foto').forEach(function (b) { b.onclick = F.foto; });

  // ================= CADANGAN =================
  F.cadangan = function () { return { gaya: gaya, skor: { hari: skor.hari.slice(-400), klaim: skor.klaim, id: skor.id } }; };
  F.pulihkan = function (d) {
    if (!d) return; if (d.gaya) { var b = rapikanGaya(d.gaya); b.punya = b.punya.concat(gaya.punya.filter(function (i) { return b.punya.indexOf(i) < 0; })); for (var k in gaya) delete gaya[k]; for (k in b) gaya[k] = b[k]; tulis(KUNCI_GAYA, gaya); }
    if (d.skor && Array.isArray(d.skor.hari)) { var ada = {}; skor.hari.forEach(function (x) { ada[x.t] = 1; }); d.skor.hari.forEach(function (x) { if (x && x.t > 0 && x.t <= Date.now() && x.s >= 0 && C.tahap[x.k] && !ada[x.t]) skor.hari.push({ t: +x.t, s: +x.s, h: +x.h, k: +x.k, n: String(x.n || '').slice(0, 20) }); }); tulis(KUNCI_SKOR, skor); }
  };
  F.uji = { skor: function () { return skor; }, d3: function () { return D3; }, model: model, item: ITEM };
  return F;
};
