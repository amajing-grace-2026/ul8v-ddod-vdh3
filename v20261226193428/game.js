// Warung Kopi Naik Kelas — Amajing Labs. Kerangka Amajing Game Studio:
// loop dt, layar, input, simpan, suara prosedural, dan window.STUDIO (test hook, JANGAN dihapus).
(function () {
  'use strict';
  var C = window.CONFIG;
  var cv = document.getElementById('layar');
  var ctx = cv.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var KUNCI_SIMPAN = 'amj-warung-kopi-naik-kelas-v1';
  var BAHAN = {}, nMinum = 0, nMakan = 0; C.bahan.forEach(function (b) { b.no = b.makanan ? ++nMakan : ++nMinum; BAHAN[b.id] = b; });
  var MENU = {}; C.menu.forEach(function (m) { MENU[m.id] = m; });
  var TAHAP_IDX = {}; C.tahap.forEach(function (t, i) { TAHAP_IDX[t.id] = i; });

  function rupiah(n) { var s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-Rp ' : 'Rp ') + s; }
  function batas(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // ---------- ukuran layar ----------
  var W = 0, H = 0, DPR = 1, F = null; // F = fitur.js (3D, gaya, skor, film)
  function ukur() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    if (F && F.uji.d3()) F.uji.d3().ukuran(W, H);
  }

  // ---------- simpan ----------
  // Simpanan memakai kunci tetap per alamat situs, jadi update game TIDAK menghapusnya.
  // Salinan kedua (KUNCI_CADANGAN) dipakai bila simpanan utama rusak.
  var KUNCI_CADANGAN = KUNCI_SIMPAN + '-cadangan';
  function bacaKunci(k) { try { var s = JSON.parse(localStorage.getItem(k)); return s && s.p ? s : null; } catch (e) { return null; } }
  function muatSimpan() { return bacaKunci(KUNCI_SIMPAN) || bacaKunci(KUNCI_CADANGAN); }
  function simpan() {
    try {
      var lama = localStorage.getItem(KUNCI_SIMPAN);
      if (lama) localStorage.setItem(KUNCI_CADANGAN, lama);
      localStorage.setItem(KUNCI_SIMPAN, JSON.stringify({ p: g.p, mute: mute, disimpan: Date.now() }));
    } catch (e) { /* incognito/penuh */ }
  }
  function mintaSimpanPermanen() { // supaya browser (terutama iPhone) tidak menghapus data saat ruang penuh/lama tidak dibuka
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(function (ok) { g.permanen = ok; }); } catch (e) { /* abaikan */ }
  }
  function hapusSimpan() { try { localStorage.removeItem(KUNCI_SIMPAN); localStorage.removeItem(KUNCI_CADANGAN); } catch (e) { /* abaikan */ } }
  var simpanan = muatSimpan();
  var KUNCI_SETELAN = 'amj-warung-kopi-naik-kelas-setelan';
  var setelan = (function () { try { return JSON.parse(localStorage.getItem(KUNCI_SETELAN)) || {}; } catch (e) { return {}; } })();
  function simpanSetelan() { try { localStorage.setItem(KUNCI_SETELAN, JSON.stringify({ mute: mute, musik: laguId, zoom: g.zoom, volMusik: volMusik, volEfek: volEfek, petunjuk: petunjuk, animasi: animasi, getar: getarHp, tampilan: tampilan })); } catch (e) { /* abaikan */ } }
  var volMusik = setelan.volMusik != null ? setelan.volMusik : 0.7, volEfek = setelan.volEfek != null ? setelan.volEfek : 0.8;
  var animasi = setelan.animasi || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'hemat' : 'lengkap');
  var getarHp = setelan.getar !== false;
  var tampilan = setelan.tampilan === '2d' ? '2d' : '3d';
  var petunjuk = setelan.petunjuk || 'selalu'; // 'selalu' = resep selalu tampil di gelembung, 'hafal' = hilang setelah disajikan 3x
  var mute = setelan.mute != null ? !!setelan.mute : !!(simpanan && simpanan.mute);

  // ---------- suara prosedural ----------
  var S = { ok: false };
  function suaraInit() {
    if (S.ok || S.gagal) return;
    try {
      var a = new (window.AudioContext || window.webkitAudioContext)();
      var kp = a.createDynamicsCompressor(); kp.connect(a.destination); // cegah pecah saat musik + efek keras
      var m = a.createGain(); m.connect(kp);
      var sfx = a.createGain(); sfx.connect(m);
      var mus = a.createGain(); mus.connect(m);
      var nb = a.createBuffer(1, a.sampleRate, a.sampleRate), nd = nb.getChannelData(0);
      for (var i = 0; i < nd.length; i++) nd[i] = acak(i + 77) * 2 - 1;
      S = { ok: true, a: a, m: m, mus: mus, sfx: sfx, noise: nb };
      aturVolume();
      suaraMute(mute);
      musikMulai();
    } catch (e) { S = { gagal: true }; }
  }
  // musik dibuat dari nada-nada lembut, jadi butuh penguatan lebih besar daripada efek
  function aturVolume() {
    if (S.ok) { S.mus.gain.value = volMusik * 1.8; S.sfx.gain.value = volEfek * 0.9; volElemen(); }
    document.querySelectorAll('.vol-musik').forEach(function (r) { r.value = Math.round(volMusik * 100); r.nextElementSibling.textContent = Math.round(volMusik * 100) + '%'; });
    document.querySelectorAll('.vol-efek').forEach(function (r) { r.value = Math.round(volEfek * 100); r.nextElementSibling.textContent = Math.round(volEfek * 100) + '%'; });
  }
  document.querySelectorAll('.vol-musik').forEach(function (r) { r.addEventListener('input', function () { suaraInit(); volMusik = r.value / 100; aturVolume(); simpanSetelan(); }); });
  document.querySelectorAll('.vol-efek').forEach(function (r) {
    r.addEventListener('input', function () { suaraInit(); volEfek = r.value / 100; aturVolume(); simpanSetelan(); });
    r.addEventListener('change', function () { bunyi.denting(); }); // contoh bunyi
  });
  function suaraMute(v) {
    mute = v; $('btn-suara').classList.toggle('mati', v);
    if (S.ok) { S.m.gain.value = v ? 0 : 1; volElemen(); }
    simpanSetelan();
  }

  // ---------- musik latar: berkas di musik/ (Amajing Musik), diulang tanpa jeda ----------
  // Lagu susunan kode (LAGU_DEF) tetap ada sebagai cadangan bila berkas gagal dimuat.
  var AKAR_MUSIK = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '') + 'musik/';
  var LAGU = [['santai', 'Santai'], ['ceria', 'Pagi Ceria'], ['gamelan', 'Sore Gamelan'], ['jazz', 'Kafe Jazz'], ['mati', 'Tanpa musik']];
  var laguId = setelan.musik || 'santai';
  var M = { langkah: 0, waktu: 0, timer: null };
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function catat(n, t, dur, tipe, vol, serang) {
    var a = S.a, o = a.createOscillator(), gn = a.createGain();
    o.type = tipe; o.frequency.setValueAtTime(hz(n), t);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + (serang || 0.01)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(S.mus); o.start(t); o.stop(t + dur + 0.05);
  }
  function bel(n, t, vol, dur) { catat(n, t, dur || 1.1, 'sine', vol); var a = S.a, o = a.createOscillator(), gn = a.createGain(); o.frequency.setValueAtTime(hz(n) * 2.76, t); gn.gain.setValueAtTime(vol * 0.3, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.4); o.connect(gn); gn.connect(S.mus); o.start(t); o.stop(t + 0.45); }
  function derau(t, dur, vol, hp) {
    var a = S.a, src = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain();
    src.buffer = S.noise; fl.type = 'highpass'; fl.frequency.value = hp;
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(gn); gn.connect(S.mus); src.start(t, acak(Math.floor(t * 100)) * 0.5); src.stop(t + dur + 0.02);
  }
  function tendang(t, vol) { var a = S.a, o = a.createOscillator(), gn = a.createGain(); o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(gn); gn.connect(S.mus); o.start(t); o.stop(t + 0.25); }
  var LAGU_DEF = {
    santai: { bpm: 76, swing: 0.18, akor: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], nada: [72, 74, 76, 79, 81, 84],
      main: function (s, bar, t, d) {
        var ak = this.akor[bar % 4];
        if (s === 0) ak.forEach(function (n) { catat(n, t, d * 15, 'triangle', 0.028, 0.35); });
        if (s === 0) catat(ak[0] - 12, t, d * 6, 'sine', 0.13); if (s === 10) catat(ak[0] - 5, t, d * 4, 'sine', 0.09);
        if (s === 0 || s === 7 || s === 10) tendang(t, 0.22); if (s === 4 || s === 12) derau(t, 0.12, 0.06, 1800);
        if (s % 2 === 0) derau(t, 0.04, 0.025, 7000);
        var r = acak((bar % 8) * 16 + s + 900); if (s % 2 === 0 && r < 0.3) catat(this.nada[Math.floor(r * 20) % 6], t, d * 3, 'triangle', 0.045);
      } },
    ceria: { bpm: 112, swing: 0, akor: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], nada: [72, 74, 76, 77, 79, 81, 83, 84],
      main: function (s, bar, t, d) {
        var ak = this.akor[bar % 4];
        if (s % 4 === 2) ak.forEach(function (n) { catat(n + 12, t, d * 1.5, 'triangle', 0.03); });
        if (s % 4 === 0) { catat(ak[0] - 12, t, d * 2, 'triangle', 0.11); tendang(t, 0.2); }
        if (s === 4 || s === 12) derau(t, 0.1, 0.07, 1500); if (s % 2 === 1) derau(t, 0.03, 0.02, 8000);
        var r = acak((bar % 4) * 16 + s + 300); if (s % 2 === 0 && r < 0.55) catat(this.nada[Math.floor(r * 40) % 8], t, d * 1.6, 'square', 0.022);
      } },
    gamelan: { bpm: 88, swing: 0, nada: [62, 64, 67, 69, 72, 74, 76],
      main: function (s, bar, t, d) {
        if (s === 0 && bar % 2 === 0) { catat(38, t, 3.5, 'sine', 0.16, 0.02); catat(50, t, 2.5, 'sine', 0.05); }
        if (s === 8) catat(50, t, 1.6, 'sine', 0.08);
        var pola = (bar % 4) * 8 + (s >> 1);
        if (s % 2 === 0) bel(this.nada[Math.floor(acak(pola + 40) * 5)], t, 0.07);
        if (s % 2 === 1 && acak(pola + 500) < 0.45) bel(this.nada[2 + Math.floor(acak(pola + 600) * 5)] + 12, t, 0.03, 0.6);
        if (s === 6 || s === 14 || (s === 11 && bar % 2)) derau(t, 0.06, 0.07, 300);
      } },
    jazz: { bpm: 96, swing: 0.33, akor: [[50, 53, 57, 60, 64], [43, 53, 59, 64], [48, 52, 55, 59, 62], [45, 49, 55, 58]], jalan: [[38, 41, 45, 43], [31, 35, 38, 40], [36, 40, 43, 44], [33, 37, 40, 37]],
      main: function (s, bar, t, d) {
        var i = bar % 4, ak = this.akor[i];
        if (s % 4 === 0) catat(this.jalan[i][s / 4], t, d * 3.6, 'triangle', 0.13);
        if ((s === 2 || s === 7 || (s === 11 && bar % 2)) ) ak.slice(1).forEach(function (n) { catat(n + 12, t, d * 2, 'triangle', 0.022); });
        if (s % 4 === 0 || s % 4 === 3) derau(t, 0.08, 0.02, 9000); if (s === 4 || s === 12) derau(t, 0.18, 0.03, 3000);
        var r = acak((bar % 8) * 16 + s + 1300); if (s % 2 === 0 && r < 0.2) bel(ak[Math.floor(r * 25) % ak.length] + 24, t, 0.04, 0.9);
      } }
  };
  var B = { id: null, status: 'kosong', src: null, gn: null, el: null, minta: 0 }; // lagu berkas yang sedang dipakai
  function berkasStop() {
    B.minta++;
    if (B.src) { var t = S.a.currentTime, s = B.src, n = B.gn; n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, C.musikPudarDetik / 4 + 0.01); s.stop(t + C.musikPudarDetik + 0.1); s.onended = function () { n.disconnect(); }; }
    if (B.el) { B.el.pause(); B.el = null; }
    B.src = B.gn = null; B.id = null; B.status = 'kosong';
  }
  function berkasElemen(id) { // game dibuka dari berkas (klik dua kali): browser melarang fetch, pakai elemen audio
    var e = new Audio(AKAR_MUSIK + id + '.mp3'), no = B.minta; e.loop = true; B.el = e; B.status = 'elemen'; volElemen();
    e.onerror = function () { if (no === B.minta) { B.el = null; B.status = 'gagal'; } };
    var p = e.play(); if (p && p.catch) p.catch(function () { if (no === B.minta && B.el && B.el.error) { B.el = null; B.status = 'gagal'; } });
  }
  function volElemen() { if (B.el) { B.el.volume = Math.min(1, volMusik * 1.8 * C.musikKeras); B.el.muted = mute; } }
  function berkasMulai() {
    if (!S.ok || B.id === laguId) return;
    berkasStop(); if (laguId === 'mati') return;
    var id = B.id = laguId, no = B.minta; B.status = 'memuat';
    if (location.protocol === 'file:') return berkasElemen(id);
    fetch(AKAR_MUSIK + id + '.mp3').then(function (r) { if (!r.ok) throw new Error('musik ' + r.status); return r.arrayBuffer(); })
      .then(function (d) { return new Promise(function (ok, gagal) { S.a.decodeAudioData(d, ok, gagal); }); })
      .then(function (buf) {
        if (no !== B.minta) return; // sudah berganti lagu
        var s = S.a.createBufferSource(), n = S.a.createGain(), t = S.a.currentTime;
        s.buffer = buf; s.loop = true; n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(C.musikKeras, t + C.musikPudarDetik + 0.01);
        s.connect(n); n.connect(S.mus); s.start(); B.src = s; B.gn = n; B.status = 'main';
      }).catch(function () { if (no === B.minta) B.status = 'gagal'; });
  }
  function musikJadwal() {
    if (!S.ok || B.status !== 'gagal' || laguId === 'mati' || S.a.state !== 'running') return;
    var L = LAGU_DEF[laguId], d = 60 / L.bpm / 4;
    if (M.waktu < S.a.currentTime) M.waktu = S.a.currentTime + 0.05;
    while (M.waktu < S.a.currentTime + 0.3) {
      var s = M.langkah % 16, bar = Math.floor(M.langkah / 16);
      L.main(s, bar, M.waktu + (s % 2 ? L.swing * d : 0), d);
      M.waktu += d; M.langkah++;
    }
  }
  function musikMulai() { if (!S.ok) return; M.langkah = 0; M.waktu = S.a.currentTime + 0.1; if (!M.timer) M.timer = setInterval(musikJadwal, 90); berkasMulai(); }
  function labelMusik() {
    var nama = LAGU.filter(function (l) { return l[0] === laguId; })[0][1];
    document.querySelectorAll('.btn-musik').forEach(function (b) { b.textContent = 'Musik: ' + nama; });
  }
  function gantiLagu() {
    suaraInit();
    var i = 0; while (LAGU[i][0] !== laguId) i++;
    laguId = LAGU[(i + 1) % LAGU.length][0];
    labelMusik(); simpanSetelan();
    if (S.ok) { if (S.a.state === 'suspended') S.a.resume(); M.langkah = 0; M.waktu = S.a.currentTime + 0.05; berkasMulai(); }
  }
  document.querySelectorAll('.btn-musik').forEach(function (b) { b.onclick = gantiLagu; });
  labelMusik(); aturVolume();
  function labelPetunjuk() { $('btn-petunjuk').textContent = 'Petunjuk resep: ' + (petunjuk === 'hafal' ? 'hilang setelah hafal' : 'selalu tampil'); }
  $('btn-petunjuk').onclick = function () { petunjuk = petunjuk === 'hafal' ? 'selalu' : 'hafal'; labelPetunjuk(); simpanSetelan(); };
  labelPetunjuk();
  function labelAnimasi() {
    document.body.classList.toggle('hemat', animasi === 'hemat');
    $('btn-animasi').textContent = 'Animasi: ' + animasi; $('btn-getar').textContent = 'Getar HP: ' + (getarHp ? 'nyala' : 'mati');
    $('btn-getar').hidden = !navigator.vibrate;
  }
  $('btn-animasi').onclick = function () { animasi = animasi === 'hemat' ? 'lengkap' : 'hemat'; labelAnimasi(); simpanSetelan(); };
  $('btn-getar').onclick = function () { getarHp = !getarHp; labelAnimasi(); simpanSetelan(); if (getarHp) getar(60); };
  labelAnimasi();
  function nada(f1, f2, dur, tipe, vol, tunda) {
    if (!S.ok || mute) return;
    var a = S.a, t = a.currentTime + (tunda || 0), o = a.createOscillator(), gn = a.createGain();
    o.type = tipe || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + dur);
    gn.gain.setValueAtTime(vol || 0.2, t); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn); gn.connect(S.sfx); o.start(t); o.stop(t + dur + 0.02);
  }
  var bunyi = {
    bahan: function () { nada(900, 700, 0.06, 'triangle', 0.12); },
    denting: function () { nada(1320, 1320, 0.25, 'sine', 0.18); nada(1760, 1760, 0.3, 'sine', 0.12, 0.08); },
    kasir: function () { nada(880, 880, 0.08, 'square', 0.08); nada(1320, 1320, 0.15, 'square', 0.08, 0.09); },
    salah: function () { nada(220, 160, 0.25, 'sawtooth', 0.15); },
    pergi: function () { nada(330, 200, 0.4, 'triangle', 0.15); },
    malam: function () { nada(523, 523, 0.3, 'sine', 0.15); nada(659, 659, 0.3, 'sine', 0.15, 0.15); nada(784, 784, 0.5, 'sine', 0.15, 0.3); }
  };

  // ---------- state ----------
  var g = { layar: 'judul', waktu: 0, frame: 0, vt: 0, antre: [], gelas: [], teks: [], keluar: [], aksiT: 0, baristaAksi: 0,
    zoom: setelan.zoom || 1, panX: 0, panY: 0, bos: null, boost: null };
  var idPel = 0;
  function progresBaru() {
    return { hari: 1, uang: C.uangAwal, rep: C.reputasiAwal, tahap: 0, punya: {}, menu: { kopihitam: true, tehmanis: true },
      hafal: {}, nunggak: 0, total: { dilayani: 0, pergi: 0, pendapatan: 0 }, lapTerakhir: null };
  }
  function tahap() { return C.tahap[g.p.tahap]; }
  function punya(id) { return !!g.p.punya[id]; }
  function diKafe() { return !!(g.p && g.p.tahap >= 3); }
  var PEMILIK = {}; C.pemilik.forEach(function (o) { PEMILIK[o.id] = o; });
  function pemilik() { return g.p && g.p.pemilik ? PEMILIK[g.p.pemilik] : null; }
  function efek(k) { var o = pemilik(); return o && o.efek[k] ? o.efek[k] : 1; }
  function hargaBahan(b) { return Math.round((b.beli || 0) * efek('bahan')); }
  function sewaHarian(t) { return Math.round((t || tahap()).sewa * efek('sewa') / 500) * 500; }
  function syaratOk(s) {
    if (!s) return true;
    if (s.indexOf('menu:') === 0) return !!g.p.menu[s.slice(5)];
    if (s === 'dapur') return diKafe() && g.p.kafe.dapur;
    return punya(s);
  }
  function lampuMati() { return g.kejadian && g.kejadian.id === 'matilampu' && !punya('genset'); }
  function pakaiStok(b) { return diKafe() && !b.tanpaStok; }
  function stok(id) { return g.p.stok[id] || 0; }
  function bahanTerbuka(id) { // boleh dipesan pelanggan (tanpa melihat stok)
    var b = BAHAN[id];
    if (!syaratOk(b.butuh)) return false;
    if (id === 'es' && lampuMati()) return false;
    return true;
  }
  function bahanAda(id) { return bahanTerbuka(id) && (!pakaiStok(BAHAN[id]) || stok(id) > 0); }
  function menuBisa(m) { return g.p.menu[m.id] && m.resep.every(bahanTerbuka) && (!m.makanan || diKafe()); }
  function kapasitas() {
    if (!diKafe()) return tahap().antre + (punya('meja1') ? 1 : 0) + (punya('meja2') ? 1 : 0);
    var kotor = (g.meja || []).filter(function (m) { return m.kotor; }).length;
    return batas(C.kafeAntreDasar + g.p.kafe.meja - kotor, 2, C.kafeAntreMaks);
  }
  function diskonHariIni() { return g.iklanHari && g.iklanHari.diskon ? g.iklanHari.diskon : 0; }
  function hargaJual(m) { return Math.round(m.harga * tahap().hargaKali * efek('harga') * (EV && m.id === EV.menu ? 1 + EV.hargaNaik : 1) * (1 + C.ngHarga * (g.p.ng || 0)) * (1 - diskonHariIni()) / 500) * 500; }
  function rapikanProgres(p) { // simpanan lama -> lengkapi data baru
    if (!p.kafe) p.kafe = { meja: 1, dekor: 0, dapur: false };
    if (!p.staf) p.staf = { kasir: null, barista: null, pelayan: null };
    if (!p.stok) p.stok = {};
    if (!p.pakaiKemarin) p.pakaiKemarin = {};
    if (p.belanjaMalam == null) p.belanjaMalam = 0;
    if (p.iklan === undefined) p.iklan = null;
    if (!p.langganan) p.langganan = {};
    return p;
  }

  function mulaiBaru(idPemilik, opsi) {
    opsi = opsi || {}; mintaSimpanPermanen(); g.p = rapikanProgres(progresBaru()); g.p.pemilik = idPemilik || null;
    g.p.mode = opsi.mode || 'cerita'; g.p.ng = opsi.ng || 0; g.p.uang += C.ngModal * g.p.ng; if (idPemilik) { stat().pemilik[idPemilik] = 1; simpanCapaian(); } hapusSimpan(); mulaiHari(); }
  var pilihMode = 'cerita', pilihNG = 0;
  function ngTersedia() { return Math.min(C.ngMaks, stat().selesai || 0); }
  function renderOpsiMain() {
    var box = $('opsi-main'), maksNG = ngTersedia(), h = '';
    h += '<div class="baris-opsi">Mode: <button data-mode="cerita" class="' + (pilihMode === 'cerita' ? 'aktif' : '') + '">Cerita 30 hari</button><button data-mode="bebas" class="' + (pilihMode === 'bebas' ? 'aktif' : '') + '">Tanpa batas</button></div>';
    h += '<div class="ket">' + (pilihMode === 'bebas' ? 'Tanpa batas: tidak ada hari ke-30, bermain sampai bangkrut atau sesukamu.' : 'Cerita: capai Kafe di ruko sebelum hari ke-30.') + '</div>';
    if (maksNG > 0) {
      h += '<div class="baris-opsi">New Game+: ';
      for (var i = 0; i <= maksNG; i++) h += '<button data-ng="' + i + '" class="' + (pilihNG === i ? 'aktif' : '') + '">' + (i ? i : 'Off') + '</button>';
      h += '</div><div class="ket">' + (pilihNG ? 'NG+' + pilihNG + ': modal +' + rupiah(C.ngModal * pilihNG) + ', harga +' + Math.round(C.ngHarga * pilihNG * 100) + '%, tamu ' + Math.round(C.ngSabar * pilihNG * 100) + '% kurang sabar.' : 'Kamu sudah tamat ' + (stat().selesai || 0) + ' kali. Pilih level New Game+ untuk tantangan lebih.') + '</div>';
    } else h += '<div class="ket">New Game+ terbuka setelah kamu menamatkan permainan tanpa bangkrut.</div>';
    box.innerHTML = h;
    box.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { pilihMode = b.dataset.mode; renderOpsiMain(); }; });
    box.querySelectorAll('[data-ng]').forEach(function (b) { b.onclick = function () { pilihNG = +b.dataset.ng; renderOpsiMain(); }; });
  }
  function bukaPilihPemilik(ng) {
    if (ng != null) pilihNG = Math.min(ng, ngTersedia());
    if (pilihNG > ngTersedia()) pilihNG = 0;
    renderOpsiMain();
    var sl = muatSimpan(); $('peringatan-baru').hidden = !sl;
    if (sl) $('peringatan-baru').textContent = 'Progres Hari ' + sl.p.hari + ' (' + C.tahap[sl.p.tahap].nama + ') akan diganti setelah hari pertama yang baru selesai. Buat kode cadangan dulu bila ingin menyimpannya.';
    var box = $('daftar-pemilik'); box.innerHTML = '';
    C.pemilik.forEach(function (o) {
      var k = el('button', 'kartu-pemilik', '<canvas width="84" height="96"></canvas><span><b>' + o.nama + '</b> <i>' + o.julukan + '</i><em>' + o.buff + '</em>' + o.cerita + '</span>');
      k.onclick = function () { suaraInit(); var mulai = function () { mulaiBaru(o.id, { mode: pilihMode, ng: pilihNG }); }; if (pilihNG) mulai(); else F.film(o, mulai); };
      box.appendChild(k);
      gambarPotret(k.querySelector('canvas'), o.rupa);
    });
    $('pemilik').scrollTop = 0;
    g.layar = 'pemilik'; tampil();
  }
  $('btn-ngplus').onclick = function () { bukaPilihPemilik(ngTersedia()); };
  $('btn-batal-pemilik').onclick = function () { g.layar = 'judul'; tampil(); };
  function lanjutSimpanan() {
    mintaSimpanPermanen();
    g.p = rapikanProgres(simpanan.p);
    if (g.p.lapTerakhir) { g.lap = g.p.lapTerakhir; bukaMalam(); } else mulaiHari();
  }

  function pilihKejadian() {
    if (g.p.hari <= 2) return C.kejadian[0];
    var bobotK = function (k) { return k.bobot * (EV && EV.hujanBobot && k.id === 'hujan' ? EV.hujanBobot : 1); };
    var total = 0; C.kejadian.forEach(function (k) { total += bobotK(k); });
    var r = RNG.range(0, total);
    for (var i = 0; i < C.kejadian.length; i++) { r -= bobotK(C.kejadian[i]); if (r <= 0) return C.kejadian[i]; }
    return C.kejadian[0];
  }

  function mulaiHari() {
    suaraInit(); if (S.ok && S.a.state === 'suspended') S.a.resume();
    F.antarUlang(); g.layar = 'main'; g.waktu = 0; g.antre = []; g.gelas = []; g.teks = []; g.keluar = [];
    g.kejadian = pilihKejadian(); g.rombonganSudah = false; g.bos = null; g.boost = null;
    g.bosJadwal = g.p.hari >= C.bosMulaiHari && acak(g.p.hari * 13 + 2) < C.bosPeluang ? C.hariDetik * (0.15 + acak(g.p.hari * 13 + 1) * 0.5) : -1;
    g.hitungDatang = 1.5; g.baristaHitung = 0;
    g.lap = { hari: g.p.hari, kejadian: g.kejadian.id, penjualan: 0, tip: 0, modal: 0, buang: 0, sewa: 0, gaji: 0, dilayani: 0, pergi: 0, batal: 0, salah: 0, barista: 0, bonus: 0,
      kafe: diKafe(), belanja: 0, biayaIklan: 0, kasHilang: 0, habis: 0, salahStaf: 0, pakai: {}, habisBahan: {}, makanan: 0,
      menuSaji: {}, cepat: 0, misiHadiah: 0, capaianHadiah: 0, tetap: [] };
    g.jadwalTetap = jadwalLangganan(); g.jadwalVip = jadwalVip(); g.latte = null; g.kombo = 0; g.komboT = 0;
    g.misi = buatMisi(); g.lap.misi = g.misi;
    g.iklanHari = null; g.target = null; g.racikTab = 'minum'; g.pelayanHitung = 0; g.pelayanTugas = -1; g.pelayanTunggu = 0;
    if (diKafe()) {
      g.meja = mejaList(3, false, punya).map(function () { return { kotor: false }; });
      g.lap.belanja = g.p.belanjaMalam; g.p.belanjaMalam = 0; g.lap.iklanBayar = g.p.iklanMalam || 0; g.p.iklanMalam = 0;
      var ik = g.p.iklan;
      if (ik) {
        var d = iklanDef(ik.id), daftarKali = ik.gagal ? d.kaliGagal : d.kali;
        g.iklanHari = { id: ik.id, nama: d.nama, kali: daftarKali[ik.hariKe] || 1, diskon: d.diskon || 0, hariKe: ik.hariKe, lama: d.kali.length, gagal: ik.gagal };
        g.lap.biayaIklan = Math.round(d.biaya / d.kali.length); g.lap.iklan = g.iklanHari;
      }
      if (!g.pelayan) g.pelayan = { vx: 6.4, vy: 2.0, jalan: 0 };
    } else g.meja = [];
    buatTombolBahan(); renderGelas();
    kartuHari(); uangTampil = null;
    if (g.p.hari > 1) tampilMisi(4); // hari 1: jangan menutupi pesanan pertama
    if (!manual) terapkanBonusHarian();
    tampil();
  }

  // ---------- pelanggan ----------
  var WARNA_BAJU = ['#e0533d', '#3d7fe0', '#6aa84f', '#c27ba0', '#f1c232', '#45818e', '#e69138', '#8e7cc3'];
  function jedaDatang() {
    var k = g.kejadian, kali = k.datangKali;
    if (k.id === 'hujan' && punya('payung')) kali = 1;
    var rep = 1 + C.repPengaruhDatang * (0.5 - g.p.rep / 100);
    var kafe = 1;
    if (diKafe()) kafe = (1 - C.dekorDatang * g.p.kafe.dekor) / (g.iklanHari ? g.iklanHari.kali : 1);
    return tahap().datangTiap * kali * rep * kafe * eventKaliDatang() / efek('datang') * (punya('neon') ? C.neonKali : 1) * RNG.range(1 - C.datangAcak, 1 + C.datangAcak);
  }
  function sabarKasir() {
    var k = g.p.staf.kasir;
    if (!diKafe()) return 1;
    return k ? 0.95 + 0.04 * (k.cepat + k.ramah) : C.tanpaKasirSabar;
  }
  function tambahPelanggan(diam, opsi) {
    opsi = opsi || {}; var tt = opsi.tetap ? LANGGANAN[opsi.tetap] : null;
    if (g.antre.length >= kapasitas()) {
      if (!diam) { // antrean penuh: pelanggan batal datang
        g.lap.batal++; g.p.rep = batas(g.p.rep - C.repBatal * (diKafe() ? C.repBatalKafe : 1), 0, 100);
        if (g.frame - (g.batalTerakhir || -999) > 240) { toast('Antrean penuh, pelanggan batal mampir', 1.4); g.batalTerakhir = g.frame; }
      }
      return false;
    }
    var pilihan = C.menu.filter(menuBisa);
    var fav = tt ? tt.favorit.filter(function (id) { return MENU[id] && menuBisa(MENU[id]); }) : [];
    var adaMakan = pilihan.some(function (m) { return m.makanan; });
    if (opsi.vip) { if (!menuBisa(MENU[C.latte.menu])) return false; pilihan = [MENU[C.latte.menu]]; }
    else if (fav.length) pilihan = [MENU[fav[(g.p.langganan[tt.id] || 0) % fav.length]]];
    else if (adaMakan) { var mauMakan = RNG.next() < C.makananPeluang; pilihan = pilihan.filter(function (m) { return !!m.makanan === mauMakan; }); }
    var bobot = pilihan.map(function (m) {
      return (g.kejadian.id === 'hujan' && m.resep.indexOf('es') < 0 ? 2 : 1) * (EV && m.id === EV.menu ? EV.bobotMenu : 1);
    });
    var total = bobot.reduce(function (a, b) { return a + b; }, 0), r = RNG.range(0, total), m = pilihan[0];
    for (var i = 0; i < pilihan.length; i++) { r -= bobot[i]; if (r <= 0) { m = pilihan[i]; break; } }
    var sabar = (C.sabarDasar + Math.max(0, m.resep.length - 2) * 3) * (punya('speaker') ? C.sabarSpeakerKali : 1) * g.kejadian.sabarKali * sabarKasir() * efek('sabar') * (tt ? C.langganan.sabarKali : 1) * (opsi.vip ? C.latte.sabarKali : 1) * (1 - C.ngSabar * (g.p.ng || 0));
    idPel++;
    var kosong = m.resep.filter(function (b) { return pakaiStok(BAHAN[b]) && stok(b) <= 0; });
    if (kosong.length) { // bahan habis: tamu kecewa dan pergi
      g.lap.habis++; kosong.forEach(function (b) { g.lap.habisBahan[b] = (g.lap.habisBahan[b] || 0) + 1; });
      g.p.rep = batas(g.p.rep - C.repHabis, 0, 100);
      var px = 1.2 + g.antre.length + (acak(idPel) < 0.5 ? -2.4 : 2.4);
      teksMelayang(m.nama + ' habis!', px, 5.0, '#ff9b8a');
      g.keluar.push({ id: idPel, vx: px, vy: 5.35, warna: WARNA_BAJU[idPel % 8], rupa: rupaDari(idPel), jalan: 0, marah: true, cepat: 2.2, duduk: 0, kursi: -1, rute: [[px < 3 ? -16 : 24, 5.35]] });
      return false;
    }
    var no = 1; while (g.antre.some(function (q) { return q.no === no; })) no++; // nomor terkecil yang belum dipakai
    g.antre.push({ id: idPel, no: no, menu: m.id, sabar: sabar, sabarMaks: sabar, tetap: tt ? tt.id : null, vip: !!opsi.vip, warna: opsi.vip ? RUPA_VIP.baju : tt ? tt.rupa.baju : WARNA_BAJU[RNG.int(0, WARNA_BAJU.length - 1)], rupa: opsi.vip ? RUPA_VIP : tt ? tt.rupa : rupaDari(idPel), vx: 1.2 + g.antre.length + (acak(idPel) < 0.5 ? -2.4 : 2.4), vy: 5.35, jalan: 0 });
    return true;
  }

  // ---------- racik & sajikan ----------
  function tambahBahan(id) {
    if (g.layar !== 'main' || !BAHAN[id] || !bahanAda(id) || g.gelas.length >= 6) return;
    g.gelas.push(id); g.aksiT = 0.25; bunyi.bahan();
    if (pakaiStok(BAHAN[id])) { g.p.stok[id]--; g.lap.pakai[id] = (g.lap.pakai[id] || 0) + 1; perbaruiStokTombol(); }
    renderGelas();
  }
  function buang() {
    if (!g.gelas.length) return;
    if (diKafe()) { g.lap.buang += g.gelas.reduce(function (s, b) { return s + (BAHAN[b].beli || 0); }, 0); g.gelas = []; renderGelas(); return; } // stok sudah terpakai
    var rugi = g.gelas.length * C.bahanTerbuang;
    g.p.uang -= rugi; g.lap.buang += rugi; g.gelas = []; renderGelas();
  }
  function tamuTarget() {
    var t = null;
    for (var i = 0; i < g.antre.length; i++) if (g.antre[i].id === g.target) t = g.antre[i];
    if (!t && g.antre.length) { t = g.antre[0]; g.target = t.id; }
    return t;
  }
  function pilihTamu(arah) {
    if (!g.antre.length) return;
    var t = tamuTarget(), i = g.antre.indexOf(t);
    g.target = g.antre[(i + arah + g.antre.length) % g.antre.length].id;
  }
  function salahSaji(p, olehStaf) {
    if (!olehStaf) putusKombo('salah saji');
    g.lap.salah++; if (olehStaf) g.lap.salahStaf++;
    g.p.rep = batas(g.p.rep - C.repSalahSaji, 0, 100);
    p.sabar = Math.max(1, p.sabar - p.sabarMaks * C.salahSajiSabar);
    teksMelayang(olehStaf ? 'Barista salah racik!' : 'Salah pesanan!', p.vx, p.vy, '#ff9b8a');
    bunyi.salah(); if (!olehStaf) efekSalah();
    if (!olehStaf) toast('Salah! Tamu ini pesan ' + MENU[p.menu].nama + '. Reputasi -' + C.repSalahSaji, 1.8);
  }
  function cocok(resep, gelas) {
    if (resep.length !== gelas.length) return false;
    var a = resep.slice().sort().join(','), b = gelas.slice().sort().join(',');
    return a === b;
  }
  function sajikan() {
    if (g.layar !== 'main' || !g.gelas.length) return;
    if (diKafe()) { // di kafe: sajikan ke tamu yang dipilih
      var t = tamuTarget();
      if (!t) { toast('Belum ada tamu', 1.2); return; }
      if (cocok(MENU[t.menu].resep, g.gelas) && t.vip) { mulaiLatte(t); return; }
      if (cocok(MENU[t.menu].resep, g.gelas)) layani(t, false); else { salahSaji(t, false); g.lap.buang += g.gelas.reduce(function (s, b) { return s + (BAHAN[b].beli || 0); }, 0); }
      g.gelas = []; renderGelas();
      return;
    }
    var pilih = null;
    for (var i = 0; i < g.antre.length; i++) {
      var p = g.antre[i];
      if (cocok(MENU[p.menu].resep, g.gelas) && (!pilih || p.sabar < pilih.sabar)) pilih = p;
    }
    if (!pilih) {
      g.lap.salah++; g.p.rep = batas(g.p.rep - C.repSalah, 0, 100);
      buang(); bunyi.salah(); efekSalah(); putusKombo(); toast('Tidak ada yang pesan racikan itu', 1.4);
      return;
    }
    if (pilih.vip) { mulaiLatte(pilih); return; }
    layani(pilih, false);
    g.gelas = []; renderGelas();
  }
  function layani(p, olehBarista) {
    var m = MENU[p.menu], harga = hargaJual(m), sisa = p.sabar / p.sabarMaks;
    var tipKali = 1;
    if (diKafe()) { var pl = g.p.staf.pelayan; tipKali = 1 + C.dekorTip * g.p.kafe.dekor + (pl ? 0.03 * pl.ramah : 0); }
    if (p.tetap) tipKali *= C.langganan.tipKali;
    if (p.latteKali) tipKali *= p.latteKali;
    if (!olehBarista) { g.kombo = g.kombo && g.waktu - g.komboT <= C.komboJeda ? g.kombo + 1 : 1; g.komboT = g.waktu; g.lap.komboMaks = Math.max(g.lap.komboMaks || 0, g.kombo); tipKali *= komboKali(); }
    var tip = olehBarista ? 0 : Math.round(harga * C.tipMaks * tipKali * batas((sisa - 0.3) / 0.7, 0, 1) * (0.5 + g.p.rep / 200) / 100) * 100;
    var modal = diKafe() ? 0 : Math.round(harga * C.modalPersen * efek('bahan')); // di kafe modal sudah dibayar lewat stok
    var kali = g.boost ? g.boost.kali : 1, dapat = Math.round((harga + tip) * kali);
    var ks = g.p.staf.kasir, hilang = diKafe() && ks ? Math.round(dapat * C.kasirBocor * (5 - ks.teliti) / 100) * 100 : 0;
    g.p.uang += dapat - modal - hilang; g.lap.bonus += dapat - harga - tip; g.lap.kasHilang += hilang;
    g.lap.penjualan += harga; g.lap.tip += tip; g.lap.modal += modal; g.lap.dilayani++;
    if (m.makanan) g.lap.makanan++;
    g.lap.menuSaji[m.id] = (g.lap.menuSaji[m.id] || 0) + 1; if (!olehBarista && sisa > 0.6) g.lap.cepat++; stat().gelas++;
    if (olehBarista) g.lap.barista++; else g.p.hafal[m.id] = (g.p.hafal[m.id] || 0) + 1;
    g.p.rep = batas(g.p.rep + (C.repDilayani + (!olehBarista && sisa > 0.6 ? C.repCepat : 0)) * (diKafe() ? C.repKafeKali : 1), 0, 100);
    var idx = g.antre.indexOf(p); g.antre.splice(idx, 1);
    teksMelayang('+' + rupiah(dapat) + (kali > 1 ? ' (x' + kali + ')' : tip ? ' (tip)' : ''), p.vx, p.vy, kali > 1 ? '#ffd27a' : '#b9e6a0');
    bunyi.denting(); bunyi.kasir(); pulang(p, 'puas');
    if (!olehBarista) F.antar(g.keluar[g.keluar.length - 1]);
    if (p.tetap) akrabTetap(p, true);
    if (!olehBarista) umumkanKombo(p);
    koinTerbang(p, tip ? 4 : 2); komentar(p);
    cekMisi(false);
  }
  function pelangganPergi(p) {
    var idx = g.antre.indexOf(p); g.antre.splice(idx, 1);
    g.lap.pergi++; g.p.rep = batas(g.p.rep - C.repPergi * (diKafe() ? C.repPergiKafe : 1), 0, 100);
    teksMelayang('Pergi! -reputasi', p.vx, p.vy, '#ff9b8a'); bunyi.pergi(); pulang(p, 'marah');
    if (p.tetap) akrabTetap(p, false);
    putusKombo('tamu pergi');
  }

  // ---------- gerak visual pelanggan (tidak memengaruhi hitungan gameplay) ----------
  function pulang(p, jenis) {
    var o = { id: p.id, vx: p.vx, vy: p.vy, warna: p.warna, rupa: p.rupa, jalan: 0, puas: jenis === 'puas', marah: jenis === 'marah', cepat: jenis === 'marah' ? 2.6 : 1.6, duduk: 0, kursi: -1, rute: [] };
    if (o.puas && g.p.tahap >= 1 && acak(p.id * 5 + 3) < (diKafe() ? C.duduKafePeluang : 0.55)) {
      var kursi = kursiList();
      for (var k = 0; k < kursi.length; k++) {
        if (diKafe() && g.meja[k >> 1] && g.meja[k >> 1].kotor) continue;
        if (!g.keluar.some(function (q) { return q.kursi === k; })) { o.kursi = k; o.duduk = 10 + acak(p.id) * 10; o.rute = [[kursi[k][0], kursi[k][1]]]; break; }
      }
    }
    if (o.kursi < 0) o.rute = [[o.vx, 5.35], [o.marah ? -16 : 24, 5.35]];
    g.keluar.push(o);
  }
  function gerak(o, tx, ty, dt, v) {
    var dx = tx - o.vx, dy = ty - o.vy, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 0.01) { o.jalan = 0; return true; }
    var s = Math.min(d, v * dt); o.vx += dx / d * s; o.vy += dy / d * s; o.jalan = (o.jalan || 0) + s * 9;
    return s >= d;
  }
  function animVisual(dt) {
    g.vt += dt;
    if (g.aksiT > 0) g.aksiT -= dt;
    if (g.baristaAksi > 0) g.baristaAksi -= dt;
    // tamu yang sudah dilayani menunggu gelasnya diantar; barisan baru maju sesudah itu
    var ditahan = g.keluar.some(function (o) { return o.tahan > 0; });
    F.antarTik(dt);
    g.antre.forEach(function (p, i) { if (ditahan && p.vy <= 2.56) { p.jalan = 0; return; } gerak(p, 1.2 + i, 2.55, dt, 2.6); });
    for (var k = g.keluar.length - 1; k >= 0; k--) {
      var o = g.keluar[k];
      if (o.tahan > 0) { o.tahan -= dt; o.jalan = 0; continue; }
      if (!o.rute.length) {
        if (o.duduk > 0) { o.duduk -= dt; if (o.duduk <= 0) { if (diKafe() && g.layar === 'main' && g.meja[o.kursi >> 1]) g.meja[o.kursi >> 1].kotor = true; o.kursi = -1; o.puas = false; o.rute = [[o.vx, 5.35], [24, 5.35]]; } }
        else g.keluar.splice(k, 1);
        continue;
      }
      if (gerak(o, o.rute[0][0], o.rute[0][1], dt, o.cepat)) { o.rute.shift(); if (!o.rute.length && o.duduk > 0) o.jalan = 0; }
    }
  }

  // ---------- data & cadangan (kode bisa dipindah ke HP lain / alamat baru) ----------
  var AWALAN_KODE = 'WKNK1.', layarSebelumData = 'judul';
  function buatKode() {
    var s = muatSimpan(); if (!s) return null;
    var isi = JSON.stringify({ s: s, setelan: setelan, capaian: capaian, v2: F.cadangan(), dibuat: Date.now() });
    return AWALAN_KODE + btoa(unescape(encodeURIComponent(isi)));
  }
  function bacaKode(kode) {
    kode = (kode || '').replace(/\s+/g, '');
    if (kode.indexOf(AWALAN_KODE) !== 0) return null;
    try { var d = JSON.parse(decodeURIComponent(escape(atob(kode.slice(AWALAN_KODE.length))))); return d && d.s && d.s.p && d.s.p.hari ? d : null; } catch (e) { return null; }
  }
  function pulihkan(kode) {
    var d = bacaKode(kode);
    if (!d) return 'Kode tidak valid. Pastikan disalin lengkap, diawali ' + AWALAN_KODE;
    var kini = muatSimpan();
    if (kini && g.konfirmPulih !== kode) { g.konfirmPulih = kode; return 'Progres di HP ini (Hari ' + kini.p.hari + ') akan diganti cadangan (Hari ' + d.s.p.hari + '). Tekan Pulihkan sekali lagi untuk yakin.'; }
    g.konfirmPulih = null;
    try { localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(d.s)); } catch (e) { return 'Gagal menyimpan: ruang penyimpanan browser penuh atau mode penyamaran.'; }
    simpanan = muatSimpan(); rapikanProgres(simpanan.p); F.pulihkan(d.v2);
    if (d.capaian && d.capaian.dapat) { // gabungkan pencapaian: ambil yang terbanyak
      Object.keys(d.capaian.dapat).forEach(function (k) { if (!capaian.dapat[k]) capaian.dapat[k] = d.capaian.dapat[k]; });
      ['gelas', 'bos', 'misi', 'bangkrut'].forEach(function (k) { capaian.stat[k] = Math.max(capaian.stat[k] || 0, (d.capaian.stat || {})[k] || 0); });
      Object.keys((d.capaian.stat || {}).pemilik || {}).forEach(function (k) { capaian.stat.pemilik[k] = 1; });
      simpanCapaian(); labelCapaian();
    }
    return 'OK';
  }
  function statusData() {
    var s = muatSimpan();
    $('data-status').textContent = s ? 'Simpanan sekarang: Hari ' + s.p.hari + ' - ' + C.tahap[s.p.tahap].nama + ' - ' + rupiah(s.p.uang) + '.' : 'Belum ada progres tersimpan di HP ini.';
  }
  function bukaData() {
    if (g.layar === 'data') return;
    layarSebelumData = g.layar; g.layar = 'data'; $('kode-data').value = ''; statusData(); tampil();
  }
  document.querySelectorAll('.btn-data').forEach(function (b) { b.onclick = bukaData; });
  $('btn-tutup-data').onclick = function () { g.layar = layarSebelumData; tampil(); };
  $('btn-buat-kode').onclick = function () {
    var k = buatKode();
    $('kode-data').value = k || ''; toast(k ? 'Kode cadangan dibuat. Salin atau unduh.' : 'Belum ada progres untuk dicadangkan.', 2);
  };
  $('btn-salin-kode').onclick = function () {
    var t = $('kode-data'); if (!t.value) t.value = buatKode() || '';
    if (!t.value) return;
    t.select();
    var ok = function () { toast('Kode disalin', 1.4); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, function () { try { document.execCommand('copy'); ok(); } catch (e) { /* abaikan */ } });
    else { try { document.execCommand('copy'); ok(); } catch (e) { /* abaikan */ } }
  };
  $('btn-unduh-kode').onclick = function () {
    var k = $('kode-data').value || buatKode(); if (!k) return toast('Belum ada progres untuk dicadangkan.', 2);
    var s = muatSimpan(), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([k], { type: 'text/plain' }));
    a.download = 'warung-kopi-cadangan-hari-' + s.p.hari + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
  };
  function selesaiPulih(hasil) {
    if (hasil !== 'OK') { toast(hasil, 2.6); return; }
    toast('Progres dipulihkan!', 2); statusData();
    g.layar = 'judul'; tampil();
  }
  $('btn-pulihkan').onclick = function () { selesaiPulih(pulihkan($('kode-data').value)); };
  $('btn-pilih-file').onclick = function () { $('file-data').click(); };
  $('file-data').onchange = function () {
    var f = this.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { selesaiPulih(pulihkan(String(r.result))); }; r.readAsText(f);
    this.value = '';
  };

  // ---------- pelanggan tetap ----------
  var LANGGANAN = {}; C.langganan.orang.forEach(function (o) { LANGGANAN[o.id] = o; });
  function jadwalLangganan() {
    var h = g.p.hari, L = C.langganan, n = L.perHari[0] + Math.floor(acak(h * 17 + 3) * (L.perHari[1] - L.perHari[0] + 1)), ids = [];
    for (var i = 0; ids.length < n && i < 30; i++) { var o = L.orang[Math.floor(acak(h * 23 + i * 7) * L.orang.length)]; if (ids.indexOf(o.id) < 0) ids.push(o.id); }
    return ids.map(function (id, k) { return { id: id, waktu: C.hariDetik * (0.12 + 0.65 * acak(h * 29 + k * 11)), datang: false }; });
  }
  // ---------- tamu VIP & mini-game latte art ----------
  function jadwalVip() {
    var LT = C.latte, h = g.p.hari;
    if (g.p.tahap < LT.tahapMin || !g.p.menu[LT.menu]) return [];
    var n = LT.perHari[0] + Math.floor(acak(h * 41 + 9) * (LT.perHari[1] - LT.perHari[0] + 1)), a = [];
    for (var i = 0; i < n; i++) a.push({ waktu: C.hariDetik * (0.2 + 0.6 * acak(h * 43 + i * 5)), datang: false });
    return a;
  }
  var RUPA_VIP = { kulit: '#f1c27d', rambut: 'ikat', wr: '#2b2018', kain: '#f1c232', celana: '#1d1d24', baju: '#8e3b46' };
  function mulaiLatte(p) {
    g.latte = { p: p, putaran: 0, hasil: [], pos: 0, arah: 1, jeda: 0, selesai: false };
    $('latte-teks').textContent = 'Putaran 1 dari 3: ketuk Tuang saat penanda di zona emas.';
    $('btn-tuang').disabled = false;
    g.layar = 'latte'; tampil(); gambarLatte();
  }
  function latteUpdate(dt) {
    var L = g.latte; if (!L) return;
    if (L.jeda > 0) { L.jeda -= dt; if (L.jeda <= 0 && L.selesai) selesaiLatte(); gambarLatte(); return; }
    var v = C.latte.kecepatan[Math.min(L.putaran, 2)] * 2;
    L.pos += L.arah * v * dt;
    if (L.pos > 1) { L.pos = 2 - L.pos; L.arah = -1; } else if (L.pos < 0) { L.pos = -L.pos; L.arah = 1; }
    gambarLatte();
  }
  function tuang() {
    var L = g.latte; if (!L || L.jeda > 0 || L.selesai) return;
    var z = C.latte.zona[L.putaran], ok = Math.abs(L.pos - 0.5) <= z / 2;
    L.hasil.push(ok); L.putaran++;
    if (ok) nada(700 + L.putaran * 150, 900 + L.putaran * 150, 0.18, 'sine', 0.15); else bunyi.salah();
    if (L.putaran >= 3) {
      L.selesai = true; L.jeda = 1.4; $('btn-tuang').disabled = true;
      var b = L.hasil.filter(Boolean).length;
      $('latte-teks').textContent = ['Yah, bentuknya berantakan...', 'Lumayan! 1 bintang.', 'Cantik! 2 bintang.', 'Sempurna! 3 bintang, Tamu VIP terkesan!'][b];
    } else { L.jeda = 0.5; $('latte-teks').textContent = (ok ? 'Bagus! ' : 'Meleset. ') + 'Putaran ' + (L.putaran + 1) + ' dari 3, lebih cepat.'; }
    gambarLatte();
  }
  function selesaiLatte() {
    var L = g.latte, b = L.hasil.filter(Boolean).length; g.latte = null;
    L.p.latteKali = C.latte.tipKali[b];
    g.lap.latte = (g.lap.latte || 0) + 1; g.lap.latteBintang = Math.max(g.lap.latteBintang || 0, b);
    g.layar = 'main'; tampil();
    if (g.antre.indexOf(L.p) >= 0) { layani(L.p, false); g.p.rep = batas(g.p.rep + b * C.latte.repPerBintang, 0, 100); }
    g.gelas = []; renderGelas();
    toast('Latte art ' + b + ' bintang: tip x' + C.latte.tipKali[b], 2);
    cekCapaian();
  }
  function gambarLatte() {
    var kv = $('latte-kanvas'), c = kv.getContext('2d'), L = g.latte; if (!L) return;
    c.clearRect(0, 0, 280, 340);
    c.fillStyle = '#e8e2d0'; c.beginPath(); c.arc(140, 140, 128, 0, Math.PI * 2); c.fill(); // tatakan
    c.fillStyle = '#fff8ec'; c.beginPath(); c.arc(140, 140, 108, 0, Math.PI * 2); c.fill(); // cangkir
    var gr = c.createRadialGradient(140, 140, 10, 140, 140, 95); gr.addColorStop(0, '#b07a4a'); gr.addColorStop(1, '#6b4226');
    c.fillStyle = gr; c.beginPath(); c.arc(140, 140, 94, 0, Math.PI * 2); c.fill();
    var susu = 'rgba(255,248,236,.95)', h = L.hasil;
    if (h.length > 0) { // putaran 1: dasar
      if (h[0]) { c.fillStyle = susu; c.beginPath(); c.ellipse(140, 150, 58, 48, 0, 0, Math.PI * 2); c.fill(); }
      else { c.fillStyle = 'rgba(255,248,236,.6)'; c.beginPath(); c.ellipse(118, 165, 40, 26, 0.6, 0, Math.PI * 2); c.fill(); }
    }
    if (h.length > 1) { // putaran 2: dua lengkung atas hati
      if (h[1]) { c.fillStyle = susu; c.beginPath(); c.arc(112, 128, 36, 0, Math.PI * 2); c.arc(168, 128, 36, 0, Math.PI * 2); c.fill(); }
      else { c.fillStyle = 'rgba(255,248,236,.55)'; c.beginPath(); c.ellipse(170, 112, 30, 18, -0.4, 0, Math.PI * 2); c.fill(); }
    }
    if (h.length > 2) { // putaran 3: tarikan membentuk ujung hati
      if (h[2]) {
        c.fillStyle = susu; c.beginPath(); c.moveTo(78, 145); c.quadraticCurveTo(140, 230, 140, 232); c.quadraticCurveTo(140, 230, 202, 145); c.closePath(); c.fill();
        c.strokeStyle = '#8a5a2b'; c.lineWidth = 4; c.beginPath(); c.moveTo(140, 92); c.lineTo(140, 228); c.stroke();
      } else { c.strokeStyle = 'rgba(255,248,236,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(100, 200); c.quadraticCurveTo(150, 160, 190, 210); c.stroke(); }
    }
    // bintang hasil (digambar, bukan emoji)
    for (var i = 0; i < 3; i++) {
      var sx = 104 + i * 36, sy = 22, isi = h[i] ? '#f1c232' : h.length > i ? '#5a6078' : 'rgba(255,255,255,.15)';
      c.fillStyle = isi; c.beginPath();
      for (var k = 0; k < 10; k++) { var r = k % 2 ? 6 : 14, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
      c.closePath(); c.fill();
    }
    // bar waktu tuang
    if (!L.selesai) {
      var z = C.latte.zona[Math.min(L.putaran, 2)], bx = 20, bw = 240, by = 300;
      c.fillStyle = '#353b54'; c.fillRect(bx, by, bw, 22);
      c.fillStyle = '#f1c232'; c.fillRect(bx + bw * (0.5 - z / 2), by, bw * z, 22);
      var px = bx + bw * L.pos; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px, by - 4); c.lineTo(px - 8, by - 16); c.lineTo(px + 8, by - 16); c.closePath(); c.fill();
      c.fillRect(px - 2, by - 4, 4, 30);
    }
  }
  $('btn-tuang').onclick = tuang;
  $('latte-kanvas').addEventListener('pointerdown', function (e) { e.preventDefault(); tuang(); });

  // ---------- kombo saji cepat ----------
  function komboKali() { return g.kombo ? Math.min(C.komboTipMaks, 1 + C.komboTipNaik * Math.floor((g.kombo - 1) / C.komboPerLevel)) : 1; }
  function umumkanKombo(p) {
    if (g.kombo < 2) return;
    var naik = g.kombo > 1 && (g.kombo - 1) % C.komboPerLevel === 0;
    g.teks.push({ t: 'KOMBO ' + g.kombo + (naik ? '! Tip x' + String(komboKali()).replace('.', ',') : ''), x: p.vx, y: p.vy - 0.4, warna: naik ? '#ffd27a' : '#9fd8ff', umur: 1.5, besar: naik ? 24 : 19 });
    nada(500 + Math.min(g.kombo, 15) * 55, 700 + Math.min(g.kombo, 15) * 70, 0.12, 'triangle', 0.12);
    if (naik) nada(1200, 1600, 0.25, 'sine', 0.12, 0.08);
  }
  function putusKombo(alasan) {
    if (g.kombo >= 4) toast('Kombo ' + g.kombo + ' putus' + (alasan ? ': ' + alasan : ''), 1.4);
    g.kombo = 0;
  }

  function labelTamu(p) {
    if (p.vip) return 'Tamu VIP - latte art';
    if (p.tetap) return LANGGANAN[p.tetap].nama + ' (akrab ' + (g.p.langganan[p.tetap] || 0) + '/5)';
    if (EV && p.menu === EV.menu) return 'Spesial ' + EV.nama;
    return '';
  }
  function akrabTetap(p, dilayani) { // dipanggil saat pelanggan tetap dilayani atau pergi
    var o = LANGGANAN[p.tetap], lv = g.p.langganan[o.id] || 0, catatan = { id: o.id, nama: o.nama, ok: dilayani };
    if (dilayani) {
      if (lv < 5) { lv++; g.p.langganan[o.id] = lv; }
      catatan.level = lv; catatan.cerita = o.cerita[lv - 1];
      var hd = C.langganan.hadiahLevel[lv];
      if (hd && !(g.p.hadiahTetap || {})[o.id + lv]) {
        g.p.hadiahTetap = g.p.hadiahTetap || {}; g.p.hadiahTetap[o.id + lv] = true;
        hd = hd * (1 + g.p.tahap); g.p.uang += hd; g.lap.bonus += hd; catatan.hadiah = hd;
        toast(o.nama + ' akrab level ' + lv + '! Hadiah ' + rupiah(hd), 2.6);
      } else toast(o.nama + ': "' + o.cerita[lv - 1] + '"', 2.4);
    } else { lv = Math.max(0, lv - 1); g.p.langganan[o.id] = lv; catatan.level = lv; }
    g.lap.tetap.push(catatan);
  }

  // ---------- misi harian (3 per hari, dipilih acak-visual dari nomor hari: tidak mengubah RNG gameplay) ----------
  function buatMisi() {
    var t = g.p.tahap, h = g.p.hari, M = C.misi, pilihan = ['saji', 'menu', 'tip', 'cepat', 'untung', 'bersih'];
    if (diKafe() && g.p.kafe.dapur && C.menu.some(function (m) { return m.makanan && g.p.menu[m.id]; })) pilihan.push('makanan');
    var hasil = [], i = 0;
    while (hasil.length < M.jumlah && i < 60) {
      var j = pilihan[Math.floor(acak(h * 97 + i * 13 + 5) * pilihan.length)]; i++;
      if (hasil.some(function (x) { return x.jenis === j; })) continue;
      var m = { jenis: j, selesai: false, hadiah: M.hadiah[t] };
      if (j === 'saji') { m.target = M.saji[t]; m.teks = 'Sajikan ' + m.target + ' pesanan'; }
      else if (j === 'menu') {
        var ada = C.menu.filter(function (x) { return menuBisa(x); });
        var mm = ada[Math.floor(acak(h * 31 + 7) * ada.length)];
        m.menu = mm.id; m.target = M.menu[t]; m.teks = 'Sajikan ' + m.target + ' ' + mm.nama;
      }
      else if (j === 'tip') { m.target = M.tip[t]; m.teks = 'Kumpulkan tip ' + rupiah(m.target); }
      else if (j === 'cepat') { m.target = M.cepat[t]; m.teks = 'Layani ' + m.target + ' tamu dengan cepat'; }
      else if (j === 'untung') { m.target = M.untung[t]; m.teks = 'Untung ' + rupiah(m.target) + ' hari ini'; m.akhir = true; }
      else if (j === 'bersih') { m.target = 1; m.teks = 'Hari sempurna: tanpa tamu pergi & salah saji (min. ' + M.bersihMin + ' pesanan)'; m.akhir = true; }
      else if (j === 'makanan') { m.target = M.makanan[t]; m.teks = 'Sajikan ' + m.target + ' makanan'; }
      hasil.push(m);
    }
    return hasil;
  }
  function nilaiMisi(m, L) {
    if (m.jenis === 'saji') return L.dilayani;
    if (m.jenis === 'menu') return L.menuSaji[m.menu] || 0;
    if (m.jenis === 'tip') return L.tip;
    if (m.jenis === 'cepat') return L.cepat;
    if (m.jenis === 'makanan') return L.makanan;
    if (m.jenis === 'untung') return Math.max(0, L.untung || 0);
    if (m.jenis === 'bersih') return L.pergi === 0 && L.salah === 0 && L.dilayani >= C.misi.bersihMin ? 1 : 0;
    return 0;
  }
  function cekMisi(akhir) {
    if (!g.misi) return;
    g.misi.forEach(function (m) {
      if (m.selesai || (m.akhir && !akhir)) return;
      if (nilaiMisi(m, g.lap) < m.target) return;
      m.selesai = true;
      g.p.uang += m.hadiah; g.lap.misiHadiah += m.hadiah;
      if (akhir) g.lap.untung += m.hadiah; // untung sudah dihitung saat misi akhir hari dicek
      g.p.rep = batas(g.p.rep + C.misi.repHadiah, 0, 100);
      stat().misi++; simpanCapaian();
      if (!akhir) { toast('Misi selesai: ' + m.teks + ' (+' + rupiah(m.hadiah) + ')', 2.4); bunyi.denting(); }
    });
    cekCapaian(); renderMisi(true);
  }
  var misiTampilSampai = 0;
  function renderMisi(paksa) {
    if (!g.misi || !g.p) return;
    var n = g.misi.filter(function (m) { return m.selesai; }).length;
    $('btn-misi').textContent = 'Misi ' + n + '/' + g.misi.length;
    $('btn-misi').classList.toggle('lengkap', n === g.misi.length);
    var panel = $('misi-panel');
    if (panel.hidden && !paksa) return;
    panel.innerHTML = g.misi.map(function (m) {
      var v = Math.min(m.target, nilaiMisi(m, g.lap)), teksV = m.jenis === 'tip' || m.jenis === 'untung' ? rupiah(v) : m.jenis === 'bersih' ? (g.lap.pergi || g.lap.salah ? 'gagal' : g.lap.dilayani + ' pesanan') : v + '/' + m.target;
      return '<div class="misi' + (m.selesai ? ' ok' : '') + '"><b>' + (m.selesai ? 'Selesai' : m.akhir ? 'Dinilai saat tutup' : teksV) + '</b>' + m.teks +
        (m.selesai || m.akhir ? '' : '<i><s style="width:' + Math.round(100 * v / m.target) + '%"></s></i>') + '<em>+' + rupiah(m.hadiah) + '</em></div>';
    }).join('');
  }
  function tampilMisi(detik) { $('misi-panel').hidden = false; misiTampilSampai = detik ? g.vt + detik : 1e12; renderMisi(true); }
  $('btn-misi').onclick = function () { if ($('misi-panel').hidden) tampilMisi(); else $('misi-panel').hidden = true; };
  $('misi-panel').onclick = function () { $('misi-panel').hidden = true; };

  // ---------- pencapaian permanen (tetap ada walau mulai baru) ----------
  var KUNCI_CAPAIAN = 'amj-warung-kopi-naik-kelas-capaian';
  var capaian = (function () { try { return JSON.parse(localStorage.getItem(KUNCI_CAPAIAN)); } catch (e) { return null; } })() || { dapat: {}, stat: {} };
  ['gelas', 'bos', 'misi', 'bangkrut'].forEach(function (k) { if (capaian.stat[k] == null) capaian.stat[k] = 0; });
  if (!capaian.stat.pemilik) capaian.stat.pemilik = {};
  function stat() { return capaian.stat; }
  function simpanCapaian() { try { localStorage.setItem(KUNCI_CAPAIAN, JSON.stringify(capaian)); } catch (e) { /* abaikan */ } }
  function jumlahResep() { return g.p ? C.menu.filter(function (m) { return m.makanan && g.p.menu[m.id]; }).length : 0; }
  var TOTAL_RESEP = C.menu.filter(function (m) { return m.makanan; }).length;
  var CAPAIAN = [
    { id: 'gelas1', nama: 'Gelas Pertama', ket: 'Sajikan pesanan pertamamu', maju: function () { return [stat().gelas, 1]; } },
    { id: 'gelas100', nama: 'Seratus Gelas', ket: 'Sajikan 100 pesanan (semua permainan)', maju: function () { return [stat().gelas, 100]; } },
    { id: 'gelas1000', nama: 'Seribu Gelas', ket: 'Sajikan 1.000 pesanan (semua permainan)', maju: function () { return [stat().gelas, 1000]; } },
    { id: 'warung', nama: 'Punya Warung', ket: 'Naik kelas jadi Warung', cek: function () { return g.p && g.p.tahap >= 1; } },
    { id: 'kedai', nama: 'Kedai Kopi', ket: 'Naik kelas jadi Kedai Kopi', cek: function () { return g.p && g.p.tahap >= 2; } },
    { id: 'ruko', nama: 'Sewa Ruko', ket: 'Masuk Babak 2: kafe di ruko', cek: function () { return g.p && g.p.tahap >= 3; } },
    { id: 'legenda', nama: 'Kafe Legendaris', ket: 'Capai target Kafe Legendaris', cek: function () { return g.p && g.p.legenda; } },
    { id: 'sempurna', nama: 'Hari Sempurna', ket: 'Satu hari tanpa tamu pergi & salah saji, minimal 20 pesanan', cek: function () { var L = g.lapSelesai; return L && L.pergi === 0 && L.salah === 0 && L.dilayani >= 20; } },
    { id: 'tip', nama: 'Ramah Membawa Rezeki', ket: 'Kumpulkan tip Rp 50.000 dalam sehari', cek: function () { return g.lap && g.lap.tip >= 50000; } },
    { id: 'juta', nama: 'Jutawan', ket: 'Punya uang Rp 1.000.000', cek: function () { return g.p && g.p.uang >= 1000000; } },
    { id: 'juragan', nama: 'Juragan Kampung', ket: 'Punya uang Rp 10.000.000', cek: function () { return g.p && g.p.uang >= 10000000; } },
    { id: 'resep1', nama: 'Koki Penasaran', ket: 'Temukan resep makanan pertama di dapur', maju: function () { return [jumlahResep(), 1]; } },
    { id: 'resepsemua', nama: 'Juru Masak', ket: 'Temukan semua resep makanan', maju: function () { return [jumlahResep(), TOTAL_RESEP]; } },
    { id: 'tim', nama: 'Tim Lengkap', ket: 'Punya kasir, barista, dan pelayan sekaligus', cek: function () { return diKafe() && g.p.staf.kasir && g.p.staf.barista && g.p.staf.pelayan; } },
    { id: 'dekor5', nama: 'Kafe Paling Cantik', ket: 'Dekorasi kafe level 5', cek: function () { return diKafe() && g.p.kafe.dekor >= 5; } },
    { id: 'iklan', nama: 'Jago Promosi', ket: 'Pasang iklan yang hasil bersihnya untung', cek: function () { var L = g.lapSelesai; return L && L.analisis && L.analisis.bersih > 0; } },
    { id: 'bos3', nama: 'Kenalan Bos Besar', ket: 'Terima hadiah Bos Besar 3 kali', maju: function () { return [stat().bos, 3]; } },
    { id: 'bangkrut', nama: 'Jatuh Bangun', ket: 'Pernah gulung tikar. Usaha besar pernah jatuh!', maju: function () { return [stat().bangkrut, 1]; } },
    { id: 'pemilik5', nama: 'Kenal Semua Pemilik', ket: 'Bermain dengan kelima pemilik', maju: function () { return [Object.keys(stat().pemilik).length, C.pemilik.length]; } },
    { id: 'kombo10', nama: 'Tangan Kilat', ket: 'Capai kombo 10 dalam sehari', cek: function () { return g.lap && (g.lap.komboMaks || 0) >= 10; } },
    { id: 'latte3', nama: 'Seniman Latte', ket: 'Buat latte art 3 bintang untuk Tamu VIP', cek: function () { return g.lap && g.lap.latteBintang >= 3; } },
    { id: 'akrab5', nama: 'Sahabat Pelanggan', ket: 'Capai keakraban 5/5 dengan satu pelanggan tetap', cek: function () { return g.p && Object.keys(g.p.langganan || {}).some(function (k) { return g.p.langganan[k] >= 5; }); } },
    { id: 'ngplus', nama: 'Mulai Lagi Lebih Kuat', ket: 'Bermain New Game+', cek: function () { return g.p && g.p.ng >= 1; } },
    { id: 'bebas', nama: 'Tanpa Batas', ket: 'Bertahan 40 hari di mode Tanpa batas', cek: function () { return g.p && g.p.mode === 'bebas' && g.p.hari > 40; } },
    { id: 'misi10', nama: 'Rajin', ket: 'Selesaikan 10 misi harian', maju: function () { return [stat().misi, 10]; } },
    { id: 'misi50', nama: 'Pekerja Keras', ket: 'Selesaikan 50 misi harian', maju: function () { return [stat().misi, 50]; } }
  ];
  function cekCapaian() {
    var baru = [];
    CAPAIAN.forEach(function (d) {
      if (capaian.dapat[d.id]) return;
      var ok = d.maju ? (function (v) { return v[0] >= v[1]; })(d.maju()) : !!d.cek();
      if (!ok) return;
      capaian.dapat[d.id] = Date.now(); baru.push(d);
      if (g.p && (g.layar === 'main' || g.layar === 'malam' || g.layar === 'babak2' || g.layar === 'kalah')) { g.p.uang += C.capaianHadiah; if (g.lap) g.lap.capaianHadiah = (g.lap.capaianHadiah || 0) + C.capaianHadiah; }
    });
    if (baru.length) {
      simpanCapaian();
      toast('Pencapaian: ' + baru.map(function (d) { return d.nama; }).join(', ') + '! (+' + rupiah(C.capaianHadiah * baru.length) + ')', 2.8);
      bunyi.malam(); labelCapaian(); konfeti();
    }
  }
  function labelCapaian() {
    var n = Object.keys(capaian.dapat).length;
    document.querySelectorAll('.btn-capaian').forEach(function (b) { b.textContent = 'Pencapaian ' + n + '/' + CAPAIAN.length; });
  }
  var layarSebelumCapaian = 'judul';
  function bukaCapaian() {
    if (g.layar === 'capaian') return;
    layarSebelumCapaian = g.layar; g.layar = 'capaian';
    var box = $('daftar-capaian'); box.innerHTML = '';
    CAPAIAN.forEach(function (d, i) {
      var dapat = capaian.dapat[d.id], v = d.maju ? d.maju() : null;
      var isi = '<span class="lencana">' + (i + 1) + '</span><span><b>' + d.nama + '</b>' + d.ket +
        (dapat ? '<em>Terbuka ' + new Date(dapat).toLocaleDateString('id-ID') + '</em>' : v && v[1] > 1 ? '<i><s style="width:' + Math.min(100, Math.round(100 * v[0] / v[1])) + '%"></s></i><em>' + Math.min(v[0], v[1]) + '/' + v[1] + '</em>' : '') + '</span>';
      box.appendChild(el('div', 'capaian' + (dapat ? ' dapat' : ''), isi));
    });
    $('capaian-ringkas').textContent = Object.keys(capaian.dapat).length + ' dari ' + CAPAIAN.length + ' terbuka. Pencapaian tetap tersimpan walau kamu mulai baru. Total pesanan disajikan: ' + stat().gelas + ', misi selesai: ' + stat().misi + '.';
    tampil();
  }
  document.querySelectorAll('.btn-capaian').forEach(function (b) { b.onclick = bukaCapaian; });
  $('btn-tutup-capaian').onclick = function () { g.layar = layarSebelumCapaian; tampil(); };
  labelCapaian();

  // ---------- panduan ----------
  var layarSebelumPanduan = 'judul';
  function bukaPanduan(e) {
    if (e) e.preventDefault();
    if (g.layar === 'panduan') return;
    layarSebelumPanduan = g.layar; g.layar = 'panduan'; $('panduan').scrollTop = 0; tampil();
  }
  document.querySelectorAll('.link-panduan').forEach(function (b) { b.onclick = bukaPanduan; });
  $('btn-tutup-panduan').onclick = function () { g.layar = layarSebelumPanduan; tampil(); };

  // ---------- event musiman (tanggal sungguhan) ----------
  function cariEvent(d) {
    var q = /[?&]event=([a-z]+)/.exec(location.search);
    if (q) return C.event.filter(function (e) { return e.id === q[1]; })[0] || null;
    var hariIni = tanggal(d), bh = hariIni.slice(5);
    return C.event.filter(function (e) {
      if (e.tanggal) return e.tanggal.some(function (r) { return hariIni >= r[0] && hariIni <= r[1]; });
      var a = e.tahunan[0], b = e.tahunan[1];
      return a <= b ? bh >= a && bh <= b : bh >= a || bh <= b; // rentang melewati tahun baru
    })[0] || null;
  }
  var EV = cariEvent(new Date());
  function eventKaliDatang() {
    if (!EV) return 1;
    if (EV.siangKali) return g.waktu / C.hariDetik < EV.soreMulai ? EV.siangKali : EV.soreKali;
    return EV.datangKali || 1;
  }
  function tampilEvent() {
    var b = $('event-banner'); b.hidden = !EV;
    if (EV) b.innerHTML = '<b>Event ' + EV.nama + '</b> ' + EV.ket + ' Menu spesial: ' + EV.namaMenu + ' (harga +' + Math.round(EV.hargaNaik * 100) + '%).';
  }

  // ---------- bonus masuk harian (tanggal sungguhan di HP pemain) ----------
  function tanggal(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function harian() { if (!capaian.harian) capaian.harian = { terakhir: '', streak: 0, tertunda: 0, rep: 0 }; return capaian.harian; }
  function cekBonusHarian(lalu) { // dipanggil saat tombol main ditekan, lalu() dijalankan sesudah bonus diambil
    var hr = harian(), kini = new Date(), hariIni = tanggal(kini);
    if (hr.terakhir === hariIni || g.layar !== 'judul') return false;
    var kemarin = new Date(kini.getTime() - 864e5), lanjut = hr.terakhir === tanggal(kemarin);
    var ke = lanjut ? hr.streak % C.bonusHarian.length + 1 : 1;
    $('harian-teks').textContent = (lanjut ? 'Hari beruntun ke-' + ke + '! ' : 'Selamat datang kembali! ') + 'Bonus ' + rupiah(C.bonusHarian[ke - 1]) +
      ' (dikali tahap usaha) masuk saat kamu membuka hari berikutnya.' + (ke === C.bonusHarian.length ? ' Hari ke-7: reputasi +' + C.bonusHarianRep + '!' : '') + ' Main tiap hari supaya bonusnya naik.';
    $('harian-hari').innerHTML = C.bonusHarian.map(function (v, i) {
      return '<div class="' + (i + 1 < ke ? 'lewat' : i + 1 === ke ? 'kini' : '') + '"><b>' + (i + 1) + '</b>' + Math.round(v / 1000) + 'rb</div>';
    }).join('');
    $('btn-ambil-harian').onclick = function () {
      hr.terakhir = hariIni; hr.streak = ke; hr.tertunda += C.bonusHarian[ke - 1]; if (ke === C.bonusHarian.length) hr.rep += C.bonusHarianRep;
      simpanCapaian(); bunyi.denting(); g.layar = 'judul'; tampil();
      toast('Bonus ' + rupiah(C.bonusHarian[ke - 1]) + ' disimpan, masuk saat hari berikutnya dibuka', 2.6);
      if (lalu) lalu();
    };
    g.layar = 'harian'; tampil();
    return true;
  }
  function terapkanBonusHarian() { // dipanggil di awal setiap hari permainan
    var hr = harian(); if (!hr.tertunda && !hr.rep) return;
    var v = hr.tertunda * (1 + g.p.tahap); g.p.uang += v; g.p.rep = batas(g.p.rep + (hr.rep || 0), 0, 100);
    toast('Bonus masuk harian +' + rupiah(v) + (hr.rep ? ', reputasi +' + hr.rep : ''), 2.8);
    hr.tertunda = 0; hr.rep = 0; simpanCapaian();
  }

  // ---------- karyawan kafe ----------
  function kerjaStaf(dt) {
    var br = g.p.staf.barista;
    if (br) {
      g.baristaHitung += dt;
      if (g.baristaHitung >= C.baristaKafeDasar / (0.5 + 0.2 * br.cepat)) {
        var bisa = g.antre.filter(function (q) { var m = MENU[q.menu]; return !m.makanan && !q.vip && q.id !== g.target && m.resep.every(bahanAda); })[0];
        if (bisa) {
          var m = MENU[bisa.menu];
          m.resep.forEach(function (b) { if (pakaiStok(BAHAN[b])) { g.p.stok[b]--; g.lap.pakai[b] = (g.lap.pakai[b] || 0) + 1; } });
          perbaruiStokTombol();
          g.baristaHitung = 0; g.baristaAksi = 0.4;
          if (acak(bisa.id * 7 + 3) < C.stafSalahPerPoin * (5 - br.teliti)) salahSaji(bisa, true);
          else layani(bisa, true);
        } else g.baristaHitung = C.baristaKafeDasar; // tunggu pesanan yang bisa dibuat
      }
    }
    var pl = g.p.staf.pelayan;
    if (pl) {
      if (g.pelayanTugas < 0) {
        g.pelayanHitung -= dt;
        var kotor = g.meja.findIndex(function (m) { return m.kotor; });
        if (kotor >= 0 && g.pelayanHitung <= 0) { g.pelayanTugas = kotor; g.pelayanTunggu = C.pelayanBersihDasar / (0.5 + 0.2 * pl.cepat) * 0.4; }
      } else {
        var mj = mejaList(3, false, punya)[g.pelayanTugas];
        if (!mj || gerak(g.pelayan, mj[0] + 0.35, mj[1] + 0.85, dt, 1.2 + 0.3 * pl.cepat)) {
          g.pelayanTunggu -= dt;
          if (g.pelayanTunggu <= 0) { if (g.meja[g.pelayanTugas]) g.meja[g.pelayanTugas].kotor = false; g.pelayanTugas = -1; g.pelayanHitung = C.pelayanBersihDasar / (0.5 + 0.2 * pl.cepat) * 0.6; }
        }
      }
    }
  }
  function bersihkanMeja(i) {
    if (!g.meja[i] || !g.meja[i].kotor) return false;
    g.meja[i].kotor = false; bunyi.bahan(); teksMelayang('Bersih!', mejaList(3, false, punya)[i][0] + 0.3, mejaList(3, false, punya)[i][1] + 0.3, '#b9e6a0');
    return true;
  }

  // ---------- bos besar: mobil mewah datang, tawaran video berhadiah ----------
  var PARKIR = 3.4, RUPA_BOS = { kulit: '#e0ac69', rambut: 'pendek', wr: '#1a1a1a', kain: '#1d1d24', celana: '#1d1d24', baju: '#1d1d24' };
  function bosDatang() {
    var h = g.p.hari, booster = acak(h * 13 + 3) < C.peluangBooster;
    g.bos = { fase: 'datang', mx: -22, vx: PARKIR + 0.4, vy: 6.0, jalan: 0, t: 0, diterima: false,
      tawaran: booster ? { jenis: 'booster', nilai: pilih(C.boosterKali, h * 13 + 4) } : { jenis: 'modal', nilai: pilih(C.bonusModal, h * 13 + 5) } };
    toast('Ada mobil mewah datang... Bos Besar mampir!', 2.2);
  }
  function bosUpdate(dt) {
    var b = g.bos;
    if (b.fase === 'datang') { b.mx += Math.max(1.0, Math.min(7, (PARKIR - b.mx) * 1.6)) * dt; if (b.mx >= PARKIR - 0.02) { b.mx = PARKIR; b.fase = 'turun'; } }
    else if (b.fase === 'turun') { if (gerak(b, 2.0, 4.85, dt, 1.4)) { b.fase = 'tunggu'; b.t = C.bosTunggu; } }
    else if (b.fase === 'tunggu') { b.t -= dt; if (b.t <= 0) b.fase = 'naik'; }
    else if (b.fase === 'naik') { if (gerak(b, PARKIR + 0.4, 6.0, dt, 1.5)) { b.fase = 'pergi'; b.v = 0; } }
    else if (b.fase === 'pergi') { b.v = Math.min(8, b.v + dt * 4); b.mx += b.v * dt; if (b.mx > 32) g.bos = null; }
  }
  function teksTawaran(tw) {
    return tw.jenis === 'booster'
      ? 'Apakah Anda mau nonton video untuk mendapatkan booster pendapatan ' + String(tw.nilai).replace('.', ',') + 'x selama ' + C.boosterDetik + ' detik?'
      : 'Apakah Anda mau nonton video untuk mendapatkan tambahan modal sebesar ' + rupiah(tw.nilai) + '?';
  }
  function bukaTawaran() {
    if (!g.bos || g.bos.fase !== 'tunggu' || g.layar !== 'main') return;
    $('tawaran-teks').textContent = teksTawaran(g.bos.tawaran);
    g.layar = 'tawaran'; tampil();
  }
  function tutupTawaran(terima) {
    if (g.layar !== 'tawaran') return;
    if (!terima) { g.layar = 'main'; g.bos.fase = 'naik'; tampil(); return; }
    g.layar = 'iklan'; tampil();
    window.IKLAN.tayang(function () { beriHadiah(g.bos.tawaran); g.bos.diterima = true; g.bos.fase = 'naik'; g.layar = 'main'; tampil(); },
      function (pesan) { g.bos.fase = 'naik'; g.layar = 'main'; tampil(); toast(pesan, 2); });
  }
  function beriHadiah(tw) {
    if (tw.jenis === 'booster') { g.boost = { kali: tw.nilai, sisa: C.boosterDetik }; toast('Booster pendapatan ' + String(tw.nilai).replace('.', ',') + 'x aktif ' + C.boosterDetik + ' detik!', 2.4); }
    else { g.p.uang += tw.nilai; g.lap.bonus += tw.nilai; toast('Modal bertambah ' + rupiah(tw.nilai) + '!', 2.4); }
    stat().bos++; simpanCapaian(); cekCapaian();
    bunyi.denting(); bunyi.kasir();
  }
  $('btn-tonton').onclick = function () { tutupTawaran(true); };
  $('btn-tolak').onclick = function () { tutupTawaran(false); };

  // ---------- zoom & geser layar ----------
  var fokusLayar = null;
  function batasPan() { var m = Math.max(0, g.zoom - 1) * Math.max(W, H) * 0.55 + 40; g.panX = batas(g.panX, -m, m); g.panY = batas(g.panY, -m, m); }
  function aturZoom(z, sx, sy) {
    z = batas(z, C.zoomMin, C.zoomMaks);
    if (F.d3) { g.zoom = z; F.d3.zoom(z); simpanSetelan(); return; }
    var fk = fokusLayar || [W / 2, H / 2];
    if (sx == null) { sx = fk[0] + g.panX; sy = fk[1] + g.panY; }
    var ux = (sx - fk[0] - g.panX) / g.zoom, uy = (sy - fk[1] - g.panY) / g.zoom;
    g.panX = sx - fk[0] - z * ux; g.panY = sy - fk[1] - z * uy; g.zoom = z;
    batasPan(); simpanSetelan();
  }
  $('btn-zoom-in').onclick = function () { aturZoom(g.zoom * 1.25); };
  $('btn-zoom-out').onclick = function () { aturZoom(g.zoom / 1.25); };
  var jari = {}, cubit = 0, geser = 0;
  function jumlahJari() { return Object.keys(jari).length; }
  function duaJari() { var k = Object.keys(jari), a = jari[k[0]], b = jari[k[1]]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function ketuk(x, y) {
    var b = g.bos;
    if (b && b.ikon && Math.hypot(x - b.ikon[0], y - b.ikon[1]) < b.ikon[2] + 14) return bukaTawaran();
    if (!diKafe()) { F.ketukDunia(x, y); return; }
    var rs = g.rectGelembung || [];
    for (var i = rs.length - 1; i >= 0; i--) { var r = rs[i]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { g.target = r.id; return; } }
    var dekat = null, jd = 1e9;
    g.antre.forEach(function (p) { if (!p.kepala) return; var ya = p.kepala[1] + TW * 0.35, yb = F.d3 && p.kaki ? Math.max(ya, p.kaki[1] - TW * 0.1) : ya; // seluruh badan bisa diketuk
      var d = Math.hypot(x - (F.d3 && p.kaki ? p.kepala[0] + (p.kaki[0] - p.kepala[0]) * 0.5 : p.kepala[0]), y < ya ? y - ya : y > yb ? y - yb : 0); if (d < TW * 0.45 && d < jd) { jd = d; dekat = p; } });
    if (dekat) { g.target = dekat.id; return; }
    var bersih = false; (g.mejaLayar || []).forEach(function (m, i) { if (!bersih && g.meja[i] && g.meja[i].kotor && Math.hypot(x - m[0], y - m[1]) < Math.max(26, TW * 0.6)) bersih = bersihkanMeja(i); });
    if (!bersih) F.ketukDunia(x, y);
  }
  cv.addEventListener('pointerdown', function (e) {
    jari[e.pointerId] = [e.clientX, e.clientY]; geser = 0; cubit = jumlahJari() === 2 ? duaJari()[0] : 0;
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* abaikan */ }
  });
  cv.addEventListener('pointermove', function (e) {
    var a = jari[e.pointerId]; if (!a) return;
    var dx = e.clientX - a[0], dy = e.clientY - a[1]; jari[e.pointerId] = [e.clientX, e.clientY];
    if (g.layar !== 'main' && !(F.d3 && g.layar === 'gaya')) return;
    if (jumlahJari() === 1) { geser += Math.abs(dx) + Math.abs(dy); if (geser > 8) { if (F.d3) F.d3.putar(dx, dy); else { g.panX += dx; g.panY += dy; batasPan(); } } }
    else if (jumlahJari() === 2) { var d = duaJari(); if (cubit > 0) { aturZoom(g.zoom * d[0] / cubit, d[1], d[2]); if (F.d3) F.d3.geser(dx / 2, dy / 2); } cubit = d[0]; geser = 99; }
  });
  function lepasJari(e, batal) {
    if (!batal && jari[e.pointerId] && jumlahJari() === 1 && geser < 10 && g.layar === 'main') ketuk(e.clientX, e.clientY);
    delete jari[e.pointerId]; cubit = 0;
  }
  cv.addEventListener('pointerup', function (e) { lepasJari(e, false); });
  cv.addEventListener('pointercancel', function (e) { lepasJari(e, true); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); if (g.layar === 'main' || (F.d3 && g.layar === 'gaya')) aturZoom(g.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY); }, { passive: false });

  // ---------- update (dt dalam detik) ----------
  function update(dt) {
    g.frame++;
    animVisual(dt);
    if (toastSisa > 0) { toastSisa -= dt; if (toastSisa <= 0) $('toast').hidden = true; }
    for (var t = g.teks.length - 1; t >= 0; t--) { g.teks[t].umur -= dt; if (g.teks[t].umur <= 0) g.teks.splice(t, 1); }
    if (g.layar === 'latte') latteUpdate(dt);
    if (g.layar !== 'main') return;
    g.waktu += dt;
    if (g.waktu >= C.hariDetik) { tutupHari(); return; }
    if (g.bosJadwal > 0 && g.waktu >= g.bosJadwal) { g.bosJadwal = -1; bosDatang(); }
    for (var jv = 0; jv < g.jadwalVip.length; jv++) { var vv = g.jadwalVip[jv]; if (!vv.datang && g.waktu >= vv.waktu) { if (tambahPelanggan(true, { vip: true })) vv.datang = true; else vv.waktu += 8; } }
    for (var jt = 0; jt < g.jadwalTetap.length; jt++) { var jd = g.jadwalTetap[jt]; if (!jd.datang && g.waktu >= jd.waktu) { if (tambahPelanggan(true, { tetap: jd.id })) jd.datang = true; else jd.waktu += 8; } }
    if (g.bos) bosUpdate(dt);
    if (g.boost) { g.boost.sisa -= dt; if (g.boost.sisa <= 0) { g.boost = null; toast('Booster pendapatan habis', 1.6); } }
    if (g.kombo && g.waktu - g.komboT > C.komboJeda) putusKombo('terlalu lama');

    var akhirDatang = C.hariDetik - 8; // menjelang tutup tidak ada pelanggan baru
    g.hitungDatang -= dt;
    if (g.hitungDatang <= 0 && g.waktu < akhirDatang) { tambahPelanggan(); g.hitungDatang += jedaDatang(); }
    if (g.kejadian.id === 'rombongan' && !g.rombonganSudah && g.waktu > C.hariDetik * 0.45) {
      g.rombonganSudah = true; toast('Rombongan pesepeda datang!', 2);
      for (var r = 0; r < C.rombonganJumlah; r++) tambahPelanggan(true);
    }
    for (var i = g.antre.length - 1; i >= 0; i--) {
      var p = g.antre[i]; 
      p.sabar -= dt;
      if (p.sabar <= 0) pelangganPergi(p);
    }
    if (diKafe()) kerjaStaf(dt);
    else if (punya('barista')) {
      g.baristaHitung += dt;
      var tiap = punya('mahir') ? C.baristaMahirTiap : C.baristaTiap;
      if (g.baristaHitung >= tiap) {
        var maks = punya('mahir') ? C.baristaMahirMaksBahan : C.baristaMaksBahan;
        var bisa = g.antre.filter(function (q) { return !q.vip && MENU[q.menu].resep.length <= maks; })[0];
        if (bisa) { layani(bisa, true); g.baristaHitung = 0; g.baristaAksi = 0.4; } else g.baristaHitung = tiap;
      }
    }
  }

  function tutupHari() {
    g.antre.forEach(function (p) { pulang(p, 'biasa'); }); g.antre = []; g.gelas = [];
    var L = g.lap;
    L.sewa = sewaHarian(); L.namaTahap = tahap().nama;
    if (diKafe()) {
      L.gaji = 0; L.gajiRinci = [];
      ['kasir', 'barista', 'pelayan'].forEach(function (r) { var s = g.p.staf[r]; if (s) { L.gaji += s.gaji; L.gajiRinci.push(C.staf[r].nama + ' ' + s.nama); } });
      // bahan basi semalam
      L.basi = {}; L.basiNilai = 0;
      C.bahan.forEach(function (b) {
        if (!b.basi || !stok(b.id)) return;
        var n = Math.floor(stok(b.id) * b.basi);
        if (n > 0) { g.p.stok[b.id] -= n; L.basi[b.id] = n; L.basiNilai += n * b.beli; }
      });
      g.p.pakaiKemarin = L.pakai; g.p.habisKemarin = L.habisBahan;
      L.analisis = analisisIklan(L);
      if (g.p.iklan) { g.p.iklan.hariKe++; if (g.p.iklan.hariKe >= iklanDef(g.p.iklan.id).kali.length) g.p.iklan = null; }
    } else L.gaji = punya('barista') ? C.baristaGaji : 0;
    L.untung = L.penjualan + L.tip + L.bonus + (L.misiHadiah || 0) + (L.capaianHadiah || 0) - L.modal - L.buang - L.sewa - L.gaji - (L.belanja || 0) - (L.iklanBayar || 0) - (L.kasHilang || 0)
      + (L.kafe ? L.buang : 0); // di kafe "buang" hanya catatan nilai stok, uangnya sudah dihitung di belanja
    cekMisi(true); // misi akhir hari (untung, hari sempurna) - hadiah masuk sebelum sewa dipotong
    g.lapSelesai = L; cekCapaian(); g.lapSelesai = null; simpanCapaian();
    F.catatHari(L);
    g.p.uang -= L.sewa + L.gaji;
    if (g.p.uang < 0) { g.p.nunggak++; L.nunggak = true; }
    g.p.total.dilayani += L.dilayani; g.p.total.pergi += L.pergi; g.p.total.pendapatan += L.penjualan + L.tip + L.bonus; g.bos = null; g.boost = null;
    g.p.hari++;
    bunyi.malam();
    if (g.p.nunggak >= C.nunggakMaks) return tamat('bangkrut');
    if (!diKafe() && g.p.mode !== 'bebas' && g.p.hari > C.jumlahHari) return tamat(tahap().id);
    if (diKafe() && !g.p.legenda && g.p.rep >= C.legendaRep && L.untung >= C.legendaUntung && g.p.kafe.dekor >= C.legendaDekor) { g.p.legenda = true; g.p.lapTerakhir = L; simpan(); return tamat('kafe'); }
    g.p.lapTerakhir = L;
    simpan();
    tirai(); bukaMalam();
  }

  function ceritaHari(h) { var c = window.CERITA[h], s = pemilik() ? pemilik().nama.split(' ')[0] : 'Mas'; return c ? { dari: c.dari, teks: c.teks.replace(/\{sapa\}/g, s) } : null; }
  function tamat(jenis) {
    var lanjut = jenis === 'kafe'; // Kafe Legendaris: boleh terus main
    if (jenis === 'bangkrut') { stat().bangkrut++; simpanCapaian(); }
    else if (!g.p.tamatDihitung) { g.p.tamatDihitung = true; stat().selesai = (stat().selesai || 0) + 1; simpanCapaian(); }
    $('btn-ngplus').hidden = ngTersedia() < 1;
    cekCapaian();
    if (!lanjut) { hapusSimpan(); simpanan = null; }
    var e = window.ENDING[jenis];
    g.layar = 'kalah'; g.tamatJenis = jenis;
    $('tamat-judul').textContent = e.judul;
    $('tamat-teks').textContent = e.teks;
    $('ringkasan').textContent = 'Tahap akhir: ' + tahap().nama + ' - hari ke-' + (g.p.hari - 1) + ' - ' + g.p.total.dilayani + ' pelanggan dilayani - pendapatan ' + rupiah(g.p.total.pendapatan);
    $('btn-lanjut-main').hidden = !lanjut;
    $('btn-lagi').textContent = lanjut ? 'Main dari awal' : 'Main lagi';
    tampil();
  }
  $('btn-lanjut-main').onclick = function () { g.layar = 'malam'; bukaMalam(); };
  if (simpanan && simpanan.p) rapikanProgres(simpanan.p);

  // ---------- babak 2: pindah ke ruko ----------
  function masukRuko() {
    rapikanProgres(g.p);
    var p = g.p;
    if (punya('barista')) p.staf.barista = { nama: 'Yudi', cepat: punya('mahir') ? 4 : 2, teliti: 3, ramah: 3, gaji: C.baristaGaji, rupa: 77 };
    C.bahan.forEach(function (b) { if (!b.makanan && !b.tanpaStok && syaratOk(b.butuh)) p.stok[b.id] = (p.stok[b.id] || 0) + C.stokAwal; });
    simpan();
    $('babak2-judul').textContent = window.BABAK2.judul; $('babak2-teks').textContent = window.BABAK2.teks;
    g.layar = 'babak2'; tampil();
  }
  $('btn-babak2').onclick = function () { tabAktif = 'stok'; bukaMalam(); };

  // ---------- iklan kafe ----------
  function iklanDef(id) { return C.iklan.filter(function (x) { return x.id === id; })[0]; }
  function analisisIklan(L) {
    var ik = L.iklan; if (!ik) return null;
    var tambahan = L.dilayani * (1 - 1 / ik.kali), rata = L.dilayani ? (L.penjualan + L.tip) / L.dilayani : 0;
    var untungKotor = Math.round(tambahan * rata * 0.65 / 100) * 100; // dikurangi kira-kira 35% biaya bahan
    var diskonRugi = ik.diskon ? Math.round(L.penjualan * ik.diskon / (1 - ik.diskon) / 100) * 100 : 0;
    var bersih = untungKotor - L.biayaIklan - diskonRugi;
    var saran = bersih >= 0 ? 'Iklan ini membantu.' : 'Iklan ini rugi.';
    if (L.batal > 4) saran += ' ' + L.batal + ' tamu batal karena antrean penuh: tambah meja atau karyawan dulu supaya iklan tidak sia-sia.';
    else if (bersih < 0 && ik.diskon) saran += ' Diskon memotong untung semua penjualan, bukan hanya tamu tambahan.';
    else if (bersih < 0) saran += ' Coba iklan yang lebih murah, atau tunggu sampai kafe lebih siap.';
    return { nama: ik.nama + (ik.lama > 1 ? ' (hari ' + (ik.hariKe + 1) + '/' + ik.lama + ')' : '') + (ik.gagal ? ' - kurang viral' : ''),
      tambahan: Math.round(tambahan), untungKotor: untungKotor, biaya: L.biayaIklan, diskonRugi: diskonRugi, bersih: bersih, saran: saran };
  }
  function pasangIklan(id) {
    if (!diKafe() || g.p.iklan) return false;
    var d = iklanDef(id); if (!d || g.p.uang < d.biaya) return false;
    g.p.uang -= d.biaya; g.p.iklanMalam = (g.p.iklanMalam || 0) + d.biaya;
    g.p.iklan = { id: id, hariKe: 0, gagal: !!d.gagalPeluang && acak(g.p.hari * 31 + 7) < d.gagalPeluang };
    bunyi.kasir(); simpan(); return true;
  }

  // ---------- stok, karyawan, upgrade kafe, dapur ----------
  function beliStok(id, n) {
    var b = BAHAN[id], biaya = hargaBahan(b) * n;
    if (!diKafe() || !syaratOk(b.butuh) || b.tanpaStok || g.p.uang < biaya) return false;
    g.p.uang -= biaya; g.p.stok[id] = stok(id) + n; g.p.belanjaMalam += biaya;
    bunyi.kasir(); simpan(); return true;
  }
  function saranStok(id) {
    var pakai = (g.p.pakaiKemarin[id] || 0) + ((g.p.habisKemarin || {})[id] || 0), butuh = Math.ceil(Math.max(pakai * 1.15, BAHAN[id].makanan ? 8 : 25));
    return Math.max(0, Math.ceil((butuh - stok(id)) / 5) * 5);
  }
  function kandidat(peran, k) {
    var h = g.p.hari * 100 + k * 7 + ({ kasir: 1, barista: 2, pelayan: 3 })[peran] * 1000;
    var n = function (i) { return 1 + Math.floor(acak(h + i) * 5); };
    var s = { nama: pilih(C.namaStaf, h + 11), cepat: n(1), teliti: n(2), ramah: n(3), rupa: h };
    s.gaji = Math.round(C.staf[peran].gaji * (0.5 + 0.05 * (s.cepat + s.teliti + s.ramah)) * (0.85 + acak(h + 5) * 0.3) / 1000) * 1000;
    return s;
  }
  function rekrut(peran, k) {
    if (!diKafe()) return false;
    g.p.staf[peran] = kandidat(peran, k); bunyi.kasir(); simpan(); return true;
  }
  function berhentikan(peran) { if (!diKafe()) return false; g.p.staf[peran] = null; simpan(); return true; }
  function upgradeKafe(jenis) {
    var k = g.p.kafe;
    if (jenis === 'dapur') { if (k.dapur || g.p.uang < C.dapurBiaya) return false; g.p.uang -= C.dapurBiaya; k.dapur = true; }
    else {
      var lv = k[jenis], biaya = (jenis === 'meja' ? C.mejaBiaya : C.dekorBiaya)[lv + 1];
      if (lv >= 5 || biaya == null || g.p.uang < biaya) return false;
      g.p.uang -= biaya; k[jenis] = lv + 1;
    }
    bunyi.kasir(); simpan(); return true;
  }
  var wajan = [];
  function masak() { // dapur eksperimen: 1 porsi tiap bahan terpakai
    if (!diKafe() || !g.p.kafe.dapur || wajan.length < 2) return { ok: false, pesan: 'Pilih 2-3 bahan dulu.' };
    if (wajan.some(function (b) { return stok(b) <= 0; })) return { ok: false, pesan: 'Stok bahan kurang. Beli di tab Stok.' };
    wajan.forEach(function (b) { g.p.stok[b]--; });
    var cocokMenu = C.menu.filter(function (m) { return m.makanan && cocok(m.resep, wajan); })[0], hasil;
    if (cocokMenu && !g.p.menu[cocokMenu.id]) { g.p.menu[cocokMenu.id] = true; hasil = { ok: true, pesan: 'Berhasil! Menu baru: ' + cocokMenu.nama + ' (' + rupiah(hargaJual(cocokMenu)) + '). Tamu mulai memesannya besok.' }; bunyi.denting(); }
    else if (cocokMenu) hasil = { ok: false, pesan: cocokMenu.nama + ' sudah ada di menu. Bahan terpakai untuk dicicipi sendiri.' };
    else {
      var dekat = C.menu.filter(function (m) { return m.makanan && !g.p.menu[m.id] && wajan.filter(function (b) { return m.resep.indexOf(b) >= 0; }).length >= Math.min(2, m.resep.length - 1); })[0];
      hasil = { ok: false, pesan: dekat ? 'Hampir! Rasanya sudah mendekati sesuatu, coba ganti atau tambah satu bahan.' : 'Rasanya aneh... bahan terbuang. Baca petunjuk resep di bawah.' };
      bunyi.salah();
    }
    wajan = []; simpan(); return hasil;
  }

  // ---------- malam: laporan, cerita, toko ----------
  var tabAktif = 'upgrade';
  var TAB_AWAL = ['upgrade', 'menu', 'tahap'], TAB_KAFE = ['upgrade', 'menu', 'staf', 'iklan', 'stok', 'dapur'];
  function namaBahan(daftar) { return Object.keys(daftar).map(function (b) { return BAHAN[b].nama + ' ' + daftar[b]; }).join(', '); }
  function bukaMalam() {
    g.layar = 'malam';
    var L = g.lap, kafe = !!L.kafe;
    $('malam-judul').textContent = 'Tutup Hari ' + L.hari;
    var satuan = L.makanan ? ' pesanan, ' + L.makanan + ' makanan' : ' gelas';
    var baris = [
      ['Penjualan (' + L.dilayani + satuan + (L.barista ? ', ' + L.barista + ' oleh barista' : '') + ')', L.penjualan, 'plus'],
      ['Tip', L.tip, 'plus']];
    if (L.bonus) baris.push(['Bonus Bos Besar', L.bonus, 'plus']);
    if (L.misiHadiah) baris.push(['Hadiah misi harian', L.misiHadiah, 'plus']);
    if (L.capaianHadiah) baris.push(['Hadiah pencapaian', L.capaianHadiah, 'plus']);
    if (!kafe) baris.push(['Modal bahan', -L.modal, 'minus'], ['Bahan terbuang', -L.buang, 'minus']);
    else {
      baris.push(['Belanja stok (semalam)', -(L.belanja || 0), 'minus']);
      if (L.iklanBayar) baris.push(['Bayar iklan (semalam)', -L.iklanBayar, 'minus']);
      if (L.kasHilang) baris.push(['Kas hilang (kasir kurang teliti)', -L.kasHilang, 'minus']);
    }
    baris.push(['Sewa ' + (L.namaTahap || tahap().nama), -L.sewa, 'minus']);
    if (L.gaji) baris.push([kafe ? 'Gaji: ' + (L.gajiRinci || []).join(', ') : 'Gaji barista', -L.gaji, 'minus']);
    var html = baris.map(function (b) { return '<tr><td>' + b[0] + '</td><td class="' + b[2] + '">' + rupiah(b[1]) + '</td></tr>'; }).join('');
    html += '<tr class="total"><td>Untung hari ini</td><td class="' + (L.untung < 0 ? 'minus' : 'plus') + '">' + rupiah(L.untung) + '</td></tr>';
    html += '<tr><td>Uang sekarang</td><td>' + rupiah(g.p.uang) + '</td></tr>';
    if (L.komboMaks >= 2) html += '<tr><td>Kombo terbaik</td><td>' + L.komboMaks + '</td></tr>';
    if (L.latte) html += '<tr><td>Latte art Tamu VIP (terbaik)</td><td>' + L.latte + ' cangkir (' + L.latteBintang + ' bintang)</td></tr>';
    html += '<tr><td>Pergi / batal (antrean penuh) / salah saji</td><td>' + L.pergi + ' / ' + (L.batal || 0) + ' / ' + L.salah + (L.salahStaf ? ' (' + L.salahStaf + ' oleh barista)' : '') + '</td></tr>';
    if (kafe) {
      if (L.habis) html += '<tr><td colspan="2" class="minus">' + L.habis + ' tamu kecewa karena bahan habis (' + Object.keys(L.habisBahan).map(function (b) { return BAHAN[b].nama; }).join(', ') + '). Beli stok lebih banyak.</td></tr>';
      if (L.buang) html += '<tr><td>Stok terbuang (salah racik/buang)</td><td class="minus">' + rupiah(-L.buang) + '</td></tr>';
      if (L.basiNilai) html += '<tr><td colspan="2" class="minus">Basi semalam: ' + namaBahan(L.basi) + ' (senilai ' + rupiah(L.basiNilai) + ')</td></tr>';
      if (L.analisis) {
        var a = L.analisis;
        html += '<tr class="total"><td colspan="2"><b>Analisis iklan: ' + a.nama + '</b><br>' +
          'Tamu tambahan kira-kira ' + a.tambahan + ' orang, untung kotor ' + rupiah(a.untungKotor) +
          '. Biaya ' + rupiah(a.biaya) + (a.diskonRugi ? ', potongan diskon ' + rupiah(a.diskonRugi) : '') +
          '. <b class="' + (a.bersih < 0 ? 'minus' : 'plus') + '">Hasil bersih ' + rupiah(a.bersih) + '</b>. ' + a.saran + '</td></tr>';
      }
    }
    if (L.tetap && L.tetap.length) html += '<tr class="total"><td colspan="2"><b>Pelanggan tetap</b><br>' + L.tetap.map(function (t) { return t.ok ? '<span class="plus">' + t.nama + ' akrab ' + t.level + '/5</span> - ' + (t.cerita || '') + (t.hadiah ? ' (hadiah ' + rupiah(t.hadiah) + ')' : '') : '<span class="minus">' + t.nama + ' pergi kecewa</span> - keakraban turun jadi ' + t.level + '/5'; }).join('<br>') + '</td></tr>';
    if (L.misi) html += '<tr class="total"><td colspan="2"><b>Misi hari ini (' + L.misi.filter(function (m) { return m.selesai; }).length + '/' + L.misi.length + ')</b><br>' + L.misi.map(function (m) { return (m.selesai ? '<span class="plus">Selesai</span> ' : '<span class="minus">Gagal</span> ') + m.teks + (m.selesai ? ' (+' + rupiah(m.hadiah) + ')' : ''); }).join('<br>') + '</td></tr>';
    if (L.nunggak) html += '<tr><td colspan="2" class="minus">Sewa tidak terbayar! Nunggak ' + g.p.nunggak + ' dari ' + C.nunggakMaks + ' kali. Sekali lagi bisa gulung tikar.</td></tr>';
    $('laporan').innerHTML = html; $('skor-malam').innerHTML = F.htmlSkor(L);
    var c;
    if (diKafe() && !kafe) c = window.BABAK2.surat; // malam pindahan
    else if (diKafe()) c = { dari: 'Catatan kafe', teks: window.TIPS_KAFE[L.hari % window.TIPS_KAFE.length] };
    else c = ceritaHari(L.hari) || { dari: 'Catatan', teks: window.TIPS[L.hari % window.TIPS.length] };
    $('surat').innerHTML = '<b>' + c.dari + '</b>' + c.teks;
    $('btn-besok').textContent = 'Buka Hari ' + g.p.hari;
    var tabs = diKafe() ? TAB_KAFE : TAB_AWAL;
    if (tabs.indexOf(tabAktif) < 0) tabAktif = 'upgrade';
    ['upgrade', 'menu', 'tahap', 'staf', 'iklan', 'stok', 'dapur'].forEach(function (t) { $('tab-' + t).hidden = tabs.indexOf(t) < 0; });
    renderToko();
    tampil();
    $('malam').scrollTop = 0;
  }
  function itemBeli(it) { // satu baris toko dengan satu tombol
    var d = el('div', 'item' + (it.punya ? ' punya' : ''));
    d.appendChild(el('div', null, '<b>' + it.nama + '</b><br>' + it.ket + (it.kunci && !it.punya ? '<br><i>' + it.kunci + '</i>' : '')));
    var b = el('button', null, it.tombol || (it.punya ? 'Sudah' : it.kunci ? 'Terkunci' : rupiah(it.biaya)));
    b.disabled = it.punya || !!it.kunci || g.p.uang < (it.biaya || 0);
    b.onclick = it.aksi || function () { beli(it.jenis, it.id); };
    d.appendChild(b);
    return d;
  }
  function daftarToko() {
    if (tabAktif === 'upgrade') {
      var up = C.upgrade.filter(function (u) { return !diKafe() || ['barista', 'mahir', 'meja1', 'meja2', 'payung'].indexOf(u.id) < 0; }).map(function (u) {
        return { jenis: 'upgrade', id: u.id, nama: u.nama, ket: u.ket, biaya: u.biaya, punya: punya(u.id), kunci: !syaratOk(u.butuh) && 'Butuh ' + namaSyarat(u.butuh) };
      });
      if (diKafe()) {
        var k = g.p.kafe;
        up.unshift(
          { jenis: 'kafe', id: 'meja', nama: 'Meja & Kursi - Level ' + k.meja + '/5', ket: 'Antrean & tempat duduk +1 per level (' + (k.meja + 1) + ' meja sekarang).', biaya: C.mejaBiaya[k.meja + 1] || 0, punya: k.meja >= 5 },
          { jenis: 'kafe', id: 'dekor', nama: 'Dekorasi - Level ' + k.dekor + '/5', ket: 'Tiap level: tamu datang ' + Math.round(C.dekorDatang * 100) + '% lebih sering, tip +' + Math.round(C.dekorTip * 100) + '%.', biaya: C.dekorBiaya[k.dekor + 1] || 0, punya: k.dekor >= 5 },
          { jenis: 'kafe', id: 'dapur', nama: 'Dapur', ket: 'Membuka bahan makanan dan dapur eksperimen untuk menemukan menu makanan.', biaya: C.dapurBiaya, punya: k.dapur });
      }
      return up;
    }
    if (tabAktif === 'menu') return C.menu.filter(function (m) { return !m.makanan; }).map(function (m) {
      var kunci = !syaratOk(m.butuh) ? 'Butuh ' + namaSyarat(m.butuh) : (m.tahapMin && g.p.tahap < TAHAP_IDX[m.tahapMin] ? 'Butuh tahap ' + C.tahap[TAHAP_IDX[m.tahapMin]].nama : false);
      return { jenis: 'menu', id: m.id, nama: m.nama + ' - ' + rupiah(hargaJual(m)), ket: m.resep.map(function (b) { return BAHAN[b].nama; }).join(' + '), biaya: m.biaya, punya: !!g.p.menu[m.id], kunci: kunci };
    });
    if (tabAktif === 'tahap') return C.tahap.slice(1).map(function (t, i) {
      var idx = i + 1, ket = t.id === 'kafe' ? 'Sewa ruko di belakang lapak. Babak 2: karyawan, iklan, stok bahan, makanan. Sewa ' + rupiah(sewaHarian(t)) + '/hari.'
        : 'Antrean ' + t.antre + ', harga x' + t.hargaKali + ', sewa ' + rupiah(sewaHarian(t)) + '/hari';
      return { jenis: 'tahap', id: t.id, nama: t.id === 'kafe' ? 'Sewa Ruko jadi Kafe' : t.nama, ket: ket, biaya: t.biaya,
        punya: g.p.tahap >= idx, kunci: g.p.tahap < idx - 1 && 'Naik ke ' + C.tahap[idx - 1].nama + ' dulu' };
    });
    return [];
  }
  function namaSyarat(s) {
    if (s.indexOf('menu:') === 0) return 'menu ' + MENU[s.slice(5)].nama;
    if (s === 'dapur') return 'Dapur';
    var u = C.upgrade.filter(function (x) { return x.id === s; })[0]; return u ? u.nama : s;
  }
  function nilai(label, n) { return '<span class="nilai">' + label + ' <span class="bar"><i style="width:' + (n * 20) + '%"></i></span> ' + n + '</span>'; }
  function renderStaf(box) {
    box.appendChild(el('p', 'kecil', 'Pilih sendiri karyawanmu. Kandidat baru datang tiap malam. Gaji dibayar tiap tutup hari.'));
    ['kasir', 'barista', 'pelayan'].forEach(function (peran) {
      var def = C.staf[peran], kini = g.p.staf[peran];
      box.appendChild(el('h3', 'sub-judul', def.nama));
      box.appendChild(el('p', 'kecil', def.efek + (peran === 'kasir' && !kini ? ' Tanpa kasir: tamu kurang sabar (x' + C.tanpaKasirSabar + ').' : '') + (peran === 'pelayan' && !kini ? ' Tanpa pelayan: ketuk meja kotor sendiri.' : '')));
      if (kini) box.appendChild(itemBeli({ nama: kini.nama + ' (bekerja) - gaji ' + rupiah(kini.gaji) + '/hari', ket: nilai('Cepat', kini.cepat) + nilai('Teliti', kini.teliti) + nilai('Ramah', kini.ramah), tombol: 'Berhentikan', biaya: 0,
        aksi: function () { berhentikan(peran); renderToko(); } }));
      for (var k = 0; k < 3; k++) (function (k) {
        var s = kandidat(peran, k);
        box.appendChild(itemBeli({ nama: s.nama + ' - gaji ' + rupiah(s.gaji) + '/hari', ket: nilai('Cepat', s.cepat) + nilai('Teliti', s.teliti) + nilai('Ramah', s.ramah), tombol: kini ? 'Ganti' : 'Rekrut', biaya: 0,
          punya: kini && kini.rupa === s.rupa, aksi: function () { rekrut(peran, k); toast(s.nama + ' jadi ' + def.nama.toLowerCase() + ' kafemu', 1.6); renderToko(); } }));
      })(k);
    });
  }
  function renderIklan(box) {
    var aktif = g.p.iklan;
    box.appendChild(el('p', 'kecil', aktif ? 'Iklan berjalan: ' + iklanDef(aktif.id).nama + ' (hari ' + (aktif.hariKe + 1) + '/' + iklanDef(aktif.id).kali.length + '). Tunggu selesai untuk memasang iklan lain.'
      : 'Pilih satu cara beriklan untuk besok. Hasilnya dihitung di laporan malam: tamu tambahan, untung, dan apakah iklan itu membantu.'));
    C.iklan.forEach(function (d) {
      box.appendChild(itemBeli({ nama: d.nama, ket: d.ket + ' Efek: tamu datang ' + d.kali.map(function (x) { return 'x' + String(x).replace('.', ','); }).join(', lalu ') + '.',
        biaya: d.biaya, tombol: d.biaya ? rupiah(d.biaya) : 'Pasang', kunci: aktif && 'Iklan lain sedang berjalan',
        aksi: function () { if (pasangIklan(d.id)) { toast(d.nama + ' dipasang untuk besok', 1.6); bukaMalamUangSaja(); renderToko(); } } }));
    });
  }
  function renderStok(box) {
    box.appendChild(el('p', 'kecil', 'Di kafe semua bahan dibeli dulu. Bahan habis = tamu kecewa. Kelebihan stok bisa basi. Saran = pemakaian kemarin + tamu yang kecewa karena habis, ditambah 15%.'));
    C.bahan.forEach(function (b) {
      if (b.tanpaStok || !syaratOk(b.butuh)) return;
      var saran = saranStok(b.id), d = el('div', 'item');
      d.appendChild(el('div', null, '<b>' + b.nama + '</b> - stok ' + stok(b.id) + (b.basi ? ' <i>(basi ' + Math.round(b.basi * 100) + '%/malam)</i>' : '') + '<br>' + rupiah(hargaBahan(b)) + '/porsi - kemarin terpakai ' + (g.p.pakaiKemarin[b.id] || 0) + (saran ? ' - <b>saran beli ' + saran + '</b>' : ' - cukup')));
      [10, 30].concat(saran && saran !== 10 && saran !== 30 ? [saran] : []).forEach(function (n) {
        var t = el('button', n === saran ? 'saran' : null, '+' + n);
        t.disabled = g.p.uang < hargaBahan(b) * n;
        t.onclick = function () { if (beliStok(b.id, n)) { bukaMalamUangSaja(); renderToko(); } };
        d.appendChild(t);
      });
      box.appendChild(d);
    });
  }
  function renderDapur(box) {
    if (!g.p.kafe.dapur) { box.appendChild(el('p', 'kecil', 'Bangun Dapur dulu di tab Upgrade (' + rupiah(C.dapurBiaya) + ').')); return; }
    box.appendChild(el('p', 'kecil', 'Dapur eksperimen: pilih 2-3 bahan makanan lalu Coba masak. Tiap percobaan memakai 1 porsi stok tiap bahan. Resep yang cocok jadi menu baru.'));
    var chip = el('div', 'wajan');
    C.bahan.forEach(function (b) {
      if (!b.makanan) return;
      var t = el('button', wajan.indexOf(b.id) >= 0 ? 'pilih' : null, b.nama + ' (' + stok(b.id) + ')');
      t.style.background = b.warna; t.style.color = gelap(b.warna) ? '#fff8ec' : '#2a1a0e';
      t.onclick = function () { var i = wajan.indexOf(b.id); if (i >= 0) wajan.splice(i, 1); else if (wajan.length < 3) wajan.push(b.id); renderToko(); };
      chip.appendChild(t);
    });
    box.appendChild(chip);
    var masakBtn = el('button', 'besar', 'Coba masak' + (wajan.length ? ': ' + wajan.map(function (b) { return BAHAN[b].nama; }).join(' + ') : ''));
    masakBtn.disabled = wajan.length < 2;
    masakBtn.onclick = function () { var h = masak(); g.pesanDapur = h; renderToko(); };
    box.appendChild(masakBtn);
    if (g.pesanDapur) box.appendChild(el('div', 'surat', '<b>' + (g.pesanDapur.ok ? 'Resep ditemukan!' : 'Hasil percobaan') + '</b>' + g.pesanDapur.pesan));
    box.appendChild(el('h3', 'sub-judul', 'Buku resep'));
    C.menu.forEach(function (m) {
      if (!m.makanan) return;
      var ada = !!g.p.menu[m.id];
      box.appendChild(el('div', 'item' + (ada ? '' : ' rahasia'), '<div><b>' + (ada ? m.nama + ' - ' + rupiah(hargaJual(m)) : '???') + '</b><br>' + (ada ? m.resep.map(function (b) { return BAHAN[b].nama; }).join(' + ') : 'Petunjuk: ' + m.petunjuk + ' (' + m.resep.length + ' bahan)') + '</div>'));
    });
  }
  function renderToko() {
    cekCapaian();
    ['upgrade', 'menu', 'tahap', 'staf', 'iklan', 'stok', 'dapur'].forEach(function (t) { $('tab-' + t).classList.toggle('aktif', t === tabAktif); });
    var box = $('toko'); box.innerHTML = '';
    if (tabAktif === 'staf') return renderStaf(box);
    if (tabAktif === 'iklan') return renderIklan(box);
    if (tabAktif === 'stok') return renderStok(box);
    if (tabAktif === 'dapur') return renderDapur(box);
    daftarToko().forEach(function (it) { box.appendChild(itemBeli(it)); });
    cekCapaian();
  }
  function beli(jenis, id) {
    if (jenis === 'kafe') { var ok = upgradeKafe(id); if (ok) { renderToko(); bukaMalamUangSaja(); toast(id === 'dapur' ? 'Dapur siap! Coba resep di tab Dapur' : 'Upgrade kafe berhasil', 1.6); } return ok; }
    var simpanTab = tabAktif; tabAktif = jenis;
    var it = daftarToko().filter(function (x) { return x.id === id; })[0];
    tabAktif = simpanTab;
    if (!it || it.punya || it.kunci || g.p.uang < it.biaya) return false;
    g.p.uang -= it.biaya;
    if (jenis === 'upgrade') g.p.punya[id] = true;
    else if (jenis === 'menu') g.p.menu[id] = true;
    else { g.p.tahap = TAHAP_IDX[id]; if (id === 'kafe') { masukRuko(); return true; } }
    bunyi.kasir(); simpan(); renderToko(); bukaMalamUangSaja();
    if (jenis === 'tahap') konfeti();
    toast(jenis === 'tahap' ? 'Naik kelas jadi ' + it.nama + '!' : it.nama.split(' - ')[0] + ' dibeli', 1.6);
    return true;
  }
  function bukaMalamUangSaja() {
    var rows = $('laporan').rows;
    for (var i = 0; i < rows.length; i++) if (rows[i].cells[0].textContent === 'Uang sekarang') rows[i].cells[1].textContent = rupiah(g.p.uang);
  }
  ['upgrade', 'menu', 'tahap', 'staf', 'iklan', 'stok', 'dapur'].forEach(function (t) { $('tab-' + t).onclick = function () { tabAktif = t; renderToko(); }; });

  // ---------- DOM panel racik ----------
  function bahanTampil() { // bahan di tab racik yang aktif
    return C.bahan.filter(function (b) { return syaratOk(b.butuh) && !!b.makanan === (g.racikTab === 'makan'); });
  }
  function buatTombolBahan() {
    var box = $('bahan'); box.innerHTML = '';
    var adaMakan = diKafe() && g.p.kafe.dapur;
    $('tab-racik').hidden = !adaMakan;
    if (!adaMakan) g.racikTab = 'minum';
    $('rt-minum').classList.toggle('aktif', g.racikTab !== 'makan'); $('rt-makan').classList.toggle('aktif', g.racikTab === 'makan');
    bahanTampil().forEach(function (b) {
      var t = el('button', null, '<small>' + b.no + '</small>' + b.nama + (pakaiStok(b) ? '<em></em>' : ''));
      t.style.background = b.warna; t.style.color = gelap(b.warna) ? '#fff8ec' : '#2a1a0e';
      t.dataset.b = b.id;
      t.addEventListener('pointerdown', function (e) { e.preventDefault(); tambahBahan(b.id); });
      box.appendChild(t);
    });
    perbaruiStokTombol();
  }
  function perbaruiStokTombol() {
    var tb = $('bahan').querySelectorAll('button');
    for (var i = 0; i < tb.length; i++) {
      var id = tb[i].dataset.b, em = tb[i].querySelector('em');
      tb[i].disabled = !bahanAda(id);
      if (em) { em.textContent = stok(id); em.className = stok(id) <= 3 ? 'tipis' : ''; }
    }
  }
  function gantiTabRacik(t) { g.racikTab = t || (g.racikTab === 'makan' ? 'minum' : 'makan'); buatTombolBahan(); }
  $('rt-minum').onclick = function () { gantiTabRacik('minum'); };
  $('rt-makan').onclick = function () { gantiTabRacik('makan'); };
  function gelap(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) < 140; }
  function renderGelas() {
    var box = $('gelas');
    if (!g.gelas.length) { box.textContent = 'Gelas kosong'; return; }
    box.innerHTML = '';
    g.gelas.forEach(function (id) {
      var c = el('span', 'chip', BAHAN[id].nama); c.style.background = BAHAN[id].warna; c.style.color = gelap(BAHAN[id].warna) ? '#fff8ec' : '#2a1a0e';
      box.appendChild(c);
    });
  }
  $('btn-buang').onclick = buang;
  $('btn-sajikan').onclick = sajikan;

  // ---------- input keyboard ----------
  function aksiTombol(k) {
    if (g.layar === 'main') {
      if (k >= '1' && k <= '9') { var b = bahanTampil()[+k - 1]; if (b) tambahBahan(b.id); }
      else if (k === 'Tab') gantiTabRacik();
      else if (k === 'ArrowLeft') pilihTamu(-1);
      else if (k === 'ArrowRight') pilihTamu(1);
      else if (k === ' ' || k === 'Enter') sajikan();
      else if (k === 'Backspace' || k === 'x' || k === 'Delete') buang();
      else if (k === 'Escape' || k === 'p') jedaToggle();
      else if (k === 'b') bukaTawaran();
      else if (k === '+' || k === '=') aturZoom(g.zoom * 1.25);
      else if (k === '-') aturZoom(g.zoom / 1.25);
      else if (k === 'q' || k === 'e') { if (F.d3) F.d3.putar(k === 'q' ? 60 : -60, 0); }
      else if (k === 'c') F.sudut();
    } else if (g.layar === 'film') { if (k === 'Enter' || k === ' ' || k === 'Escape') F.lewatiFilm(); }
    else if (g.layar === 'setelan' || g.layar === 'gaya' || g.layar === 'papan' || g.layar === 'foto') { if (k === 'Escape') $({ setelan: 'btn-lanjut', gaya: 'btn-tutup-gaya', papan: 'btn-tutup-papan', foto: 'btn-tutup-foto' }[g.layar]).click(); }
    else if (g.layar === 'latte') { if (k === ' ' || k === 'Enter') tuang(); }
    else if (g.layar === 'tawaran') { if (k === 'Enter' || k === ' ') tutupTawaran(true); else if (k === 'Escape') tutupTawaran(false); }
    else if (g.layar === 'iklan') return;
    else if (k === 'Enter' || k === ' ') aksiUtama();
    else if ((k === 'Escape' || k === 'p') && g.layar === 'jeda') jedaToggle();
  }
  addEventListener('keydown', function (e) {
    if (e.repeat) return;
    // kotak teks, slider, dan tombol yang sedang fokus memakai perilaku browser biasa (di luar saat melayani)
    if (g.layar !== 'main' && g.layar !== 'latte' && e.target.closest && e.target.closest('textarea, input, button, a') && e.key !== 'Escape') return;
    if (e.key === ' ' || e.key === 'Backspace' || (e.key === 'Tab' && g.layar === 'main')) e.preventDefault();
    aksiTombol(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && g.layar === 'main') jedaToggle();
    if (S.ok) { if (document.hidden) S.a.suspend(); else S.a.resume(); if (B.el) { if (document.hidden) B.el.pause(); else B.el.play().catch(function () { /* abaikan */ }); } }
  });
  function bukaHari() { // tombol "Buka Hari": kadang didahului iklan selingan
    if (g.layar !== 'malam') return;
    if (!window.IKLAN.giliran(g.p.hari)) return mulaiHari();
    g.layar = 'iklan'; tampil();
    window.IKLAN.selingan(mulaiHari);
  }
  function aksiUtama() {
    if (g.layar === 'judul') { if (simpanan) lanjutSimpanan(); else bukaPilihPemilik(); }
    else if (g.layar === 'malam') bukaHari();
    else if (g.layar === 'jeda') jedaToggle();
    else if (g.layar === 'kalah') { g.layar = 'judul'; tampil(); }
  }
  function jedaToggle() { if (g.layar === 'main' || g.layar === 'jeda') { g.layar = g.layar === 'jeda' ? 'main' : 'jeda'; tampil(); } }
  $('btn-main').onclick = function () { suaraInit(); if (!cekBonusHarian(bukaPilihPemilik)) bukaPilihPemilik(); };
  $('btn-lanjut-simpan').onclick = function () { suaraInit(); if (!cekBonusHarian(lanjutSimpanan)) lanjutSimpanan(); };
  $('btn-lanjut').onclick = function () { if (g.layar === 'setelan') { g.layar = 'judul'; tampil(); } else jedaToggle(); }; $('btn-jeda').onclick = jedaToggle;
  $('btn-setelan').onclick = function () { suaraInit(); g.layar = 'setelan'; tampil(); };
  $('btn-keluar').onclick = function () { // kembali ke menu: hari yang sedang berjalan diulang dari awal
    if (!g.yakinKeluar) { g.yakinKeluar = true; this.textContent = 'Yakin? Hari ini diulang dari awal'; return; }
    labelKeluar(); g.p = null; g.antre = []; g.keluar = []; g.bos = null; g.boost = null; g.gelas = []; g.layar = 'judul'; tampil();
  };
  function labelKeluar() { g.yakinKeluar = false; $('btn-keluar').textContent = 'Ke menu utama'; }
  function labelTampilan() { $('btn-tampilan').textContent = 'Tampilan: ' + (F.d3 ? '3D' : tampilan === '3d' ? 'klasik (3D tidak didukung)' : 'klasik 2D'); }
  $('btn-tampilan').onclick = function () { tampilan = F.d3 ? '2d' : '3d'; F.mulai3D(tampilan === '3d'); labelTampilan(); simpanSetelan(); };
  $('btn-besok').onclick = bukaHari;
  $('btn-lagi').onclick = function () { g.p = null; g.layar = 'judul'; tampil(); };
  $('btn-suara').onclick = function () { suaraInit(); suaraMute(!mute); };

  // ---------- efek layar (hanya tampilan, tidak memengaruhi hitungan game) ----------
  function getar(ms) { if (getarHp && !manual && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* abaikan */ } } }
  function ulangAnimasi(e, kelas) { e.classList.remove(kelas); void e.offsetWidth; e.classList.add(kelas); }
  function efekSalah() { getar([50, 40, 50]); if (animasi !== 'hemat') ulangAnimasi($('layar'), 'goyang'); }
  function terbang(kelas, langkah, lama, tunda) {
    var e = el('i', kelas); if (!e.animate) return null;
    e.style.opacity = 0; document.body.appendChild(e);
    e.animate(langkah, { duration: lama, delay: tunda, easing: 'ease-in' }).onfinish = function () { e.remove(); };
    return e;
  }
  function koinTerbang(p, n) {
    if (manual || animasi === 'hemat') return;
    var a = P(p.vx, p.vy, 1.2), r = $('hud-uang').getBoundingClientRect(), bx = r.right - 30, by = r.top + r.height / 2;
    for (var i = 0; i < n; i++) {
      var dx = (i - (n - 1) / 2) * 20;
      terbang('koin', [{ transform: 'translate(' + a[0] + 'px,' + a[1] + 'px) scale(.6)', opacity: 1 },
        { transform: 'translate(' + (a[0] + dx) + 'px,' + (a[1] - 46) + 'px) scale(1.1)', opacity: 1, offset: 0.35 },
        { transform: 'translate(' + bx + 'px,' + by + 'px) scale(.6)', opacity: 0.9 }], C.efek.koinMs, i * 60);
    }
    setTimeout(function () { ulangAnimasi($('hud-uang'), 'denyut'); }, C.efek.koinMs);
  }
  function konfeti() {
    if (manual || animasi === 'hemat') return;
    var warna = ['#f29e4c', '#ffd27a', '#6aa84f', '#e0533d', '#3d7fe0', '#fff8ec'], w = innerWidth, h = innerHeight;
    for (var i = 0; i < C.efek.konfeti; i++) {
      var x = acak(i * 3 + 1) * w, geser = (acak(i * 5 + 2) - 0.5) * 160;
      var e = terbang('konfeti', [{ transform: 'translate(' + x + 'px,-20px) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (x + geser) + 'px,' + h * 0.9 + 'px) rotate(' + Math.round(360 + acak(i) * 720) + 'deg)', opacity: 0 }], 1700 + acak(i * 7) * 1100, acak(i * 11) * 350);
      if (e) e.style.background = warna[i % warna.length];
    }
  }
  function kartuHari() {
    if (animasi === 'hemat') { toast('Hari ' + g.p.hari + ' - ' + g.kejadian.nama + '. ' + g.kejadian.ket, 3.2); return; }
    $('kh-hari').textContent = 'Hari ' + g.p.hari;
    $('kh-nama').textContent = g.kejadian.nama + (EV ? ' - ' + EV.nama : '');
    $('kh-ket').textContent = g.kejadian.ket;
    $('kartu-hari').hidden = false; ulangAnimasi($('kartu-hari'), 'main');
  }
  $('kartu-hari').addEventListener('animationend', function () { $('kartu-hari').hidden = true; });
  function tirai() { if (animasi === 'hemat' || manual) return; $('tirai').hidden = false; ulangAnimasi($('tirai'), 'main'); }
  $('tirai').addEventListener('animationend', function () { $('tirai').hidden = true; });
  function komentar(p) { // celetukan pembeli biasa, dipilih dari nomor pembeli (tidak memakai RNG game)
    if (p.tetap || p.vip || g.kombo >= 2 || acak(p.id * 17 + 5) > C.efek.komentarPeluang) return;
    var s = p.sabar / p.sabarMaks, d = window.KOMENTAR[s > 0.6 ? 'cepat' : s > 0.3 ? 'biasa' : 'lama'];
    g.teks.push({ t: '"' + pilih(d, p.id * 23 + 7) + '"', x: p.vx, y: p.vy - 0.5, warna: '#fff8ec', umur: 1.9, besar: 15 });
  }
  // panduan langsung di hari pertama: tombol yang harus ditekan berdenyut sampai beberapa pesanan tersaji
  var panduKunci = '';
  function perbaruiPandu() {
    var teks = '', sorot = null;
    if (g.layar === 'main' && g.p.hari === 1 && g.lap.dilayani < C.efek.panduPesanan && !g.p.ng && !stat().selesai) {
      var t = g.antre.slice().sort(function (a, b) { return a.sabar - b.sabar; })[0];
      if (t) {
        var kurang = MENU[t.menu].resep.slice(), lebih = false;
        g.gelas.forEach(function (b) { var i = kurang.indexOf(b); if (i < 0) lebih = true; else kurang.splice(i, 1); });
        var lain = g.antre.some(function (q) { return cocok(MENU[q.menu].resep, g.gelas); });
        if (lain || (!lebih && !kurang.length)) { sorot = $('btn-sajikan'); teks = 'Racikan pas! Ketuk Sajikan'; }
        else if (lebih) { sorot = $('btn-buang'); teks = 'Bahan tidak cocok. Ketuk Buang, lalu ulangi'; }
        else { sorot = document.querySelector('#bahan button[data-b="' + kurang[0] + '"]'); teks = MENU[t.menu].nama + ': ketuk ' + BAHAN[kurang[0]].nama; }
      } else teks = 'Tunggu pembeli datang ke gerobak';
    }
    var kunci = teks + (sorot ? sorot.id || sorot.dataset.b : '');
    if (kunci === panduKunci && (!sorot || sorot.classList.contains('sorot'))) return;
    panduKunci = kunci;
    document.querySelectorAll('.sorot').forEach(function (b) { b.classList.remove('sorot'); });
    if (sorot) sorot.classList.add('sorot');
    $('pandu').textContent = teks; $('pandu').hidden = !teks;
  }

  // ---------- toast & teks melayang ----------
  var toastSisa = 0;
  function toast(t, dur) { $('toast').textContent = t; $('toast').hidden = false; toastSisa = dur || 2; }
  function teksMelayang(t, x, y, warna) { g.teks.push({ t: t, x: x, y: y, warna: warna, umur: 1.3 }); }

  // ---------- acak visual: fungsi murni, TIDAK menyentuh RNG gameplay (hasil uji tetap sama) ----------
  function acak(n) {
    var t = ((n * 2654435761) + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pilih(arr, n) { return arr[Math.floor(acak(n) * arr.length)]; }
  var _rgb = {};
  function rgb(h) { var c = _rgb[h]; if (!c) { var n = parseInt(h.slice(1), 16); c = _rgb[h] = [n >> 16, (n >> 8) & 255, n & 255]; } return c; }
  function campur(a, b, t) { var x = rgb(a), y = rgb(b); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function redup(h, k) { var c = rgb(h); return 'rgb(' + Math.round(c[0] * k) + ',' + Math.round(c[1] * k) + ',' + Math.round(c[2] * k) + ')'; }

  // ---------- rupa orang ----------
  var KULIT = ['#f1c27d', '#e0ac69', '#c68642', '#a86b3c', '#8d5524'];
  var RAMBUT = ['pendek', 'pendek', 'panjang', 'hijab', 'hijab', 'topi', 'peci', 'ikat'];
  var WARNA_RAMBUT = ['#2b2018', '#1a1a1a', '#4a3020', '#3b2a20'];
  var WARNA_KAIN = ['#c27ba0', '#3d7fe0', '#6aa84f', '#f1c232', '#e8dccb', '#8e7cc3', '#e0533d', '#45818e'];
  var WARNA_CELANA = ['#3b3f4f', '#2f4a6b', '#5a4a3a', '#2b2b2b', '#6b6f7a'];
  function rupaDari(n) {
    return { kulit: pilih(KULIT, n * 3 + 1), rambut: pilih(RAMBUT, n * 3 + 2), wr: pilih(WARNA_RAMBUT, n * 5 + 3),
      kain: pilih(WARNA_KAIN, n * 7 + 4), celana: pilih(WARNA_CELANA, n * 11 + 5), baju: pilih(WARNA_BAJU, n * 13 + 6) };
  }
  var RUPA_PENJUAL = { kulit: '#c68642', rambut: 'pendek', wr: '#1a1a1a', kain: '#e0533d', celana: '#3b3f4f', baju: '#6aa84f' };
  var RUPA_BARISTA = { kulit: '#e0ac69', rambut: 'topi', wr: '#1a1a1a', kain: '#2b2b2b', celana: '#2b2b2b', baju: '#45818e' };

  // ---------- gambar isometrik: dasar ----------
  var GX = 7, GY = 5, TW = 60, TH = 30, OX = 0, OY = 0;
  var V = {}, lampu = [], jendela = [], potret2d = false;
  function P(x, y, z) { if (F.d3 && !potret2d) return F.d3.P(x, y, z); return [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2 - (z || 0) * TW]; }
  function poli(pts, warna) { ctx.fillStyle = warna; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); }
  function kotak(x, y, w, d, h, atas, kiri, kanan, z0) {
    var a = z0 || 0, b = a + h;
    poli([P(x, y + d, b), P(x + w, y + d, b), P(x + w, y + d, a), P(x, y + d, a)], kiri);
    poli([P(x + w, y, b), P(x + w, y + d, b), P(x + w, y + d, a), P(x + w, y, a)], kanan);
    poli([P(x, y, b), P(x + w, y, b), P(x + w, y + d, b), P(x, y + d, b)], atas);
  }
  function balok(x, y, w, d, h, warna, z0) { kotak(x, y, w, d, h, warna, redup(warna, 0.84), redup(warna, 0.7), z0); }
  function bidangY(x1, x2, y, z1, z2, warna) { var p = [P(x1, y, z1), P(x2, y, z1), P(x2, y, z2), P(x1, y, z2)]; poli(p, warna); return p; }
  function bidangX(x, y1, y2, z1, z2, warna) { var p = [P(x, y1, z1), P(x, y2, z1), P(x, y2, z2), P(x, y1, z2)]; poli(p, warna); return p; }
  function bulat(x, y, rx, ry, warna) { ctx.fillStyle = warna; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); ctx.fill(); }
  function garis(x1, y1, x2, y2, warna, tebal) { ctx.strokeStyle = warna; ctx.lineWidth = tebal; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function garisP(a, b, warna, tebal) { garis(a[0], a[1], b[0], b[1], warna, tebal); }
  function kotakBulat(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function nyalakan(p, r, warna) { lampu.push([p[0], p[1], r, warna]); }
  // tulisan menempel di dinding yang menghadap depan (bidang y tetap)
  function teksBidang(t, x, y, z, lebarDunia, px, warna) {
    var p = P(x, y, z); ctx.save(); ctx.transform(1, 0.5, 0, 1, p[0], p[1]);
    ctx.font = 'bold ' + Math.round(px) + 'px system-ui'; var w = ctx.measureText(t).width, maks = lebarDunia * TW / 2;
    if (w > maks) { px = px * maks / w; ctx.font = 'bold ' + Math.round(px) + 'px system-ui'; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = warna; ctx.fillText(t, 0, 0); ctx.restore();
  }
  function uap(x, y, tinggi) {
    var t = g.vt; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(1, tinggi * 0.12); ctx.lineCap = 'round'; ctx.beginPath();
    for (var i = 0; i <= 6; i++) { var yy = y - i * tinggi / 6, xx = x + Math.sin(t * 4 + i * 1.1) * tinggi * 0.13; if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
    ctx.stroke();
  }

  // ---------- orang ----------
  // o: baju, rupa, skala, z, jalan (fase kaki), duduk, wajah senang|kesal|biasa, bawa, angkat, celemek, payung, helm
  function orang(x, y, o) {
    var r = o.rupa || RUPA_PENJUAL, s = (o.skala || 1) * TW, g0 = P(x, y, 0), b = P(x, y, o.z || 0), bx = b[0];
    var fase = o.jalan || 0, ayun = fase ? Math.sin(fase) : 0, naik = fase ? Math.abs(Math.cos(fase)) * s * 0.025 : 0;
    if (!o.z) bulat(g0[0], g0[1], s * 0.19, s * 0.075, 'rgba(0,0,0,.22)');
    ctx.lineCap = 'round';
    var pg = b[1] - (o.duduk ? s * 0.1 : s * 0.25) - naik;
    if (o.duduk) { garis(bx - s * 0.05, pg, bx - s * 0.11, b[1], r.celana, s * 0.075); garis(bx + s * 0.05, pg, bx + s * 0.11, b[1], r.celana, s * 0.075); }
    else { garis(bx - s * 0.05, pg, bx - s * 0.05 + ayun * s * 0.07, b[1] - s * 0.02, r.celana, s * 0.08); garis(bx + s * 0.05, pg, bx + s * 0.05 - ayun * s * 0.07, b[1] - s * 0.02, r.celana, s * 0.08); }
    var bw = s * 0.15, bh = s * 0.32, baju = o.baju || r.baju;
    ctx.fillStyle = baju; kotakBulat(bx - bw, pg - bh, bw * 2, bh + s * 0.03, bw * 0.55); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.14)'; kotakBulat(bx - bw * 0.8, pg - bh * 0.92, bw * 0.55, bh * 0.75, bw * 0.25); ctx.fill();
    if (o.celemek) { ctx.fillStyle = o.celemek; kotakBulat(bx - bw * 0.72, pg - bh * 0.6, bw * 1.44, bh * 0.66, 3); ctx.fill(); }
    if (o.bos) { // jas, kemeja, dasi, kalung emas
      poli([[bx - bw * 0.5, pg - bh], [bx + bw * 0.5, pg - bh], [bx, pg - bh * 0.4]], '#f5f5f5');
      poli([[bx - bw * 0.12, pg - bh * 0.95], [bx + bw * 0.12, pg - bh * 0.95], [bx + bw * 0.08, pg - bh * 0.5], [bx, pg - bh * 0.4], [bx - bw * 0.08, pg - bh * 0.5]], '#c0392b');
      ctx.strokeStyle = '#f1c232'; ctx.lineWidth = Math.max(1.5, s * 0.022); ctx.beginPath(); ctx.arc(bx, pg - bh * 1.05, bw * 0.78, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
      bulat(bx, pg - bh * 0.3, s * 0.028, s * 0.032, '#f1c232');
    }
    if (o.jaket) { garis(bx, pg - bh * 0.95, bx, pg - s * 0.01, 'rgba(0,0,0,.35)', 1.2); }
    var bahu = pg - bh + s * 0.06, lt = s * 0.065;
    var kx = bx - bw * 1.15 - ayun * s * 0.04, ky = pg - s * 0.03;
    garis(bx - bw * 0.9, bahu, kx, ky, baju, lt); bulat(kx, ky, s * 0.035, s * 0.035, r.kulit);
    var tx = bx + bw * 1.15 + ayun * s * 0.04, ty = pg - s * 0.03;
    if (o.angkat) { tx = bx + bw * 1.6; ty = bahu - s * 0.1; } else if (o.bawa) { tx = bx + bw * 1.4; ty = bahu + s * 0.07; }
    garis(bx + bw * 0.9, bahu, tx, ty, baju, lt); bulat(tx, ty, s * 0.035, s * 0.035, r.kulit);
    if (o.bos) { // jam & cincin emas yang berkilau
      ctx.fillStyle = '#f1c232'; ctx.fillRect(kx - s * 0.03, ky - s * 0.06, s * 0.06, s * 0.025);
      bulat(tx + s * 0.02, ty + s * 0.01, s * 0.016, s * 0.016, '#f1c232');
      kilau(tx + s * 0.03, ty - s * 0.02, s * 0.07, 0); kilau(bx + bw * 0.5, pg - bh * 0.85, s * 0.06, 2);
    }
    if (o.bawa) {
      ctx.fillStyle = '#fff8ec'; ctx.fillRect(tx - s * 0.035, ty - s * 0.11, s * 0.07, s * 0.1);
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(tx - s * 0.035, ty - s * 0.11, s * 0.07, s * 0.025);
      uap(tx, ty - s * 0.13, s * 0.14);
    }
    var hr = s * 0.12, hy = pg - bh - hr * 0.85;
    if (r.rambut === 'hijab' && !o.helm) {
      bulat(bx, hy + hr * 0.75, hr * 1.4, hr * 0.85, r.kain);
      bulat(bx, hy - hr * 0.05, hr * 1.2, hr * 1.24, r.kain);
      bulat(bx, hy + hr * 0.1, hr * 0.8, hr * 0.86, r.kulit);
    } else {
      if (r.rambut === 'panjang' && !o.helm) { ctx.fillStyle = r.wr; ctx.fillRect(bx - hr * 1.05, hy - hr * 0.2, hr * 2.1, hr * 1.5); }
      bulat(bx, hy, hr, hr * 1.05, r.kulit);
      ctx.fillStyle = r.wr;
      if (o.helm) {
        ctx.fillStyle = o.helm; ctx.beginPath(); ctx.arc(bx, hy - hr * 0.05, hr * 1.2, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
      } else if (r.rambut === 'peci') { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(bx - hr * 0.92, hy - hr * 1.35, hr * 1.84, hr * 0.62); }
      else if (r.rambut === 'topi') { ctx.fillStyle = r.kain; ctx.beginPath(); ctx.arc(bx, hy - hr * 0.3, hr * 1.02, Math.PI, 0); ctx.fill(); ctx.fillRect(bx, hy - hr * 0.42, hr * 1.5, hr * 0.24); }
      else { ctx.beginPath(); ctx.arc(bx, hy - hr * 0.12, hr * 1.06, Math.PI, 0); ctx.fill(); }
      if (r.rambut === 'ikat' && !o.helm) bulat(bx + hr * 1.0, hy - hr * 0.55, hr * 0.36, hr * 0.36, r.wr);
    }
    var ey = hy + hr * 0.12, ex = hr * 0.38, er = Math.max(1, hr * 0.13);
    bulat(bx - ex, ey, er, er * 1.2, '#2a1a0e'); bulat(bx + ex, ey, er, er * 1.2, '#2a1a0e');
    if (o.bos) { // kacamata hitam
      ctx.fillStyle = '#111'; kotakBulat(bx - ex - er * 2.2, ey - er * 1.6, er * 4.2, er * 3, er); ctx.fill(); kotakBulat(bx + ex - er * 2, ey - er * 1.6, er * 4.2, er * 3, er); ctx.fill();
      garis(bx - ex + er * 1.8, ey - er * 0.6, bx + ex - er * 1.8, ey - er * 0.6, '#111', Math.max(1, er * 0.7));
      bulat(bx - ex - er * 0.6, ey - er * 0.6, er * 0.6, er * 0.4, 'rgba(255,255,255,.5)');
    }
    ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = Math.max(1, hr * 0.13); ctx.beginPath();
    if (o.wajah === 'senang') ctx.arc(bx, hy + hr * 0.32, hr * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (o.wajah === 'kesal') {
      ctx.arc(bx, hy + hr * 0.8, hr * 0.28, 1.2 * Math.PI, 1.8 * Math.PI);
      ctx.moveTo(bx - ex - er * 1.6, ey - er * 2.6); ctx.lineTo(bx - ex + er * 1.3, ey - er * 1.5);
      ctx.moveTo(bx + ex + er * 1.6, ey - er * 2.6); ctx.lineTo(bx + ex - er * 1.3, ey - er * 1.5);
    } else { ctx.moveTo(bx - hr * 0.2, hy + hr * 0.52); ctx.lineTo(bx + hr * 0.2, hy + hr * 0.52); }
    ctx.stroke();
    if (o.wajah === 'kesal') bulat(bx, hy + hr * 0.25, hr * 0.85, hr * 0.75, 'rgba(224,83,61,.28)');
    if (o.payung) {
      var px = bx + hr * 0.4, py = hy - hr * 2.3;
      garis(px, py, px, hy + hr * 1.6, '#333', Math.max(1, s * 0.02));
      ctx.fillStyle = o.payung; ctx.beginPath(); ctx.ellipse(px, py, s * 0.33, s * 0.2, 0, Math.PI, 0); ctx.fill();
    }
    return [bx, hy - hr * 1.3];
  }

  function gambarPotret(kanvas, rupa) { // potret kecil memakai gambar orang yang sama dengan di adegan
    if (F.potretPemilik(kanvas, rupa)) return;
    var simpanCtx = ctx, s = [TW, TH, OX, OY];
    ctx = kanvas.getContext('2d'); TW = 92; TH = 46; OX = kanvas.width / 2; OY = kanvas.height - 6;
    ctx.fillStyle = '#353b54'; ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    orang(0, 0, { rupa: rupa, celemek: '#8a5a2b', wajah: 'senang', skala: 1 });
    ctx = simpanCtx; TW = s[0]; TH = s[1]; OX = s[2]; OY = s[3];
  }

  // ---------- langit ----------
  var LANGIT = [[0, '#8ec5ea', '#f8e6c4'], [0.4, '#5aa6e0', '#d6ecf5'], [0.7, '#7d8fc9', '#f7b267'], [0.86, '#2e3561', '#d0707a'], [1, '#131934', '#2e3561']];
  function langit(f) {
    var i = 0; while (i < LANGIT.length - 2 && f > LANGIT[i + 1][0]) i++;
    var a = LANGIT[i], b = LANGIT[i + 1], t = batas((f - a[0]) / (b[0] - a[0]), 0, 1);
    var atas = campur(a[1], b[1], t), bawah = campur(a[2], b[2], t), vt = g.vt;
    var gr = ctx.createLinearGradient(0, 0, 0, H * 0.7); gr.addColorStop(0, atas); gr.addColorStop(1, bawah);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (f > 0.8) {
      ctx.fillStyle = '#fff';
      for (var k = 0; k < 40; k++) { ctx.globalAlpha = batas((f - 0.8) * 5, 0, 1) * (0.35 + 0.65 * Math.abs(Math.sin(vt * 0.8 + k))); ctx.fillRect(acak(k * 3 + 100) * W, acak(k * 3 + 101) * H * 0.45, 2, 2); }
      ctx.globalAlpha = 1;
      bulat(W * 0.82, H * 0.1, 16, 16, '#f6f1d5'); bulat(W * 0.82 + 7, H * 0.1 - 4, 14, 14, atas);
    } else if (!V.hujan) {
      var mx = W * (0.12 + 0.76 * f), my = H * 0.32 - Math.sin(Math.PI * Math.min(1, f * 1.1)) * H * 0.24;
      var sg = ctx.createRadialGradient(mx, my, 4, mx, my, 80); sg.addColorStop(0, 'rgba(255,240,190,.9)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = sg; ctx.fillRect(mx - 80, my - 80, 160, 160);
      bulat(mx, my, 20, 20, f > 0.62 ? '#ffb15c' : '#fff1b8');
    }
    if (V.hujan) { ctx.fillStyle = 'rgba(90,100,115,.6)'; ctx.fillRect(0, 0, W, H); }
    var cc = V.hujan ? 'rgba(120,128,140,.95)' : f > 0.8 ? 'rgba(80,90,130,.5)' : 'rgba(255,255,255,.85)';
    for (var c = 0; c < (V.hujan ? 9 : 6); c++) {
      var cw = 60 + acak(c + 50) * 80, cx = ((acak(c + 60) * (W + 300) + vt * (6 + acak(c + 70) * 10)) % (W + 300)) - 150, cy = H * (0.03 + acak(c + 80) * 0.26);
      bulat(cx, cy, cw * 0.5, cw * 0.2, cc); bulat(cx - cw * 0.22, cy - cw * 0.08, cw * 0.25, cw * 0.18, cc); bulat(cx + cw * 0.15, cy - cw * 0.13, cw * 0.28, cw * 0.22, cc);
    }
    if (!V.hujan && f < 0.8) {
      ctx.strokeStyle = 'rgba(40,40,50,.7)'; ctx.lineWidth = 2; ctx.beginPath();
      for (var bd = 0; bd < 3; bd++) {
        var bx = ((vt * 35 + bd * 40) % (W + 400)) - 200, by = H * 0.15 + bd * 9 + Math.sin(vt + bd) * 6, kp = Math.sin(vt * 9 + bd) * 4;
        ctx.moveTo(bx - 7, by - kp); ctx.lineTo(bx, by); ctx.lineTo(bx + 7, by - kp);
      }
      ctx.stroke();
    }
  }

  // ---------- jalan, trotoar, deretan ruko ----------
  var GEDUNG = (function () {
    var a = [], x = -18, i = 0;
    var nama = ['TOKO', 'FOTOKOPI', 'BENGKEL', 'LAUNDRY', 'APOTEK', 'SEMBAKO', 'SALON', 'KONTER HP', 'PERCETAKAN', 'BAKSO', 'JAHIT', 'MATERIAL'];
    var warna = ['#e8b4a0', '#a8c5da', '#f0d78c', '#b9d6a8', '#d9c2e8', '#f2efe9', '#f4c095', '#c9d6df'];
    while (x < 26) {
      var w = 2.4 + acak(i * 7 + 1) * 1.3;
      a.push({ x: x, w: w, h: 1.5 + acak(i * 7 + 2) * 1.3, c: pilih(warna, i * 7 + 3), nama: pilih(nama, i * 7 + 4), tutup: acak(i * 7 + 5) < 0.3, i: i });
      x += w + 0.15; i++;
    }
    return a;
  })();
  function tanah() {
    poli([P(-20, -1.45), P(28, -1.45), P(28, 5.85), P(-20, 5.85)], V.hujan ? '#a9a59c' : '#c9c3b6');
    ctx.strokeStyle = 'rgba(0,0,0,.07)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var yy = -1; yy <= 5; yy++) { var a = P(-20, yy), b = P(28, yy); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    for (var xx = -20; xx <= 28; xx++) { var c = P(xx, -1.45), d = P(xx, 5.85); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); }
    ctx.stroke();
    poli([P(-20, 5.85), P(28, 5.85), P(28, 6.0), P(-20, 6.0)], '#ece7dc');
    poli([P(-20, 6.0), P(28, 6.0), P(28, 8.5), P(-20, 8.5)], V.hujan ? '#3d4148' : '#4b4f58');
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(2, TW * 0.04); ctx.setLineDash([TW * 0.4, TW * 0.35]);
    var m1 = P(-20, 7.25), m2 = P(28, 7.25); ctx.beginPath(); ctx.moveTo(m1[0], m1[1]); ctx.lineTo(m2[0], m2[1]); ctx.stroke(); ctx.setLineDash([]);
    for (var zb = 6.15; zb < 8.4; zb += 0.32) poli([P(-2.6, zb), P(-1.2, zb), P(-1.2, zb + 0.17), P(-2.6, zb + 0.17)], 'rgba(255,255,255,.8)'); // zebra cross
    var lb = P(4.2, 7.85); bulat(lb[0], lb[1], TW * 0.22, TW * 0.11, '#3a3d44'); ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(lb[0], lb[1], TW * 0.16, TW * 0.08, 0, 0, Math.PI * 2); ctx.stroke();
    for (var cb = -20; cb < 28; cb += 1) if (((cb % 2) + 2) % 2) poli([P(cb, 5.85), P(cb + 1, 5.85), P(cb + 1, 6.0), P(cb, 6.0)], 'rgba(224,83,61,.55)'); // cat trotoar
    poli([P(-20, 8.5), P(28, 8.5), P(28, 9.6), P(-20, 9.6)], '#c9c3b6');
    poli([P(-20, 9.6), P(28, 9.6), P(28, 24), P(-20, 24)], '#7fae6a');
    if (V.hujan) for (var k = 0; k < 6; k++) {
      var q = P(-4 + k * 4.3, 6.5 + (k % 2) * 1.3), rr = (g.vt * 0.9 + k * 0.37) % 1;
      bulat(q[0], q[1], TW * 0.55, TW * 0.2, 'rgba(150,170,200,.3)');
      ctx.strokeStyle = 'rgba(220,230,255,' + (0.6 * (1 - rr)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(q[0], q[1], TW * 0.45 * rr + 2, TW * 0.16 * rr + 1, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function gedung() {
    var nyala = V.nyala && !V.mati, yf = -1.4;
    for (var i = 0; i < GEDUNG.length; i++) {
      var b = GEDUNG[i], x1 = b.x, x2 = b.x + b.w;
      kotak(x1, -3.6, b.w, 2.2, b.h, '#9a958c', b.c, redup(b.c, 0.78));
      if (b.tutup) {
        bidangY(x1 + 0.25, x2 - 0.25, yf, 0, 0.78, '#a3a8ad');
        ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 1; ctx.beginPath();
        for (var z = 0.08; z < 0.78; z += 0.09) { var l1 = P(x1 + 0.25, yf, z), l2 = P(x2 - 0.25, yf, z); ctx.moveTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); }
        ctx.stroke();
      } else {
        var dalam = bidangY(x1 + 0.25, x2 - 0.25, yf, 0, 0.78, '#5a4a3e');
        bidangY(x1 + 0.35, x2 - 0.35, yf, 0.12, 0.32, redup(b.c, 0.6));
        if (nyala) jendela.push(dalam);
      }
      bidangY(x1 + 0.1, x2 - 0.1, yf, 0.84, 1.14, '#fff8ec');
      teksBidang(b.nama, (x1 + x2) / 2, yf, 0.99, b.w - 0.4, TW * 0.2, redup(b.c, 0.45));
      if (b.h > 2.0) for (var wx = x1 + 0.35, k = 0; wx < x2 - 0.5; wx += 0.8, k++) {
        var jd = bidangY(wx, wx + 0.42, yf, 1.4, 1.85, V.f > 0.8 ? '#3a4057' : '#a9cbe0');
        if (nyala && acak(b.i * 31 + k) < 0.6) jendela.push(jd);
        garisP(P(wx + 0.21, yf + 0.001, 1.4), P(wx + 0.21, yf + 0.001, 1.85), 'rgba(255,255,255,.5)', 1);
        if (k === 0 && acak(b.i * 43) < 0.6) { balok(wx, yf, 0.34, 0.14, 0.2, '#e8e8e8', 1.12); var ac = P(wx + 0.17, yf + 0.141, 1.22); bulat(ac[0], ac[1], TW * 0.05, TW * 0.05, '#bfc4ca'); }
      }
      if (acak(b.i * 41) < 0.55) { // tandon air di atap
        var tw = pilih(['#f29e4c', '#3d7fe0', '#e8e8e8'], b.i * 5), tx = x1 + 0.3 + acak(b.i * 3) * (b.w - 1.0);
        balok(tx, -2.9, 0.42, 0.42, 0.36, tw, b.h); var tp = P(tx + 0.21, -2.69, b.h + 0.36); bulat(tp[0], tp[1], TW * 0.16, TW * 0.08, redup(tw, 1));
      }
      if (!b.tutup) { // kanopi bergaris di atas toko
        var kc = pilih(['#e0533d', '#3d7fe0', '#6aa84f', '#e69138'], b.i * 9);
        kotak(x1 + 0.2, yf, b.w - 0.4, 0.38, 0.03, redup(kc, 0.9), kc, redup(kc, 0.7), 0.78);
        for (var st = x1 + 0.2, sk = 0; st < x2 - 0.25; st += 0.3, sk++) if (sk % 2) bidangY(st, Math.min(st + 0.3, x2 - 0.2), yf + 0.381, 0.7, 0.81, '#fff8ec');
        pot(x1 + 0.2, yf + 0.25);
      }
    }
  }
  var TIANG = [-6, 3.2, 12.4, 21.6];
  function titikKabel(i, t) {
    var a = P(TIANG[i] + 0.3, -0.95, 2.55), b = P(TIANG[i + 1] + 0.3, -0.95, 2.55), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + TW * 0.35];
    return [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  }
  function tiangListrik() {
    TIANG.forEach(function (x) {
      garisP(P(x, -0.95, 0), P(x, -0.95, 2.75), '#6b6f75', Math.max(3, TW * 0.07));
      garisP(P(x - 0.4, -0.95, 2.55), P(x + 0.4, -0.95, 2.55), '#55595f', Math.max(2, TW * 0.04));
    });
    ctx.strokeStyle = 'rgba(30,30,35,.7)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (var i = 0; i < TIANG.length - 1; i++) for (var k = -0.6; k <= 0.01; k += 0.6) {
      var a = P(TIANG[i] + 0.3 + k, -0.95, 2.55), b = P(TIANG[i + 1] + 0.3 + k, -0.95, 2.55);
      ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + TW * 0.35, b[0], b[1]);
    }
    ctx.stroke();
    if (!V.hujan && V.f < 0.85) for (var q = 0; q < 3; q++) {
      var bp = titikKabel(1, 0.32 + q * 0.09);
      bulat(bp[0], bp[1] - 4, 4.5, 3.5, '#3b3530'); bulat(bp[0] + 4, bp[1] - 7, 2.5, 2.5, '#3b3530');
    }
  }

  // ---------- warung sesuai tahap ----------
  var BOTOL = ['#e9c46a', '#e76f51', '#2a9d8f', '#f4a261', '#a8dadc', '#6b4226'];
  function rak(x1, n, z) {
    balok(x1, 0, n * 0.42 + 0.1, 0.22, 0.04, '#8a5a2b', z);
    for (var k = 0; k < n; k++) balok(x1 + 0.08 + k * 0.42, 0.03, 0.22, 0.16, 0.2, BOTOL[k % BOTOL.length], z + 0.04);
  }
  function renteng(x1, y, z) {
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++)
      bidangY(x1 + c * 0.24, x1 + c * 0.24 + 0.19, y, z - r * 0.12 - 0.1, z - r * 0.12, ['#e0533d', '#f1c232', '#3d7fe0', '#6aa84f'][(c + r) % 4]);
  }
  function papanNama(teks, x1, x2, t) {
    if (V.neon) {
      kotak(x1, -0.22, x2 - x1, 0.1, 0.42, '#2b2b2b', '#1d1d1d', '#151515', 1.12);
      teksBidang(teks, (x1 + x2) / 2, -0.12, 1.33, x2 - x1 - 0.3, TW * 0.3, V.mati ? '#5a4a55' : '#ffd1ec');
      if (!V.mati) nyalakan(P((x1 + x2) / 2, -0.12, 1.33), TW * 2.2, 'rgba(255,110,200,' + (V.nyala ? 0.55 : 0.3) + ')');
    } else {
      kotak(x1, -0.22, x2 - x1, 0.1, 0.42, '#a3652e', ['#8a5a2b', '#8a5a2b', '#5c3a21', '#2f3640'][t], '#5c3a21', 1.12);
      teksBidang(teks, (x1 + x2) / 2, -0.12, 1.33, x2 - x1 - 0.3, TW * 0.26, t === 3 ? '#f3e3c3' : '#fff1c9');
    }
  }
  function jendelaKiri(warnaBingkai) {
    bidangX(0, 1.5, 3.3, 0.4, 0.95, warnaBingkai);
    var kaca = bidangX(0.001, 1.6, 3.2, 0.47, 0.88, V.f > 0.8 ? '#3a4057' : '#a9cbe0');
    garisP(P(0.002, 2.4, 0.47), P(0.002, 2.4, 0.88), warnaBingkai, 2);
    if (V.nyala && !V.mati) jendela.push(kaca);
  }
  function lampuDinding(x, z) {
    var p = P(x, 0.05, z); bulat(p[0], p[1], TW * 0.07, TW * 0.07, V.mati ? '#8a7a60' : '#ffe9a8');
    if (V.nyala && !V.mati) nyalakan(p, TW * 1.3, 'rgba(255,200,120,.5)');
  }
  function gelasRacik(x, y, z) { // gelas yang sedang diracik, lapisan sesuai bahan
    var p = P(x, y, z), w = TW * 0.17, h = TW * 0.28, n = g.gelas.length;
    for (var i = 0; i < n; i++) { ctx.fillStyle = BAHAN[g.gelas[i]].warna; ctx.fillRect(p[0] - w / 2, p[1] - (i + 1) * h / 6, w, h / 6 + 0.5); }
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.strokeRect(p[0] - w / 2, p[1] - h, w, h);
    if (n) uap(p[0], p[1] - h - 2, TW * 0.18);
  }
  function warung(t, demo, pk) {
    if (t >= 1) {
      var L = [null, ['#d9c3a0', '#cdb590'], ['#c79e72', '#b98f63'], ['#c89b6d', '#bb8e60']][t];
      for (var x = 0; x < GX; x++) for (var y = 0; y < GY; y++) poli([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], L[(x + y) % 2]);
      if (t === 3 && (demo ? 2 : g.p.kafe.dekor) >= 4) poli([P(0.6, 3.2), P(6.6, 3.2), P(6.6, 5.0), P(0.6, 5.0)], '#8e3b46'); // karpet
      var dw = [null, '#ead9b6', '#9a6d48', '#b0614a'][t];
      kotak(-0.12, -0.12, GX + 0.12, 0.12, 1.1, redup(dw, 0.9), dw, redup(dw, 0.75));
      kotak(-0.12, 0, 0.12, GY, 1.1, dw, redup(dw, 0.8), redup(dw, 0.88));
      if (t === 1) {
        bidangY(0, GX, 0, 0, 0.32, redup(dw, 0.88)); bidangX(0, 0, GY, 0, 0.32, redup(dw, 0.78));
        rak(0.4, 5, 0.66); renteng(3.0, 0.001, 0.98);
        bidangY(4.8, 5.4, 0.001, 0.5, 0.95, '#fff8ec'); bidangY(4.8, 5.4, 0.002, 0.84, 0.95, '#e0533d');
        jendelaKiri('#8a5a2b'); lampuDinding(4.2, 0.95);
        papanNama('WARUNG KOPI', 1.0, 4.6, t);
      } else if (t === 2) {
        ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 1; ctx.beginPath();
        for (var zz = 0.14; zz < 1.1; zz += 0.14) { var a = P(0, 0.001, zz), b = P(GX, 0.001, zz); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); var c2 = P(0.001, 0, zz), d2 = P(0.001, GY, zz); ctx.moveTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); }
        ctx.stroke();
        rak(0.4, 6, 0.62);
        bidangY(4.1, 6.4, 0.001, 0.4, 1.0, '#8a6142'); bidangY(4.18, 6.32, 0.002, 0.46, 0.94, '#2f3b33');
        teksBidang('MENU', 5.25, 0.003, 0.84, 1.6, TW * 0.16, '#f3f0e6');
        for (var ln = 0; ln < 3; ln++) garisP(P(4.5, 0.003, 0.72 - ln * 0.09), P(5.9 - ln * 0.25, 0.003, 0.72 - ln * 0.09), 'rgba(243,240,230,.7)', 1.5);
        jendelaKiri('#5c3a21'); lampuDinding(1.0, 0.98); lampuDinding(3.5, 0.98);
        papanNama('KEDAI KOPI', 1.0, 4.6, t);
      } else { // KAFE DI RUKO: dinding bata, lantai 2 ruko di atas, dekorasi bertingkat
        var dk = demo ? 2 : g.p.kafe.dekor;
        ctx.strokeStyle = 'rgba(60,20,10,.22)'; ctx.lineWidth = 1; ctx.beginPath();
        for (var bz = 0.1, br = 0; bz < 1.1; bz += 0.1, br++) {
          var b1 = P(0, 0.001, bz), b2 = P(GX, 0.001, bz); ctx.moveTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]);
          for (var bx = (br % 2) * 0.2; bx < GX; bx += 0.4) { var v1 = P(bx, 0.001, bz), v2 = P(bx, 0.001, bz - 0.1); ctx.moveTo(v1[0], v1[1]); ctx.lineTo(v2[0], v2[1]); }
        }
        ctx.stroke();
        // lantai atas ruko (fasad) + papan nama besar
        kotak(-0.12, -0.12, GX + 0.12, 0.12, 1.45, '#d8cfc0', '#efe6d2', '#c9bfae', 1.1);
        bidangY(0.3, GX - 0.3, 0.001, 1.15, 1.48, '#2b2f3a');
        teksBidang(V.neon ? 'KAFE NAIK KELAS' : 'KAFE NAIK KELAS', GX / 2, 0.002, 1.315, GX - 1.2, TW * 0.26, V.neon && !V.mati ? '#ffd1ec' : '#f3e3c3');
        if (V.neon && !V.mati) nyalakan(P(GX / 2, 0.01, 1.32), TW * 3, 'rgba(255,110,200,' + (V.nyala ? 0.5 : 0.25) + ')');
        for (var wx = 0.5, wk = 0; wx < GX - 0.6; wx += 1.3, wk++) {
          var jw = bidangY(wx, wx + 0.8, 0.001, 1.7, 2.35, V.f > 0.8 ? '#3a4057' : '#a9cbe0');
          garisP(P(wx + 0.4, 0.002, 1.7), P(wx + 0.4, 0.002, 2.35), '#efe6d2', 2);
          if (V.nyala && !V.mati && wk % 2 === 0) jendela.push(jw);
        }
        jendelaKiri('#5c3a21');
        if (dk >= 2) { // lukisan
          bidangY(3.0, 3.85, 0.001, 0.45, 0.98, '#f3e3c3'); bidangY(3.08, 3.77, 0.002, 0.52, 0.91, '#e09f6e'); bidangY(3.08, 3.77, 0.003, 0.52, 0.66, '#45818e');
          bidangY(4.15, 4.75, 0.001, 0.55, 0.95, '#f3e3c3'); bidangY(4.22, 4.68, 0.002, 0.61, 0.89, '#c27ba0');
        }
        if (dk >= 4) { // rak buku
          balok(0.3, 0, 2.3, 0.25, 0.04, '#5c3a21', 0.55); balok(0.3, 0, 2.3, 0.25, 0.04, '#5c3a21', 0.85);
          for (var bk = 0; bk < 14; bk++) balok(0.35 + bk * 0.16, 0.04, 0.12, 0.18, 0.2 + acak(bk) * 0.06, BOTOL[bk % BOTOL.length], bk < 7 ? 0.59 : 0.89);
        }
        if (dk >= 5) { // neon seni
          teksBidang('NGOPI DULU', 5.6, 0.004, 0.78, 1.6, TW * 0.15, V.mati ? '#5a4a55' : '#9ff3ff');
          if (!V.mati) nyalakan(P(5.6, 0.01, 0.78), TW * 1.5, 'rgba(120,230,255,.35)');
        }
        if (dk >= 3) for (var lx = 0.2; lx < GX; lx += 0.45) { // lampu untai
          var lp = P(lx, 0.03, 1.04 - Math.abs(Math.sin(lx * 3.5)) * 0.06);
          bulat(lp[0], lp[1], 2.5, 2.5, V.mati ? '#7a7060' : '#ffe9a8');
          if ((V.nyala || dk >= 5) && !V.mati) nyalakan(lp, TW * 0.5, 'rgba(255,210,140,.35)');
        }
        else { lampuDinding(1.2, 0.98); lampuDinding(4.6, 0.98); }
      }
    }
    if (pk('kulkas')) {
      kotak(5.7, 0.15, 0.8, 0.6, 0.85, '#eef3f6', '#dfe9f0', '#b8c9d6');
      bidangY(5.78, 6.42, 0.751, 0.08, 0.78, V.mati ? '#5d6b75' : '#bfe3f5');
      for (var rk = 0; rk < 3; rk++) for (var bt = 0; bt < 4; bt++) bidangY(5.84 + bt * 0.14, 5.93 + bt * 0.14, 0.752, 0.14 + rk * 0.22, 0.3 + rk * 0.22, BOTOL[(bt + rk) % BOTOL.length]);
    }
    if (pk('speaker')) {
      kotak(0.2, 0.2, 0.35, 0.35, 0.5, '#444', '#2b2b2b', '#1f1f1f');
      var sp1 = P(0.375, 0.55, 0.33), sp2 = P(0.375, 0.55, 0.13);
      bulat(sp1[0], sp1[1], TW * 0.08, TW * 0.08, '#111'); bulat(sp2[0], sp2[1], TW * 0.06, TW * 0.06, '#111');
      if (!demo && g.layar === 'main') for (var nt = 0; nt < 2; nt++) {
        var u = (g.vt * 0.45 + nt * 0.5) % 1, np = P(0.5 + u * 0.6, 0.4, 0.6 + u * 0.9);
        ctx.globalAlpha = 1 - u; bulat(np[0], np[1], 4, 3, '#2a1a0e'); garis(np[0] + 3.5, np[1], np[0] + 3.5, np[1] - 12, '#2a1a0e', 1.6); ctx.globalAlpha = 1;
      }
    }
    // penjual & barista
    orang(t === 0 ? 4.3 : 3.6, 0.6, { rupa: !demo && pemilik() ? pemilik().rupa : RUPA_PENJUAL, celemek: '#8a5a2b', angkat: g.aksiT > 0, skala: 1.05, wajah: 'senang' });
    if (t === 3 && !demo) {
      var sf = g.p.staf;
      if (sf.barista) orang(2.2, 0.6, { rupa: rupaDari(sf.barista.rupa), baju: '#2b2b2b', celemek: '#3b2a20', angkat: g.baristaAksi > 0 });
      if (sf.kasir) orang(5.5, 0.55, { rupa: rupaDari(sf.kasir.rupa), baju: '#45818e', celemek: '#2f4a6b', wajah: 'senang' });
    } else if (pk('barista')) orang(2.2, 0.6, { rupa: RUPA_BARISTA, baju: pk('mahir') ? '#2b2b2b' : '#45818e', celemek: '#3b2a20', angkat: g.baristaAksi > 0 });
    if (t === 0) {
      // gerobak
      var roda = [P(2.2, 1.8, 0.14), P(4.4, 1.8, 0.14)];
      kotak(1.8, 1.1, 3, 0.7, 0.55, '#c27b3e', '#a3652e', '#8a5426', 0.12);
      bidangY(1.9, 4.7, 1.801, 0.22, 0.27, '#f1c232'); bidangY(1.9, 4.7, 1.801, 0.55, 0.6, '#f1c232');
      teksBidang(V.neon ? '' : 'KOPI', 3.3, 1.802, 0.41, 1.4, TW * 0.24, '#fff1c9');
      roda.forEach(function (r) { bulat(r[0], r[1], TW * 0.15, TW * 0.16, '#2b2018'); bulat(r[0], r[1], TW * 0.06, TW * 0.06, '#9a958c'); });
      for (var gk = 0; gk < 4; gk++) balok(2.0 + gk * 0.24, 1.25, 0.18, 0.25, 0.1, ['#e9a03b', '#d9822b', '#c96f2b', '#e9b65b'][gk], 0.67);
      kotak(1.92, 1.15, 1.05, 0.5, 0.3, 'rgba(225,242,255,.35)', 'rgba(205,228,245,.45)', 'rgba(185,212,235,.45)', 0.67);
      balok(3.1, 1.3, 0.22, 0.22, 0.34, '#d14b3a', 0.67); balok(3.12, 1.32, 0.18, 0.18, 0.05, '#f3e3c3', 1.01);
      balok(3.42, 1.3, 0.22, 0.22, 0.3, '#45818e', 0.67);
      gelasRacik(4.25, 1.7, 0.67);
      [[1.85, 1.15], [4.75, 1.15], [1.85, 1.75], [4.75, 1.75]].forEach(function (c) { garisP(P(c[0], c[1], 0.67), P(c[0], c[1], 1.35), '#5c3a21', Math.max(2, TW * 0.04)); });
      kotak(1.7, 1.0, 3.2, 0.9, 0.07, '#e0533d', '#f3e3c3', '#d8c7ab', 1.35);
      for (var st = 0; st < 6; st++) bidangY(1.7 + st * 0.55, 1.7 + st * 0.55 + 0.27, 1.901, 1.35, 1.42, '#e0533d');
      renteng(2.0, 1.902, 1.33);
      var bh = P(3.3, 1.45, 1.22); garisP(P(3.3, 1.45, 1.35), bh, '#333', 1); bulat(bh[0], bh[1], TW * 0.06, TW * 0.07, V.mati ? '#8a7a60' : '#ffe9a8');
      if (V.nyala && !V.mati) nyalakan(bh, TW * 1.6, 'rgba(255,200,120,.55)');
      if (V.neon) { teksBidang('KOPI', 3.3, 1.902, 1.385, 2.6, TW * 0.12, V.mati ? '#5a4a55' : '#ffe3f3'); if (!V.mati) nyalakan(P(3.3, 1.9, 1.38), TW * 1.6, 'rgba(255,110,200,.45)'); }
    } else {
      var warnaMeja = [null, ['#c27b3e', '#a3652e', '#8a5426'], ['#6b4a2e', '#5c3a21', '#4a2e1a'], ['#f3e3c3', '#3b3f4f', '#2b2f3a']][t];
      kotak(0.8, 1.1, 5.2, 0.7, 0.6, warnaMeja[0], warnaMeja[1], warnaMeja[2]);
      if (t === 3) bidangY(0.9, 5.9, 1.801, 0.15, 0.45, '#46525f');
      if (t === 1) { ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 1; ctx.beginPath(); for (var pl = 1.3; pl < 6; pl += 0.5) { var p1 = P(pl, 1.801, 0), p2 = P(pl, 1.801, 0.6); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); } ctx.stroke(); }
      for (var gl = 0; gl < 3; gl++) { var gp = P(1.0 + gl * 0.22, 1.35, 0.6); ctx.fillStyle = 'rgba(240,248,255,.85)'; ctx.fillRect(gp[0] - 3, gp[1] - 9, 6, 9); }
      if (t === 1) { balok(1.9, 1.25, 0.22, 0.22, 0.34, '#d14b3a', 0.6); balok(1.92, 1.27, 0.18, 0.18, 0.05, '#f3e3c3', 0.94); }
      else { balok(1.85, 1.25, 0.25, 0.25, 0.2, '#6b4226', 0.6); balok(1.85, 1.25, 0.25, 0.25, 0.07, '#d8c7ab', 0.8); }
      if (t === 3) { kotak(4.2, 1.15, 0.7, 0.45, 0.45, '#cfd6dd', '#a9b3bd', '#8f99a3', 0.6); var em = P(4.55, 1.6, 0.85); bulat(em[0], em[1], 3, 3, '#e0533d'); uap(em[0] - 6, em[1] - 8, TW * 0.2); }
      balok(5.3, 1.25, 0.45, 0.35, 0.22, '#5a5f6a', 0.6);
      if (t === 3 && !demo && g.p.kafe.dapur) { // etalase makanan
        for (var kue = 0; kue < 4; kue++) balok(0.95 + kue * 0.2, 1.3, 0.15, 0.25, 0.08, ['#e3b46a', '#f1d04b', '#5a3420', '#f7a928'][kue], 0.6);
        kotak(0.9, 1.2, 0.85, 0.45, 0.28, 'rgba(225,242,255,.35)', 'rgba(205,228,245,.45)', 'rgba(185,212,235,.45)', 0.6);
      }
      gelasRacik(3.2, 1.75, 0.6);
    }
    if (pk('genset')) {
      kotak(6.2, 1.6, 0.6, 0.5, 0.35, '#d14b3a', '#a83a2c', '#8f3024');
      if (g.kejadian && g.kejadian.id === 'matilampu' && !demo && g.layar === 'main') for (var pf = 0; pf < 3; pf++) {
        var u2 = (g.vt * 0.8 + pf / 3) % 1, ep = P(6.7, 1.7, 0.4 + u2 * 0.8);
        ctx.globalAlpha = 0.5 * (1 - u2); bulat(ep[0], ep[1], 4 + u2 * 10, 4 + u2 * 8, '#777'); ctx.globalAlpha = 1;
      }
    }
  }

  // ---------- benda di lantai (diurutkan dari belakang ke depan) ----------
  var MEJA_KAFE = [[1.0, 3.5], [3.0, 3.5], [5.0, 3.5], [1.0, 4.45], [3.0, 4.45], [5.0, 4.45]];
  function mejaList(t, demo, pk) {
    var m = [];
    if (t >= 3 && !demo) return MEJA_KAFE.slice(0, (g.p.kafe.meja || 1) + 1);
    if (t >= 1 || demo) m.push([1.3, 4.0]);
    if (pk('meja1') || t >= 2) m.push([3.3, 4.0]);
    if (pk('meja2') || t >= 3) m.push([5.3, 4.0]);
    return m;
  }
  function kursiList() {
    var a = []; mejaList(g.p.tahap, false, punya).forEach(function (m) { a.push([m[0] - 0.3, m[1] + 0.3], [m[0] + 1.0, m[1] + 0.3]); });
    return a;
  }
  function pohon(x, y) {
    var a = P(x, y, 0), b = P(x, y, 1.3); bulat(a[0], a[1], TW * 0.4, TW * 0.15, 'rgba(0,0,0,.18)');
    garisP(a, b, '#6b4a2e', Math.max(4, TW * 0.12));
    var c = P(x, y, 1.75), daun = V.hujan ? ['#4f7a45', '#5f8f52', '#6fa05f'] : ['#4e8a3e', '#62a14f', '#7bb866'];
    bulat(c[0] - TW * 0.3, c[1] + TW * 0.1, TW * 0.45, TW * 0.38, daun[0]); bulat(c[0] + TW * 0.3, c[1] + TW * 0.05, TW * 0.45, TW * 0.38, daun[0]);
    bulat(c[0], c[1] - TW * 0.2, TW * 0.5, TW * 0.42, daun[1]); bulat(c[0] - TW * 0.1, c[1] - TW * 0.35, TW * 0.28, TW * 0.22, daun[2]);
  }
  function tiangLampu(x, y) {
    var a = P(x, y, 0), b = P(x, y, 2.3), c = P(x - 0.45, y, 2.3);
    garisP(a, b, '#4b4f58', Math.max(3, TW * 0.06)); garisP(b, c, '#4b4f58', Math.max(2, TW * 0.04));
    bulat(c[0], c[1] + 3, TW * 0.1, TW * 0.05, V.nyala && !V.mati ? '#fff3c4' : '#9a958c');
    if (V.nyala && !V.mati) { nyalakan([c[0], c[1] + 6], TW * 2.4, 'rgba(255,225,150,.45)'); var gd = P(x - 0.45, y, 0); nyalakan(gd, TW * 1.4, 'rgba(255,225,150,.25)'); }
  }
  function kucing(x, y) {
    var p = P(x, y, 0), s = TW, ekor = Math.sin(g.vt * 2) * 0.25;
    bulat(p[0], p[1], s * 0.17, s * 0.06, 'rgba(0,0,0,.2)');
    ctx.strokeStyle = '#d9822b'; ctx.lineWidth = s * 0.04; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0] + s * 0.12, p[1] - s * 0.05);
    ctx.quadraticCurveTo(p[0] + s * 0.26, p[1] - s * 0.02, p[0] + s * 0.22 + ekor * s * 0.2, p[1] - s * 0.16); ctx.stroke();
    bulat(p[0], p[1] - s * 0.07, s * 0.15, s * 0.08, '#e69138');
    bulat(p[0] - s * 0.12, p[1] - s * 0.1, s * 0.07, s * 0.065, '#e69138');
    poli([[p[0] - s * 0.17, p[1] - s * 0.14], [p[0] - s * 0.15, p[1] - s * 0.2], [p[0] - s * 0.12, p[1] - s * 0.15]], '#e69138');
    poli([[p[0] - s * 0.1, p[1] - s * 0.15], [p[0] - s * 0.07, p[1] - s * 0.2], [p[0] - s * 0.06, p[1] - s * 0.14]], '#e69138');
    garis(p[0] - s * 0.15, p[1] - s * 0.1, p[0] - s * 0.13, p[1] - s * 0.1, '#2a1a0e', 1.2); garis(p[0] - s * 0.1, p[1] - s * 0.1, p[0] - s * 0.08, p[1] - s * 0.1, '#2a1a0e', 1.2);
  }
  function sepeda(x, y, warna) {
    var a = P(x - 0.22, y, 0.12), b = P(x + 0.22, y, 0.12), j = P(x, y, 0.3);
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2; [a, b].forEach(function (r) { ctx.beginPath(); ctx.ellipse(r[0], r[1], TW * 0.12, TW * 0.12, 0, 0, Math.PI * 2); ctx.stroke(); });
    ctx.strokeStyle = warna; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(j[0], j[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(j[0], j[1]); ctx.lineTo(j[0] + TW * 0.12, j[1] - TW * 0.08); ctx.stroke();
  }
  function tenda(x, y, warna) {
    balok(x, y, 1.4, 0.7, 0.45, '#c27b3e');
    for (var k = 0; k < 4; k++) balok(x + 0.1 + k * 0.32, y + 0.15, 0.22, 0.3, 0.1, BOTOL[(k + 2) % BOTOL.length], 0.45);
    [[x, y], [x + 1.4, y], [x, y + 0.7], [x + 1.4, y + 0.7]].forEach(function (c) { garisP(P(c[0], c[1], 0), P(c[0], c[1], 1.2), '#5c3a21', 2); });
    kotak(x - 0.1, y - 0.1, 1.6, 0.9, 0.06, warna, '#fff8ec', redup(warna, 0.7), 1.2);
  }
  // gambar menempel di bidang samping (y tetap): satuan lokal = ubin, sumbu-y lokal ke atas
  function profil(x, y, a, z0, sx, sz) { var p = P(x, y, z0 || 0), kx = sx || 1, kz = sz || 1; ctx.save(); ctx.transform(a * kx * TW / 2, a * kx * TH / 2, 0, -TW * kz, p[0], p[1]); }
  function lingkar(cx, cy, r, warna) { ctx.fillStyle = warna; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); }
  function bayanganMiring(x, y, panjang, lebar) {
    var p = P(x, y, 0); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(TH, TW));
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, panjang * TW * 0.3, lebar * TW * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function kilau(x, y, s, fase) {
    var k = 0.5 + 0.5 * Math.sin(g.vt * 5 + fase); if (k < 0.35) return;
    s *= k; ctx.globalAlpha = k;
    poli([[x, y - s], [x + s * 0.22, y - s * 0.22], [x + s, y], [x + s * 0.22, y + s * 0.22], [x, y + s], [x - s * 0.22, y + s * 0.22], [x - s, y], [x - s * 0.22, y - s * 0.22]], '#fff6c8');
    ctx.globalAlpha = 1;
  }
  function rodaP(x, y, a, r, krom, sx, sz) { // roda di bidang samping, jari-jari berputar
    profil(x, y, a, 0, sx || 1.6, sz || 0.9);
    lingkar(0, r, r, '#1b1b1b'); lingkar(0, r, r * 0.58, krom || '#c7ccd3'); lingkar(0, r, r * 0.22, '#555');
    ctx.strokeStyle = 'rgba(80,85,95,.9)'; ctx.lineWidth = r * 0.12; ctx.beginPath();
    for (var j = 0; j < 5; j++) { var an = g.vt * 12 * a + j * 1.2566; ctx.moveTo(0, r); ctx.lineTo(Math.cos(an) * r * 0.55, r + Math.sin(an) * r * 0.55); }
    ctx.stroke(); ctx.restore();
  }
  function motor(v) {
    var x = v.x, y = v.y, a = v.arah, w = v.warna;
    bayanganMiring(x, y, 1.4, 0.3);
    rodaP(x - a * 0.465, y, a, 0.105, null, 1.5, 0.75); rodaP(x + a * 0.465, y, a, 0.105, null, 1.5, 0.75);
    profil(x, y, a, 0, 1.5, 0.75);
    poli([[-0.12, 0.1], [-0.42, 0.12], [-0.44, 0.16], [-0.14, 0.15]], '#9aa0a8');
    ctx.strokeStyle = w; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(0.31, 0.105, 0.135, 0.3 * Math.PI, 0.95 * Math.PI); ctx.stroke();
    poli([[-0.46, 0.22], [-0.16, 0.15], [-0.08, 0.17], [-0.06, 0.34], [-0.4, 0.38], [-0.48, 0.3]], w);
    poli([[-0.44, 0.31], [-0.1, 0.27], [-0.09, 0.31], [-0.42, 0.35]], 'rgba(255,255,255,.22)');
    poli([[-0.1, 0.14], [0.17, 0.14], [0.17, 0.18], [-0.1, 0.18]], '#3a3a3a');
    poli([[0.13, 0.14], [0.25, 0.15], [0.35, 0.5], [0.28, 0.57], [0.2, 0.45], [0.13, 0.22]], w);
    poli([[0.2, 0.2], [0.24, 0.2], [0.31, 0.46], [0.28, 0.5]], 'rgba(255,255,255,.3)');
    poli([[-0.41, 0.37], [-0.08, 0.34], [-0.06, 0.39], [-0.19, 0.42], [-0.39, 0.43]], '#222');
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 0.024; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.28, 0.56); ctx.lineTo(0.21, 0.64); ctx.moveTo(0.24, 0.61); ctx.lineTo(0.21, 0.73); ctx.stroke();
    lingkar(0.21, 0.74, 0.028, '#c7ccd3');
    poli([[0.32, 0.45], [0.37, 0.47], [0.36, 0.54], [0.31, 0.52]], '#fff6c8');
    poli([[-0.48, 0.3], [-0.46, 0.34], [-0.43, 0.34], [-0.45, 0.29]], '#e0533d');
    poli([[-0.52, 0.19], [-0.46, 0.19], [-0.46, 0.25], [-0.52, 0.25]], '#111');
    ctx.restore();
    if (v.bonceng) orang(x - a * 0.46, y - 0.01, { z: 0.27, duduk: true, skala: 0.78, rupa: v.rupa2, helm: v.helm2 });
    orang(x - a * 0.2, y, { z: 0.27, duduk: true, skala: 0.82, rupa: v.rupa, helm: v.helm, jaket: true });
    if (V.nyala) { nyalakan(P(x + a * 0.53, y, 0.37), TW * 1.1, 'rgba(255,240,200,.65)'); nyalakan(P(x - a * 0.7, y, 0.23), TW * 0.4, 'rgba(255,60,40,.5)'); }
  }
  function mobil(v, panjang, tinggi) {
    var x = v.x, y = v.y, a = v.arah, w = v.warna, L = panjang / 2, d = 0.36;
    bayanganMiring(x, y, panjang + 0.2, 0.85);
    rodaP(x - 0.55 * L / 0.85, y + d, 1, 0.12); rodaP(x + 0.55 * L / 0.85, y + d, 1, 0.12);
    kotak(x - L, y - d, panjang, d * 2, 0.24, w, redup(w, 0.86), redup(w, 0.7), 0.13);
    var kx = x - L * 0.55 - a * 0.12, kp = L * 1.1;
    kotak(kx, y - d + 0.04, kp, d * 2 - 0.08, tinggi, '#bcd6e4', '#86afc6', '#7aa1b8', 0.37);
    garisP(P(kx + kp * 0.5, y + d - 0.039, 0.37), P(kx + kp * 0.5, y + d - 0.039, 0.37 + tinggi), w, Math.max(2, TW * 0.035));
    poli([P(kx + 0.05, y + d - 0.038, 0.4 + tinggi * 0.5), P(kx + kp * 0.3, y + d - 0.038, 0.37 + tinggi - 0.03), P(kx + kp * 0.4, y + d - 0.038, 0.37 + tinggi - 0.03), P(kx + 0.15, y + d - 0.038, 0.4 + tinggi * 0.5)], 'rgba(255,255,255,.4)');
    kotak(kx - 0.02, y - d + 0.03, kp + 0.04, d * 2 - 0.06, 0.04, w, redup(w, 0.86), redup(w, 0.7), 0.37 + tinggi);
    garisP(P(x, y + d + 0.001, 0.15), P(x, y + d + 0.001, 0.36), 'rgba(0,0,0,.25)', 1);
    garisP(P(x - L + 0.1, y + d + 0.001, 0.33), P(x + L - 0.1, y + d + 0.001, 0.33), 'rgba(255,255,255,.35)', 1.5);
    var f = P(x + a * L, y + d - 0.06, 0.28), bl = P(x - a * L, y + d - 0.06, 0.28);
    bulat(f[0], f[1], TW * 0.045, TW * 0.03, '#fff6c8'); bulat(bl[0], bl[1], TW * 0.045, TW * 0.03, '#e0533d');
    var sp = P(kx + (a > 0 ? kp : 0), y + d + 0.02, 0.42); bulat(sp[0], sp[1], TW * 0.035, TW * 0.025, w);
    if (V.nyala) { nyalakan(f, TW * 1.2, 'rgba(255,240,200,.6)'); nyalakan(bl, TW * 0.5, 'rgba(255,60,40,.45)'); }
  }
  function angkot(v) {
    var x = v.x, y = v.y, a = v.arah, w = v.warna;
    bayanganMiring(x, y, 2.2, 0.9);
    rodaP(x - 0.65, y + 0.38, 1, 0.12); rodaP(x + 0.65, y + 0.38, 1, 0.12);
    kotak(x - 1.0, y - 0.38, 2.0, 0.76, 0.6, '#f2f2f2', w, redup(w, 0.72), 0.12);
    for (var i = 0; i < 4; i++) bidangY(x - 0.85 + i * 0.44, x - 0.85 + i * 0.44 + 0.38, y + 0.381, 0.47, 0.66, '#9fc3d6');
    bidangY(x - 1.0, x + 1.0, y + 0.382, 0.28, 0.35, '#f1c232'); bidangY(x - 1.0, x + 1.0, y + 0.383, 0.37, 0.39, '#fff8ec');
    if (a > 0) bidangY(x - 0.95, x - 0.6, y + 0.384, 0.14, 0.44, '#2b2f3a'); else bidangY(x + 0.6, x + 0.95, y + 0.384, 0.14, 0.44, '#2b2f3a');
    balok(x - 0.6, y - 0.25, 1.2, 0.5, 0.06, '#d8d8d8', 0.72);
    var f = P(x + a * 1.0, y + 0.25, 0.3); bulat(f[0], f[1], TW * 0.05, TW * 0.035, '#fff6c8');
    if (V.nyala) nyalakan(f, TW * 1.2, 'rgba(255,240,200,.6)');
  }
  function mobilMewah(x, y) {
    bayanganMiring(x, y, 2.9, 0.95);
    rodaP(x - 0.82, y + 0.4, 1, 0.13, '#e3e7ec'); rodaP(x + 0.82, y + 0.4, 1, 0.13, '#e3e7ec');
    kotak(x - 1.3, y - 0.4, 2.6, 0.8, 0.27, '#2c2c38', '#15151b', '#0e0e13', 0.13);
    bidangY(x - 1.3, x + 1.3, y + 0.401, 0.28, 0.31, '#d4af37');
    bidangY(x - 1.3, x + 1.3, y + 0.402, 0.14, 0.17, '#c9ced6');
    bidangX(x + 1.301, y - 0.3, y + 0.3, 0.16, 0.34, '#c9ced6');
    for (var gl = -0.25; gl <= 0.26; gl += 0.1) garisP(P(x + 1.302, y + gl, 0.17), P(x + 1.302, y + gl, 0.33), '#7d838c', 1);
    kotak(x - 0.7, y - 0.36, 1.3, 0.72, 0.25, '#4a5266', '#2c3242', '#232837', 0.4);
    poli([P(x - 0.6, y + 0.361, 0.47), P(x - 0.2, y + 0.361, 0.63), P(x - 0.05, y + 0.361, 0.63), P(x - 0.45, y + 0.361, 0.47)], 'rgba(255,255,255,.25)');
    garisP(P(x - 0.05, y + 0.361, 0.4), P(x - 0.05, y + 0.361, 0.65), '#111', Math.max(2, TW * 0.035));
    kotak(x - 0.72, y - 0.37, 1.34, 0.74, 0.04, '#1d1d24', '#111', '#0b0b0f', 0.65);
    garisP(P(x - 1.2, y + 0.401, 0.36), P(x + 1.2, y + 0.401, 0.36), 'rgba(255,255,255,.4)', 1.5);
    var f = P(x + 1.3, y + 0.3, 0.3), bl = P(x - 1.3, y + 0.3, 0.3);
    bulat(f[0], f[1], TW * 0.05, TW * 0.035, '#fff6c8'); bulat(bl[0], bl[1], TW * 0.05, TW * 0.035, '#e0533d');
    var ho = P(x + 1.2, y, 0.42); kilau(ho[0], ho[1] - 4, TW * 0.12, 1); var at = P(x - 0.1, y + 0.2, 0.7); kilau(at[0], at[1], TW * 0.1, 3.5);
    if (V.nyala) { nyalakan(f, TW * 1.4, 'rgba(255,240,200,.65)'); nyalakan(bl, TW * 0.5, 'rgba(255,60,40,.45)'); }
  }
  function kendaraan(v) {
    if (v.jenis === 'motor') motor(v);
    else if (v.jenis === 'mobil') mobil(v, 1.7, 0.24);
    else angkot(v);
  }
  var WARNA_KENDARAAN = ['#e0533d', '#3d7fe0', '#f2efe9', '#2b2b2b', '#6aa84f', '#f1c232', '#9a958c', '#c27ba0'];
  function lalulintas(daftar) {
    var n = V.malam ? 2 : 3;
    [[6.65, 1], [7.85, -1]].forEach(function (lj, li) {
      for (var k = 0; k < n; k++) {
        var id = li * 10 + k, sp = 2.0 + acak(id * 17 + 1) * 1.6, L = 48, s = g.vt * sp + acak(id * 17 + 2) * L, pos = s % L, cyc = Math.floor(s / L), n2 = id * 1000 + cyc;
        var r = acak(n2 * 7 + 3), v = { x: lj[1] > 0 ? -20 + pos : 28 - pos, y: lj[0], arah: lj[1], warna: pilih(WARNA_KENDARAAN, n2 * 5 + 1),
          jenis: r < 0.55 ? 'motor' : r < 0.82 ? 'mobil' : 'angkot', rupa: rupaDari(n2 + 7), helm: pilih(WARNA_KENDARAAN, n2 * 3 + 2), bonceng: acak(n2 * 9) < 0.35, rupa2: rupaDari(n2 + 9), helm2: pilih(WARNA_KENDARAAN, n2 * 3 + 5) };
        if (v.jenis === 'angkot') v.warna = pilih(['#3f9b6b', '#3d7fe0', '#e69138'], n2);
        if (li === 0 && g.bos) { var jx = Math.abs(v.x - g.bos.mx); if (jx < 4.2) v.y += 1.0 * Math.min(1, 1.6 * (1 - jx / 4.2)); } // menyalip mobil bos
        daftar.push({ k: v.x + v.y, f: kendaraan.bind(null, v) });
      }
    });
  }
  function pejalanKaki(daftar) {
    var kj = g.kejadian && g.layar === 'main' ? g.kejadian.id : 'biasa';
    var n = V.malam ? 1 : kj === 'gajian' ? 6 : kj === 'bazar' ? 8 : kj === 'hujan' ? 2 : 3;
    for (var k = 0; k < n; k++) {
      var sp = 0.45 + acak(k * 11 + 1) * 0.35, arah = k % 2 ? 1 : -1, L = 42, s = g.vt * sp + acak(k * 11 + 2) * L, pos = s % L, cyc = Math.floor(s / L);
      var o = { rupa: rupaDari(k * 1000 + cyc + 500), jalan: s * 9 + 0.01, payung: V.hujan ? pilih(WARNA_KAIN, k + cyc) : null };
      var x = arah > 0 ? -20 + pos : 28 - pos, y = 5.15 + (k % 2) * 0.4;
      daftar.push({ k: x + y, f: orang.bind(null, x, y, o) });
    }
  }

  // ---------- kamera ----------
  function aturKamera(demo) {
    var atas = 64, bawah = H;
    if (!demo) { var pr = $('panel-racik'); if (!pr.hidden) g.bawahPanel = pr.getBoundingClientRect().top + 14; if (g.layar !== 'malam' && g.layar !== 'kalah' && g.bawahPanel) bawah = g.bawahPanel; }
    if (demo) { atas = H * 0.08; bawah = H * 0.55; }
    var aw = W - 16, ah = Math.max(120, bawah - atas);
    TW = Math.min(aw / ((GX + GY) / 2 - (W < 600 ? 0.7 : 0)), ah / ((GX + GY) / 4 + 1.3), 130); TH = TW / 2;
    OX = W / 2 - (GX - GY) * TW / 4;
    OY = atas + TW * 1.1 + (ah - ((GX + GY) / 4 + 1.3) * TW) / 2;
    if (!demo) { // zoom & geser di sekitar titik fokus warung
      fokusLayar = P(3.5, 2.5, 0.4); TW *= g.zoom; TH = TW / 2;
      OX = fokusLayar[0] - TW / 2 + g.panX; OY = fokusLayar[1] - 3 * TW / 2 + 0.4 * TW + g.panY;
    }
  }

  // ---------- adegan lengkap ----------
  function gambar(dt, mentah) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (F.d3) { // dunia 3D di kanvas bawah, kanvas ini hanya gelembung pesanan dan teks
      ctx.clearRect(0, 0, W, H); V.hujan = false; V.mati = lampuMatiAman(); F.gambar3D(dt || 0, mentah); TW = F.d3.petak(); TH = TW / 2;
      if (g.p && g.layar === 'main') { tandaKotor(); gelembung(); ikonBos(); gambarTeks(); }
      return;
    }
    var malam = g.layar === 'malam' || g.layar === 'kalah';
    var f = g.layar === 'main' ? g.waktu / C.hariDetik : malam ? 1 : 0.3;
    lampu = []; jendela = [];
    V.f = f; V.malam = malam; V.hujan = !!(g.p && g.kejadian && g.kejadian.id === 'hujan' && g.layar === 'main');
    V.mati = !!(g.p && g.layar === 'main' && lampuMati()); V.nyala = f > 0.68 || malam; V.neon = !!(g.p && punya('neon'));
    langit(f);
    gambarAdegan(!g.p);
    var gelapA = (f > 0.72 ? (f - 0.72) * 1.9 : 0) + (V.mati ? 0.3 : 0) + (V.hujan ? 0.1 : 0);
    if (malam) gelapA = 0.55;
    if (gelapA > 0) { ctx.fillStyle = 'rgba(20,22,45,' + Math.min(0.65, gelapA) + ')'; ctx.fillRect(0, 0, W, H); }
    if (lampu.length || jendela.length) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var kuat = V.mati ? 0.6 : Math.min(1, gelapA * 2.2);
      jendela.forEach(function (pl) { poli(pl, 'rgba(255,190,100,' + (0.5 * kuat) + ')'); });
      lampu.forEach(function (l) { var gr = ctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2]); gr.addColorStop(0, l[3]); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(l[0] - l[2], l[1] - l[2], l[2] * 2, l[2] * 2); });
      ctx.restore();
    }
    if (V.hujan) hujan();
    if (g.p && g.layar === 'main') { gelembung(); ikonBos(); }
    gambarTeks();
  }
  function lampuMatiAman() { return !!(g.p && g.layar === 'main' && lampuMati()); }
  function tandaKotor() { // lingkaran berdenyut: meja kotor bisa diketuk
    if (!diKafe() || g.p.staf.pelayan) return;
    (g.mejaLayar || []).forEach(function (m, i) { if (!g.meja[i] || !g.meja[i].kotor) return; var dn = 0.5 + 0.5 * Math.sin(g.vt * 6), r = Math.max(16, TW * 0.36) + dn * 3; ctx.strokeStyle = 'rgba(255,248,236,' + (0.5 + 0.5 * dn) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m[0], m[1], r, 0, Math.PI * 2); ctx.stroke(); });
  }
  function gambarTeks() {
    g.teks.forEach(function (tx) {
      var q = P(tx.x, tx.y, 1.6 + (1.3 - tx.umur) * 0.6);
      ctx.globalAlpha = Math.min(1, tx.umur * 1.5); ctx.fillStyle = tx.warna; ctx.font = 'bold ' + (tx.besar || 16) + 'px system-ui'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 3; ctx.strokeText(tx.t, q[0], q[1]); ctx.fillText(tx.t, q[0], q[1]); ctx.globalAlpha = 1;
    });
  }

  function gambarAdegan(demo) {
    aturKamera(demo);
    var t = demo ? 1 : g.p.tahap, pk = function (id) { return !demo && punya(id); };
    var kj = !demo && g.kejadian && g.layar === 'main' ? g.kejadian.id : 'biasa';
    tanah(); gedung(); tiangListrik();
    warung(t, demo, pk);
    var daftar = [];
    var meja = mejaList(t, demo, pk);
    meja.forEach(function (m) {
      daftar.push({ k: m[0] + m[1] - 0.05, f: function () { balok(m[0] - 0.42, m[1] + 0.18, 0.24, 0.24, 0.22, '#6b4226'); } });
      daftar.push({ k: m[0] + m[1] + 0.65, f: function () {
        balok(m[0] + 0.3, m[1] + 0.25, 0.1, 0.1, 0.38, '#5c3a21');
        balok(m[0], m[1], 0.7, 0.6, 0.05, t >= 3 ? '#f3e3c3' : '#8a5426', 0.38);
        var mi = meja.indexOf(m);
        if (t === 3 && !demo) {
          g.mejaLayar = g.mejaLayar || []; g.mejaLayar[mi] = P(m[0] + 0.35, m[1] + 0.3, 0.43);
          if (g.meja[mi] && g.meja[mi].kotor) { // gelas kosong & remah, plus tanda ketuk
            var c0 = P(m[0] + 0.2, m[1] + 0.2, 0.43), c1 = P(m[0] + 0.5, m[1] + 0.35, 0.43);
            ctx.fillStyle = 'rgba(240,248,255,.9)'; ctx.fillRect(c0[0] - 3, c0[1] - 8, 6, 8); ctx.fillRect(c1[0] - 3, c1[1] - 8, 6, 8);
            for (var rm = 0; rm < 5; rm++) { var rp = P(m[0] + 0.15 + acak(rm + mi * 9) * 0.45, m[1] + 0.1 + acak(rm + 40) * 0.4, 0.43); bulat(rp[0], rp[1], 1.6, 1.2, '#8a5a2b'); }
            if (g.layar === 'main' && !g.p.staf.pelayan) { var tk = g.mejaLayar[mi], dn = 0.5 + 0.5 * Math.sin(g.vt * 6); ctx.strokeStyle = 'rgba(255,248,236,' + (0.4 + 0.5 * dn) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tk[0], tk[1] - 4, TW * 0.32 + dn * 3, 0, Math.PI * 2); ctx.stroke(); }
          }
        }
        if (pk('payung') && t < 3) {
          var c = P(m[0] + 0.35, m[1] + 0.3, 1.45); garisP(P(m[0] + 0.35, m[1] + 0.3, 0.43), c, '#5c3a21', 2);
          ctx.fillStyle = ['#e0533d', '#3d7fe0', '#6aa84f'][meja.indexOf(m) % 3]; ctx.beginPath(); ctx.ellipse(c[0], c[1], TW * 0.85, TW * 0.4, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(c[0], c[1], TW * 0.3, TW * 0.4, 0, Math.PI, 0); ctx.fill();
        }
      } });
      daftar.push({ k: m[0] + m[1] + 1.25, f: function () { balok(m[0] + 0.88, m[1] + 0.18, 0.24, 0.24, 0.22, '#6b4226'); } });
    });
    if (demo) {
      daftar.push({ k: 5.0, f: orang.bind(null, 1.0, 4.3, { rupa: rupaDari(41), duduk: true, z: 0.12, bawa: true, wajah: 'senang' }) });
      daftar.push({ k: 5.4, f: orang.bind(null, 2.3, 4.3, { rupa: rupaDari(42), duduk: true, z: 0.12, wajah: 'senang' }) });
    }
    if (t === 0 && pk('payung')) daftar.push({ k: 4.4, f: function () {
      var c = P(1.7, 2.7, 1.6); garisP(P(1.7, 2.7, 0), c, '#5c3a21', 3);
      for (var sg = 0; sg < 6; sg++) { ctx.fillStyle = sg % 2 ? '#fff8ec' : '#e0533d'; ctx.beginPath(); ctx.moveTo(c[0], c[1] - TW * 0.5); ctx.ellipse(c[0], c[1], TW * 1.3, TW * 0.5, 0, Math.PI + sg * Math.PI / 6, Math.PI + (sg + 1) * Math.PI / 6); ctx.closePath(); ctx.fill(); }
    } });
    if (t === 3 && (demo || g.p.kafe.dekor >= 1)) { daftar.push({ k: 7.3, f: function () { pot(6.55, 0.95); } }); daftar.push({ k: 5.1, f: function () { pot(0.35, 4.6); } }); }
    if (t === 3 && !demo && g.p.kafe.dekor >= 3) daftar.push({ k: 11.2, f: function () { pot(6.7, 4.6); } });
    if (t === 3 && !demo && g.p.staf.pelayan && g.pelayan) { var pl = g.pelayan; daftar.push({ k: pl.vx + pl.vy, f: function () { orang(pl.vx, pl.vy, { rupa: rupaDari(g.p.staf.pelayan.rupa), baju: '#f3e3c3', celemek: '#2b2b2b', jalan: pl.jalan, angkat: g.pelayanTugas >= 0 && g.pelayanTunggu > 0 }); } }); }
    daftar.push({ k: -0.3, f: pohon.bind(null, -1.6, 1.3) });
    daftar.push({ k: 9.1, f: pohon.bind(null, 9.0, 0.1) });
    daftar.push({ k: 3.9, f: tiangLampu.bind(null, -1.1, 5.0) });
    daftar.push({ k: 4.5, f: function () { balok(-0.7, 4.5, 0.3, 0.3, 0.4, '#4e8a3e'); } });
    if (!V.hujan) daftar.push({ k: 9.6, f: kucing.bind(null, 7.4, 2.2) });
    if (kj === 'bazar') { daftar.push({ k: -2.2, f: tenda.bind(null, -3.6, 0.6, '#e0533d') }); daftar.push({ k: 9.6, f: tenda.bind(null, 8.4, 0.5, '#3d7fe0') }); }
    if (!demo && g.rombonganSudah && g.layar === 'main') [2.5, 3.1, 3.7].forEach(function (yy, i) { daftar.push({ k: 7.7 + yy, f: sepeda.bind(null, 7.7, yy, WARNA_KENDARAAN[i]) }); });
    // antrean
    if (!demo) {
      var kap = kapasitas();
      for (var s = 0; s < kap; s++) { var q = P(1.2 + s, 2.55, 0); ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q[0], q[1], TW * 0.24, TW * 0.11, 0, 0, Math.PI * 2); ctx.stroke(); }
      g.antre.forEach(function (p) {
        daftar.push({ k: p.vx + p.vy, f: function () {
          var fr = p.sabar / p.sabarMaks, pas = g.gelas.length && cocok(MENU[p.menu].resep, g.gelas);
          p.kepala = orang(p.vx, p.vy, { baju: p.warna, rupa: p.rupa, jalan: p.jalan, wajah: fr < 0.3 ? 'kesal' : pas ? 'senang' : 'biasa', payung: V.hujan && p.vy > 3.2 ? p.rupa.kain : null });
        } });
      });
      g.keluar.forEach(function (o) {
        daftar.push({ k: o.vx + o.vy + 0.01, f: function () {
          orang(o.vx, o.vy, { baju: o.warna, rupa: o.rupa, jalan: o.jalan, duduk: o.duduk > 0 && !o.rute.length, z: o.duduk > 0 && !o.rute.length ? 0.12 : 0,
            wajah: o.marah ? 'kesal' : o.puas ? 'senang' : 'biasa', bawa: o.puas, skala: 1 });
          if (o.marah) { var h = P(o.vx, o.vy, 1.05); ctx.strokeStyle = '#e0533d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(h[0] + 8, h[1] - 6); ctx.lineTo(h[0] + 14, h[1] - 12); ctx.moveTo(h[0] + 14, h[1] - 6); ctx.lineTo(h[0] + 8, h[1] - 12); ctx.stroke(); }
        } });
      });
    }
    if (!demo && g.bos) {
      var bs = g.bos;
      daftar.push({ k: bs.mx + 6.45, f: mobilMewah.bind(null, bs.mx, 6.45) });
      if (bs.fase !== 'datang' && bs.fase !== 'pergi') daftar.push({ k: bs.vx + bs.vy, f: function () { bs.kepala = orang(bs.vx, bs.vy, { rupa: RUPA_BOS, bos: true, skala: 1.12, jalan: bs.jalan, wajah: bs.diterima ? 'senang' : 'biasa' }); } });
      else bs.kepala = null;
    }
    pejalanKaki(daftar); lalulintas(daftar);
    daftar.sort(function (a, b) { return a.k - b.k; });
    for (var i = 0; i < daftar.length; i++) daftar[i].f();
    if (EV) hiasanEvent(EV.id);
    if (kj === 'bazar') { // umbul-umbul
      var a1 = P(-2, 5.3, 1.7), a2 = P(9, 5.3, 1.7);
      for (var bd = 0; bd < 22; bd++) {
        var tt = bd / 22, tt2 = (bd + 0.6) / 22, sag = function (u) { return Math.sin(u * Math.PI) * TW * 0.3; };
        var x1 = a1[0] + (a2[0] - a1[0]) * tt, y1 = a1[1] + (a2[1] - a1[1]) * tt + sag(tt), x2 = a1[0] + (a2[0] - a1[0]) * tt2, y2 = a1[1] + (a2[1] - a1[1]) * tt2 + sag(tt2);
        poli([[x1, y1], [x2, y2], [(x1 + x2) / 2, (y1 + y2) / 2 + TW * 0.2]], ['#e0533d', '#f1c232', '#3d7fe0', '#6aa84f'][bd % 4]);
      }
    }
  }
  function untai(a1, a2, n, sag, gambarSatu) { // benda bergantung di tali melengkung antara dua titik layar
    for (var i = 0; i <= n; i++) {
      var t = i / n, x = a1[0] + (a2[0] - a1[0]) * t, y = a1[1] + (a2[1] - a1[1]) * t + Math.sin(t * Math.PI) * sag;
      gambarSatu(x, y, i);
    }
  }
  function hiasanEvent(id) {
    var s = TW;
    if (id === 'merdeka') {
      untai(P(-2, 5.3, 1.7), P(9, 5.3, 1.7), 22, s * 0.3, function (x, y, i) { poli([[x - s * 0.1, y], [x + s * 0.1, y], [x, y + s * 0.2]], i % 2 ? '#fff8ec' : '#e0533d'); });
      var tb = P(-0.7, 4.6, 0), tp = P(-0.7, 4.6, 2.2); garisP(tb, tp, '#d8d8d8', Math.max(2, s * 0.04));
      var kib = Math.sin(g.vt * 3) * s * 0.03;
      poli([[tp[0], tp[1]], [tp[0] + s * 0.55, tp[1] + kib], [tp[0] + s * 0.55, tp[1] + s * 0.18 + kib], [tp[0], tp[1] + s * 0.18]], '#e0533d');
      poli([[tp[0], tp[1] + s * 0.18], [tp[0] + s * 0.55, tp[1] + s * 0.18 + kib], [tp[0] + s * 0.55, tp[1] + s * 0.36 + kib], [tp[0], tp[1] + s * 0.36]], '#fff8ec');
    } else if (id === 'ramadan') {
      untai(P(-1, 1.9, 1.5), P(8, 1.9, 1.5), 14, s * 0.22, function (x, y, i) {
        garis(x, y, x, y + s * 0.12, '#5c3a21', 1);
        var yy = y + s * 0.24, r = s * 0.12, w = i % 2 ? '#6aa84f' : '#f1c232';
        poli([[x, yy - r], [x + r * 0.8, yy], [x, yy + r], [x - r * 0.8, yy]], w);
        garis(x - r * 0.4, yy - r * 0.5, x + r * 0.4, yy + r * 0.5, 'rgba(0,0,0,.25)', 1); garis(x + r * 0.4, yy - r * 0.5, x - r * 0.4, yy + r * 0.5, 'rgba(0,0,0,.25)', 1);
        if (V.nyala && !V.mati && i % 3 === 0) nyalakan([x, yy], s * 0.6, 'rgba(255,220,120,.35)');
      });
    } else if (id === 'akhirtahun') {
      var warna = ['#e0533d', '#6aa84f', '#3d7fe0', '#f1c232', '#c27ba0'];
      untai(P(-1, 1.9, 1.45), P(8, 1.9, 1.45), 26, s * 0.18, function (x, y, i) {
        var nyala = (Math.floor(g.vt * 3) + i) % 3 !== 0;
        bulat(x, y + 3, 3, 3.5, nyala ? warna[i % 5] : '#555');
        if (nyala && V.nyala && !V.mati) nyalakan([x, y + 3], s * 0.35, 'rgba(255,220,160,.3)');
      });
      if (V.f > 0.8 || V.malam) for (var k = 0; k < 3; k++) { // kembang api di langit
        var siklus = 2.6, u = ((g.vt + k * 0.9) % siklus) / siklus, n = Math.floor((g.vt + k * 0.9) / siklus);
        var cx = W * (0.15 + acak(n * 7 + k) * 0.7), cy = H * (0.08 + acak(n * 11 + k) * 0.2), rad = 10 + u * 55, wk = warna[(n + k) % 5];
        if (u < 0.15) { garis(cx, H * 0.45 - (H * 0.45 - cy) * (u / 0.15), cx, H * 0.45 - (H * 0.45 - cy) * (u / 0.15) + 10, wk, 2); continue; }
        ctx.globalAlpha = 1 - u;
        for (var a = 0; a < 12; a++) { var an = a * Math.PI / 6; bulat(cx + Math.cos(an) * rad, cy + Math.sin(an) * rad, 2.5, 2.5, wk); }
        ctx.globalAlpha = 1;
      }
    }
  }
  function pot(x, y) {
    balok(x - 0.15, y - 0.15, 0.3, 0.3, 0.25, '#c27b3e');
    var c = P(x, y, 0.45); bulat(c[0], c[1], TW * 0.22, TW * 0.2, '#4e8a3e'); bulat(c[0] - TW * 0.1, c[1] - TW * 0.12, TW * 0.13, TW * 0.12, '#7bb866');
  }

  // ---------- gelembung pesanan di atas kepala ----------
  function bungkus(teks, maks) {
    var kata = teks.split(' '), baris = [], kini = '';
    kata.forEach(function (k) { var coba = kini ? kini + ' ' + k : k; if (kini && ctx.measureText(coba).width > maks) { baris.push(kini); kini = k; } else kini = coba; });
    if (kini) baris.push(kini);
    return baris;
  }
  function gelembung() {
    var fs = W < 500 ? 14 : 15, lh = fs + 3, maks = W < 500 ? 84 : 120, kotakDaftar = [];
    ctx.font = 'bold ' + fs + 'px system-ui';
    g.antre.forEach(function (p) {
      if (!p.kepala) return;
      var m = MENU[p.menu], hafal = petunjuk === 'hafal' && (g.p.hafal[m.id] || 0) >= C.hafalSetelah, baris = bungkus(m.nama, maks);
      var lebar = 0; baris.forEach(function (b) { lebar = Math.max(lebar, ctx.measureText(b).width); });
      var titik = hafal ? 0 : m.resep.length; lebar = Math.max(lebar, titik * 23 - 3);
      var label = labelTamu(p); if (label) lebar = Math.max(lebar, ctx.measureText(label).width);
      var w = Math.ceil(lebar) + 16, h = (baris.length + (label ? 1 : 0)) * lh + (titik ? 25 : 0) + 17;
      var x = batas(p.kepala[0] - w / 2, 4, W - 4 - w), y = p.kepala[1] - 12 - h;
      for (var it = 0; it < 14; it++) {
        var tabrak = null;
        for (var j = 0; j < kotakDaftar.length; j++) { var r = kotakDaftar[j]; if (x < r.x + r.w + 4 && x + w + 4 > r.x && y < r.y + r.h + 4 && y + h + 4 > r.y) { tabrak = r; break; } }
        if (!tabrak) break; y = tabrak.y - h - 5;
      }
      kotakDaftar.push({ x: x, y: y, w: w, h: h, p: p, m: m, baris: baris, titik: titik, label: label });
    });
    g.rectGelembung = kotakDaftar.map(function (r) { return { x: r.x, y: r.y, w: r.w, h: r.h, id: r.p.id }; });
    var tgt = diKafe() ? tamuTarget() : null;
    kotakDaftar.forEach(function (r) { // ekor ke kepala
      var cx = batas(r.p.kepala[0], r.x + 10, r.x + r.w - 10);
      garis(cx, r.y + r.h - 2, r.p.kepala[0], r.p.kepala[1] - 2, 'rgba(255,248,236,.9)', 3);
      bulat(r.p.kepala[0], r.p.kepala[1] - 2, 3, 3, '#fff8ec');
    });
    kotakDaftar.forEach(function (r) {
      var p = r.p, fr = p.sabar / p.sabarMaks, genting = fr < 0.3, pas = g.gelas.length && cocok(r.m.resep, g.gelas);
      var gx = genting ? Math.sin(g.vt * 40) * 1.5 : 0;
      ctx.fillStyle = r.label ? '#fff3cf' : '#fff8ec'; kotakBulat(r.x + gx, r.y, r.w, r.h, 9); ctx.fill();
      var dipilih = tgt && tgt.id === p.id;
      ctx.strokeStyle = dipilih ? '#3d7fe0' : pas ? '#6aa84f' : genting ? '#e0533d' : '#6b4226'; ctx.lineWidth = dipilih ? 5 : pas || genting ? 3 : 2; ctx.stroke();
      if (dipilih) { var ax = r.x + gx + r.w / 2; poli([[ax - 9, r.y - 13], [ax + 9, r.y - 13], [ax, r.y - 3]], '#3d7fe0'); if (pas) { ctx.strokeStyle = '#6aa84f'; ctx.lineWidth = 2; kotakBulat(r.x + gx + 4, r.y + 4, r.w - 8, r.h - 8, 6); ctx.stroke(); } }
      ctx.fillStyle = '#2a1a0e'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = 'bold ' + fs + 'px system-ui';
      var dy = 0;
      if (r.label) { ctx.fillStyle = '#a8650a'; ctx.fillText(r.label, r.x + gx + r.w / 2, r.y + 6); dy = lh; ctx.fillStyle = '#2a1a0e'; }
      r.baris.forEach(function (b, i) { ctx.fillText(b, r.x + gx + r.w / 2, r.y + 6 + dy + i * lh); });
      if (r.titik) {
        var ty = r.y + 6 + dy + r.baris.length * lh + 11, tx0 = r.x + gx + r.w / 2 - (r.titik * 23 - 3) / 2 + 10;
        ctx.font = 'bold 14px system-ui'; ctx.textBaseline = 'middle';
        r.m.resep.forEach(function (bid, i) {
          var b = BAHAN[bid], cx = tx0 + i * 23;
          bulat(cx, ty, 10, 10, b.warna); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, ty, 10, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = gelap(b.warna) ? '#fff8ec' : '#2a1a0e'; ctx.fillText(b.no, cx, ty + 1);
        });
      }
      ctx.textBaseline = 'alphabetic';
      var by = r.y + r.h - 9; ctx.fillStyle = '#ddd'; ctx.fillRect(r.x + gx + 8, by, r.w - 16, 5);
      ctx.fillStyle = genting ? '#e0533d' : '#6aa84f'; ctx.fillRect(r.x + gx + 8, by, (r.w - 16) * fr, 5);
    });
  }

  function ikonBos() { // tombol play di atas kepala bos besar
    var b = g.bos; if (!b) return;
    if (b.fase !== 'tunggu' || !b.kepala) { b.ikon = null; return; }
    var r = 21 + Math.sin(g.vt * 5) * 2, x = batas(b.kepala[0], r + 10, W - r - 64), y = Math.max(96, b.kepala[1] - 40);
    b.ikon = [x, y, r];
    var gr = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2); gr.addColorStop(0, 'rgba(255,215,110,.55)'); gr.addColorStop(1, 'rgba(255,215,110,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    bulat(x, y, r, r, '#f1c232'); ctx.strokeStyle = '#fff8ec'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (b.t / C.bosTunggu)); ctx.stroke();
    poli([[x - r * 0.3, y - r * 0.45], [x + r * 0.5, y], [x - r * 0.3, y + r * 0.45]], '#fff8ec');
    ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
    ctx.strokeText('BONUS', x, y - r - 10); ctx.fillStyle = '#ffd27a'; ctx.fillText('BONUS', x, y - r - 10);
    kilau(x + r * 0.9, y - r * 0.8, 8, 0); kilau(x - r, y + r * 0.6, 6, 2);
  }

  function hujan() {
    ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath();
    var tv = g.vt;
    for (var h = 0; h < 110; h++) {
      var x = ((h * 137.13 + tv * 50) % (W + 40)) - 20, y = ((h * 236.6 + tv * 700) % (H + 40)) - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14);
    }
    ctx.stroke();
  }

  var uangTampil = null;
  function perbaruiHud() {
    if (!g.p || g.layar === 'judul') return;
    var jam = 7 + 14 * Math.min(1, g.waktu / C.hariDetik), j = Math.floor(jam), mnt = Math.floor((jam - j) * 60);
    var hr = g.lap ? g.lap.hari : g.p.hari;
    $('hud-hari').textContent = (diKafe() || g.p.mode === 'bebas' ? 'Hari ' + hr : 'Hari ' + Math.min(hr, C.jumlahHari) + '/' + C.jumlahHari) + (g.p.ng ? ' NG+' + g.p.ng : '');
    $('hud-waktu').textContent = ('0' + j).slice(-2) + ':' + ('0' + mnt).slice(-2);
    if (uangTampil == null || manual || animasi === 'hemat' || Math.abs(g.p.uang - uangTampil) < 60) uangTampil = g.p.uang;
    else uangTampil += (g.p.uang - uangTampil) * 0.16;
    $('hud-uang').textContent = rupiah(uangTampil); $('hud-uang').classList.toggle('minus', g.p.uang < 0);
    perbaruiPandu();
    $('hud-tahap').textContent = tahap().nama + (pemilik() ? ' - ' + pemilik().nama : '');
    $('hud-rep').textContent = 'Reputasi ' + Math.round(g.p.rep);
    $('hud-kejadian').textContent = (g.kejadian ? g.kejadian.nama : '') + (EV ? ' - ' + EV.nama : '');
    $('hud-boost').hidden = !g.boost;
    var adaKombo = g.layar === 'main' && g.kombo >= 2; $('hud-kombo').hidden = !adaKombo;
    if (adaKombo) $('hud-kombo').textContent = 'Kombo ' + g.kombo + (komboKali() > 1 ? ' - tip x' + String(komboKali()).replace('.', ',') : '');
    if (!$('misi-panel').hidden) { if (g.vt > misiTampilSampai) $('misi-panel').hidden = true; else if (g.frame % 15 === 0) renderMisi(); }
    $('btn-misi').hidden = g.layar !== 'main' && g.layar !== 'jeda';
    if (g.boost) $('hud-boost').textContent = 'x' + String(g.boost.kali).replace('.', ',') + ' ' + Math.ceil(g.boost.sisa) + ' dtk';
  }

  function tampil() {
    var L = g.layar;
    $('judul').hidden = L !== 'judul';
    $('jeda').hidden = L !== 'jeda' && L !== 'setelan'; $('jeda-judul').textContent = L === 'setelan' ? 'Setelan' : 'Jeda'; $('btn-lanjut').textContent = L === 'setelan' ? 'Kembali' : 'Lanjut'; $('jeda-main').hidden = L !== 'jeda';
    ['film', 'gaya', 'papan', 'foto'].forEach(function (k) { $(k).hidden = L !== k; });
    $('malam').hidden = L !== 'malam';
    $('kalah').hidden = L !== 'kalah';
    $('hud').hidden = L === 'judul' || L === 'kalah' || L === 'babak2' || L === 'data' || L === 'pemilik' || L === 'capaian' || L === 'harian' || L === 'panduan' || L === 'film' || L === 'gaya' || L === 'papan' || L === 'foto' || (L === 'setelan');
    $('babak2').hidden = L !== 'babak2';
    $('data').hidden = L !== 'data';
    $('pemilik').hidden = L !== 'pemilik';
    $('capaian').hidden = L !== 'capaian';
    $('panduan').hidden = L !== 'panduan';
    $('harian').hidden = L !== 'harian';
    $('latte').hidden = L !== 'latte';
    if (L !== 'main') $('misi-panel').hidden = true;
    if (L !== 'main') $('kartu-hari').hidden = true;
    $('panel-racik').hidden = L !== 'main';
    $('zoom').hidden = L !== 'main';
    $('tawaran').hidden = L !== 'tawaran';
    $('btn-lanjut-simpan').hidden = !(L === 'judul' && simpanan);
    if (L === 'judul') { simpanan = muatSimpan(); $('btn-lanjut-simpan').hidden = !simpanan; if (simpanan) $('btn-lanjut-simpan').textContent = 'Lanjut (Hari ' + simpanan.p.hari + ')'; }
    if (L !== 'main') $('toast').hidden = L !== 'malam' || toastSisa <= 0;
  }

  // ---------- loop ----------
  var manual = false, akhir = 0;
  function loop(t) {
    var mentah = (t - akhir) / 1000 || 0, dt = Math.min(0.05, mentah); // dt dibatasi: tab kembali aktif tidak melompat
    akhir = t;
    if (!manual) update(dt);
    if (!manual || !F.d3) { gambar(dt, mentah); perbaruiHud(); }
    requestAnimationFrame(loop);
  }

  // ---------- test hook untuk /uji-main (JANGAN dihapus) ----------
  // seed/step/tekan mengaktifkan mode manual: waktu hanya maju lewat step(), hasil uji bisa diulang persis.
  // tekan('1+3', 0.1) = tekan tombol 1 lalu 3. Helper uji: baru, racik, sajikan, buang, beli, besok, setUang, sampaiMalam.
  var LANGKAH = 1 / 60;
  function sampaiMalamKafe() { manual = true; var n = 0; while (g.layar === 'main' && n++ < 60 * 700) update(LANGKAH); }
  window.STUDIO = {
    state: function () {
      var p = g.p;
      return {
        layar: g.layar, waktu: +(g.waktu || 0).toFixed(2), frame: g.frame,
        hari: p ? p.hari : 0, uang: p ? p.uang : 0, reputasi: p ? +p.rep.toFixed(1) : 0, tahap: p ? tahap().id : null,
        nunggak: p ? p.nunggak : 0, kejadian: g.kejadian ? g.kejadian.id : null, kapasitas: p ? kapasitas() : 0,
        antre: g.antre.map(function (x) { return { menu: x.menu, sabar: +x.sabar.toFixed(1) }; }),
        gelas: g.gelas.slice(), lap: g.lap, punya: p ? Object.keys(p.punya) : [], menu: p ? Object.keys(p.menu) : [],
        bahanAktif: p ? C.bahan.filter(function (b) { return bahanAda(b.id); }).map(function (b) { return b.id; }) : [],
        tamat: g.tamatJenis || null, pemilik: p ? p.pemilik || null : null, mute: mute, suara: !!S.ok, layarUkuran: [W, H], bonus: g.lap ? g.lap.bonus : 0
      };
    },
    seed: function (n) { manual = true; RNG.seed(n); return this.state(); },
    step: function (detik) { manual = true; var n = Math.round((detik || LANGKAH) / LANGKAH); for (var i = 0; i < n; i++) update(LANGKAH); gambar(Math.min(1, n * LANGKAH)); perbaruiHud(); return this.state(); },
    tekan: function (key, detik) {
      manual = true;
      (key === '+' ? ['+'] : key.split('+')).forEach(aksiTombol);
      return this.step(detik || LANGKAH);
    },
    baru: function (idPemilik) { manual = true; mulaiBaru(idPemilik); return this.state(); },
    racik: function (menuId) { g.gelas = MENU[menuId].resep.slice(); renderGelas(); return this.state(); },
    sajikan: function () { sajikan(); return this.state(); },
    buang: function () { buang(); return this.state(); },
    beli: function (jenis, id) { return beli(jenis, id); },
    besok: function () { if (g.layar === 'malam') mulaiHari(); return this.state(); },
    setUang: function (n) { g.p.uang = n; return this.state(); },
    setRep: function (n) { g.p.rep = n; return this.state(); },
    sampaiMalam: function () { manual = true; sampaiMalamKafe(); return this.state(); },
    otomatis: function () { manual = false; },
    fitur: function () { return F; },
    frame: function (dt, n) { manual = true; for (var i = 0; i < (n || 1); i++) gambar(dt || LANGKAH); perbaruiHud(); return g.layar; },
    bosMuncul: function () { if (g.layar === 'main') bosDatang(); return g.bos && g.bos.fase; },
    latte: function () { return g.latte ? { putaran: g.latte.putaran, pos: +g.latte.pos.toFixed(3), hasil: g.latte.hasil.slice(), selesai: g.latte.selesai } : null; },
    tuang: function () { tuang(); return this.latte(); },
    event: function (id) { EV = id ? C.event.filter(function (e) { return e.id === id; })[0] || null : null; tampilEvent(); return EV && EV.id; },
    bos: function () { return g.bos ? { fase: g.bos.fase, tawaran: g.bos.tawaran, ikon: g.bos.ikon } : null; },
    ketukBos: function () { bukaTawaran(); return g.layar; },
    jawab: function (terima) { tutupTawaran(terima); return g.layar; },
    boost: function () { return g.boost; },
    zoom: function (z) { if (z) aturZoom(z); return g.zoom; },
    musik: function () { return { lagu: laguId, jalan: !!M.timer, langkah: M.langkah, berkas: B.id, status: B.status, durasi: B.src ? B.src.buffer.duration : 0, S: S, B: B }; },
    keKafe: function () { g.p.uang += C.tahap[3].biaya; if (g.layar !== 'malam') { sampaiMalamKafe(); } g.p.tahap = 2; tabAktif = 'tahap'; beli('tahap', 'kafe'); return g.layar; },
    kafe: function () { return { kafe: g.p.kafe, staf: g.p.staf, stok: g.p.stok, iklan: g.p.iklan, meja: g.meja, target: g.target, kapasitas: kapasitas(), legenda: !!g.p.legenda }; },
    beliStok: function (id, n) { return beliStok(id, n); },
    rekrut: function (peran, k) { return rekrut(peran, k || 0); },
    kandidat: function (peran) { return [0, 1, 2].map(function (k) { return kandidat(peran, k); }); },
    upgradeKafe: function (j) { return upgradeKafe(j); },
    iklan: function (id) { return pasangIklan(id); },
    masak: function (arr) { wajan = arr.slice(); return masak(); },
    pilihTamu: function (i) { if (g.antre[i]) g.target = g.antre[i].id; return g.target; },
    bersihkan: function (i) { return bersihkanMeja(i); },
    tabRacik: function (t) { gantiTabRacik(t); return g.racikTab; },
    lap: function () { return g.lap; },
    racikAsli: function (menuId) { g.gelas = []; MENU[menuId].resep.forEach(function (b) { if (!!BAHAN[b].makanan !== (g.racikTab === 'makan')) gantiTabRacik(BAHAN[b].makanan ? 'makan' : 'minum'); tambahBahan(b); }); return g.gelas.slice(); },
    saranStok: function (id) { return saranStok(id); }
  };

  addEventListener('resize', ukur);
  F = window.FITUR({ g: g, C: C, $: $, el: el, MENU: MENU, BAHAN: BAHAN, RUPA_BOS: RUPA_BOS, rupiah: rupiah, acak: acak, toast: toast, nada: nada, bunyi: bunyi, konfeti: konfeti, suaraInit: suaraInit, tampil: tampil,
    pemilik: pemilik, rupaDari: rupaDari, kapasitas: kapasitas, lampuMati: lampuMati, cocok: cocok, hemat: function () { return animasi === 'hemat'; }, event: function () { return EV; },
    target: function () { var t = diKafe() ? tamuTarget() : null; return t ? t.id : null; }, mejaList: function (t) { return mejaList(t, false, punya); },
    pemilikContoh: function () { return (simpanan && simpanan.p && PEMILIK[simpanan.p.pemilik]) || C.pemilik[0]; }, rupaContoh: function () { return ((simpanan && simpanan.p && PEMILIK[simpanan.p.pemilik]) || C.pemilik[0]).rupa; } });
  F.mulai3D(tampilan === '3d'); labelTampilan();
  ukur(); tampil(); requestAnimationFrame(loop);
  tampilEvent();

})();
