// Warung Kopi Naik Kelas — Amajing Labs. Kerangka Amajing Game Studio:
// loop dt, layar, input, simpan, suara prosedural, dan window.STUDIO (test hook, JANGAN dihapus).
(function () {
  'use strict';
  var C = window.CONFIG;
  var cv = document.getElementById('layar');
  var ctx = cv.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var KUNCI_SIMPAN = 'amj-warung-kopi-naik-kelas-v1';
  var BAHAN = {}; C.bahan.forEach(function (b, i) { b.no = i + 1; BAHAN[b.id] = b; });
  var MENU = {}; C.menu.forEach(function (m) { MENU[m.id] = m; });
  var TAHAP_IDX = {}; C.tahap.forEach(function (t, i) { TAHAP_IDX[t.id] = i; });

  function rupiah(n) { var s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-Rp ' : 'Rp ') + s; }
  function batas(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // ---------- ukuran layar ----------
  var W = 0, H = 0, DPR = 1;
  function ukur() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }

  // ---------- simpan ----------
  function muatSimpan() { try { return JSON.parse(localStorage.getItem(KUNCI_SIMPAN)); } catch (e) { return null; } }
  function simpan() { try { localStorage.setItem(KUNCI_SIMPAN, JSON.stringify({ p: g.p, mute: mute })); } catch (e) { /* incognito/penuh */ } }
  function hapusSimpan() { try { localStorage.removeItem(KUNCI_SIMPAN); } catch (e) { /* abaikan */ } }
  var simpanan = muatSimpan();
  var mute = !!(simpanan && simpanan.mute);

  // ---------- suara prosedural ----------
  var S = { ok: false };
  function suaraInit() {
    if (S.ok || S.gagal) return;
    try {
      var a = new (window.AudioContext || window.webkitAudioContext)();
      var m = a.createGain(); m.connect(a.destination);
      S = { ok: true, a: a, m: m };
      suaraMute(mute);
    } catch (e) { S = { gagal: true }; }
  }
  function suaraMute(v) {
    mute = v; $('btn-suara').classList.toggle('mati', v);
    if (S.ok) S.m.gain.value = v ? 0 : 0.5;
    if (g.p) simpan();
  }
  function nada(f1, f2, dur, tipe, vol, tunda) {
    if (!S.ok || mute) return;
    var a = S.a, t = a.currentTime + (tunda || 0), o = a.createOscillator(), gn = a.createGain();
    o.type = tipe || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + dur);
    gn.gain.setValueAtTime(vol || 0.2, t); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn); gn.connect(S.m); o.start(t); o.stop(t + dur + 0.02);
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
  var g = { layar: 'judul', waktu: 0, frame: 0, antre: [], gelas: [], teks: [] };
  var idPel = 0;
  function progresBaru() {
    return { hari: 1, uang: C.uangAwal, rep: C.reputasiAwal, tahap: 0, punya: {}, menu: { kopihitam: true, tehmanis: true },
      hafal: {}, nunggak: 0, total: { dilayani: 0, pergi: 0, pendapatan: 0 }, lapTerakhir: null };
  }
  function tahap() { return C.tahap[g.p.tahap]; }
  function punya(id) { return !!g.p.punya[id]; }
  function syaratOk(s) {
    if (!s) return true;
    if (s.indexOf('menu:') === 0) return !!g.p.menu[s.slice(5)];
    return punya(s);
  }
  function lampuMati() { return g.kejadian && g.kejadian.id === 'matilampu' && !punya('genset'); }
  function bahanAda(id) {
    var b = BAHAN[id];
    if (!syaratOk(b.butuh)) return false;
    if (id === 'es' && lampuMati()) return false;
    return true;
  }
  function menuBisa(m) { return g.p.menu[m.id] && m.resep.every(bahanAda); }
  function kapasitas() { return tahap().antre + (punya('meja1') ? 1 : 0) + (punya('meja2') ? 1 : 0); }
  function hargaJual(m) { return Math.round(m.harga * tahap().hargaKali / 500) * 500; }

  function mulaiBaru() { g.p = progresBaru(); hapusSimpan(); mulaiHari(); }
  function lanjutSimpanan() {
    g.p = simpanan.p;
    if (g.p.lapTerakhir) { g.lap = g.p.lapTerakhir; bukaMalam(); } else mulaiHari();
  }

  function pilihKejadian() {
    if (g.p.hari <= 2) return C.kejadian[0];
    var total = 0; C.kejadian.forEach(function (k) { total += k.bobot; });
    var r = RNG.range(0, total);
    for (var i = 0; i < C.kejadian.length; i++) { r -= C.kejadian[i].bobot; if (r <= 0) return C.kejadian[i]; }
    return C.kejadian[0];
  }

  function mulaiHari() {
    suaraInit(); if (S.ok && S.a.state === 'suspended') S.a.resume();
    g.layar = 'main'; g.waktu = 0; g.antre = []; g.gelas = []; g.teks = [];
    g.kejadian = pilihKejadian(); g.rombonganSudah = false;
    g.hitungDatang = 1.5; g.baristaHitung = 0;
    g.lap = { hari: g.p.hari, kejadian: g.kejadian.id, penjualan: 0, tip: 0, modal: 0, buang: 0, sewa: 0, gaji: 0, dilayani: 0, pergi: 0, batal: 0, salah: 0, barista: 0 };
    buatTombolBahan(); renderPesanan(); renderGelas();
    toast('Hari ' + g.p.hari + ' - ' + g.kejadian.nama + '. ' + g.kejadian.ket, 3.2);
    tampil();
  }

  // ---------- pelanggan ----------
  var WARNA_BAJU = ['#e0533d', '#3d7fe0', '#6aa84f', '#c27ba0', '#f1c232', '#45818e', '#e69138', '#8e7cc3'];
  function jedaDatang() {
    var k = g.kejadian, kali = k.datangKali;
    if (k.id === 'hujan' && punya('payung')) kali = 1;
    var rep = 1 + C.repPengaruhDatang * (0.5 - g.p.rep / 100);
    return tahap().datangTiap * kali * rep * (punya('neon') ? C.neonKali : 1) * RNG.range(1 - C.datangAcak, 1 + C.datangAcak);
  }
  function tambahPelanggan(diam) {
    if (g.antre.length >= kapasitas()) {
      if (!diam) { // antrean penuh: pelanggan batal datang
        g.lap.batal++; g.p.rep = batas(g.p.rep - C.repBatal, 0, 100);
        if (g.frame - (g.batalTerakhir || -999) > 240) { toast('Antrean penuh, pelanggan batal mampir', 1.4); g.batalTerakhir = g.frame; }
      }
      return false;
    }
    var pilihan = C.menu.filter(menuBisa), bobot = pilihan.map(function (m) {
      return g.kejadian.id === 'hujan' && m.resep.indexOf('es') < 0 ? 2 : 1;
    });
    var total = bobot.reduce(function (a, b) { return a + b; }, 0), r = RNG.range(0, total), m = pilihan[0];
    for (var i = 0; i < pilihan.length; i++) { r -= bobot[i]; if (r <= 0) { m = pilihan[i]; break; } }
    var sabar = (C.sabarDasar + Math.max(0, m.resep.length - 2) * 3) * (punya('speaker') ? C.sabarSpeakerKali : 1) * g.kejadian.sabarKali;
    idPel++;
    var no = 1; while (g.antre.some(function (q) { return q.no === no; })) no++; // nomor terkecil yang belum dipakai
    g.antre.push({ id: idPel, no: no, menu: m.id, sabar: sabar, sabarMaks: sabar, warna: WARNA_BAJU[RNG.int(0, WARNA_BAJU.length - 1)], masuk: 0 });
    renderPesanan();
    return true;
  }

  // ---------- racik & sajikan ----------
  function tambahBahan(id) {
    if (g.layar !== 'main' || !BAHAN[id] || !bahanAda(id) || g.gelas.length >= 6) return;
    g.gelas.push(id); bunyi.bahan(); renderGelas();
  }
  function buang() {
    if (!g.gelas.length) return;
    var rugi = g.gelas.length * C.bahanTerbuang;
    g.p.uang -= rugi; g.lap.buang += rugi; g.gelas = []; renderGelas();
  }
  function cocok(resep, gelas) {
    if (resep.length !== gelas.length) return false;
    var a = resep.slice().sort().join(','), b = gelas.slice().sort().join(',');
    return a === b;
  }
  function sajikan() {
    if (g.layar !== 'main' || !g.gelas.length) return;
    var pilih = null;
    for (var i = 0; i < g.antre.length; i++) {
      var p = g.antre[i];
      if (cocok(MENU[p.menu].resep, g.gelas) && (!pilih || p.sabar < pilih.sabar)) pilih = p;
    }
    if (!pilih) {
      g.lap.salah++; g.p.rep = batas(g.p.rep - C.repSalah, 0, 100);
      buang(); bunyi.salah(); toast('Tidak ada yang pesan racikan itu', 1.4);
      return;
    }
    layani(pilih, false);
    g.gelas = []; renderGelas();
  }
  function layani(p, olehBarista) {
    var m = MENU[p.menu], harga = hargaJual(m), sisa = p.sabar / p.sabarMaks;
    var tip = olehBarista ? 0 : Math.round(harga * C.tipMaks * batas((sisa - 0.3) / 0.7, 0, 1) * (0.5 + g.p.rep / 200) / 100) * 100;
    var modal = Math.round(harga * C.modalPersen);
    g.p.uang += harga + tip - modal;
    g.lap.penjualan += harga; g.lap.tip += tip; g.lap.modal += modal; g.lap.dilayani++;
    if (olehBarista) g.lap.barista++; else g.p.hafal[m.id] = (g.p.hafal[m.id] || 0) + 1;
    g.p.rep = batas(g.p.rep + C.repDilayani + (!olehBarista && sisa > 0.6 ? C.repCepat : 0), 0, 100);
    var idx = g.antre.indexOf(p); g.antre.splice(idx, 1);
    teksMelayang('+' + rupiah(harga + tip) + (tip ? ' (tip)' : ''), idx, '#b9e6a0');
    bunyi.denting(); bunyi.kasir(); renderPesanan();
  }
  function pelangganPergi(p) {
    var idx = g.antre.indexOf(p); g.antre.splice(idx, 1);
    g.lap.pergi++; g.p.rep = batas(g.p.rep - C.repPergi, 0, 100);
    teksMelayang('Pergi! -reputasi', idx, '#ff9b8a'); bunyi.pergi(); renderPesanan();
  }

  // ---------- update (dt dalam detik) ----------
  function update(dt) {
    g.frame++;
    if (toastSisa > 0) { toastSisa -= dt; if (toastSisa <= 0) $('toast').hidden = true; }
    for (var t = g.teks.length - 1; t >= 0; t--) { g.teks[t].umur -= dt; if (g.teks[t].umur <= 0) g.teks.splice(t, 1); }
    if (g.layar !== 'main') return;
    g.waktu += dt;
    if (g.waktu >= C.hariDetik) { tutupHari(); return; }

    var akhirDatang = C.hariDetik - 8; // menjelang tutup tidak ada pelanggan baru
    g.hitungDatang -= dt;
    if (g.hitungDatang <= 0 && g.waktu < akhirDatang) { tambahPelanggan(); g.hitungDatang += jedaDatang(); }
    if (g.kejadian.id === 'rombongan' && !g.rombonganSudah && g.waktu > C.hariDetik * 0.45) {
      g.rombonganSudah = true; toast('Rombongan pesepeda datang!', 2);
      for (var r = 0; r < C.rombonganJumlah; r++) tambahPelanggan(true);
    }
    for (var i = g.antre.length - 1; i >= 0; i--) {
      var p = g.antre[i]; p.masuk = Math.min(1, p.masuk + dt * 2.5);
      p.sabar -= dt;
      if (p.sabar <= 0) pelangganPergi(p);
    }
    if (punya('barista')) {
      g.baristaHitung += dt;
      var tiap = punya('mahir') ? C.baristaMahirTiap : C.baristaTiap;
      if (g.baristaHitung >= tiap) {
        var maks = punya('mahir') ? C.baristaMahirMaksBahan : C.baristaMaksBahan;
        var bisa = g.antre.filter(function (q) { return MENU[q.menu].resep.length <= maks; })[0];
        if (bisa) { layani(bisa, true); g.baristaHitung = 0; } else g.baristaHitung = tiap;
      }
    }
  }

  function tutupHari() {
    g.antre = []; g.gelas = [];
    var L = g.lap;
    L.sewa = tahap().sewa; L.gaji = punya('barista') ? C.baristaGaji : 0;
    g.p.uang -= L.sewa + L.gaji;
    if (g.p.uang < 0) { g.p.nunggak++; L.nunggak = true; }
    L.untung = L.penjualan + L.tip - L.modal - L.buang - L.sewa - L.gaji;
    g.p.total.dilayani += L.dilayani; g.p.total.pergi += L.pergi; g.p.total.pendapatan += L.penjualan + L.tip;
    g.p.hari++;
    bunyi.malam();
    if (g.p.nunggak >= C.nunggakMaks) return tamat('bangkrut');
    if (g.p.hari > C.jumlahHari) return tamat(tahap().id);
    g.p.lapTerakhir = L;
    simpan();
    bukaMalam();
  }

  function tamat(jenis) {
    hapusSimpan(); simpanan = null;
    var e = window.ENDING[jenis];
    g.layar = 'kalah'; g.tamatJenis = jenis;
    $('tamat-judul').textContent = e.judul;
    $('tamat-teks').textContent = e.teks;
    $('ringkasan').textContent = 'Tahap akhir: ' + tahap().nama + ' - ' + g.p.total.dilayani + ' pelanggan dilayani - pendapatan ' + rupiah(g.p.total.pendapatan);
    tampil();
  }

  // ---------- malam: laporan, cerita, toko ----------
  var tabAktif = 'upgrade';
  function bukaMalam() {
    g.layar = 'malam';
    var L = g.lap;
    $('malam-judul').textContent = 'Tutup Hari ' + L.hari;
    var baris = [
      ['Penjualan (' + L.dilayani + ' gelas' + (L.barista ? ', ' + L.barista + ' oleh barista' : '') + ')', L.penjualan, 'plus'],
      ['Tip', L.tip, 'plus'], ['Modal bahan', -L.modal, 'minus'], ['Bahan terbuang', -L.buang, 'minus'],
      ['Sewa ' + tahap().nama, -L.sewa, 'minus']];
    if (L.gaji) baris.push(['Gaji barista', -L.gaji, 'minus']);
    var html = baris.map(function (b) { return '<tr><td>' + b[0] + '</td><td class="' + b[2] + '">' + rupiah(b[1]) + '</td></tr>'; }).join('');
    html += '<tr class="total"><td>Untung hari ini</td><td class="' + (L.untung < 0 ? 'minus' : 'plus') + '">' + rupiah(L.untung) + '</td></tr>';
    html += '<tr><td>Uang sekarang</td><td>' + rupiah(g.p.uang) + '</td></tr>';
    html += '<tr><td>Pergi / batal (antrean penuh) / salah racik</td><td>' + L.pergi + ' / ' + (L.batal || 0) + ' / ' + L.salah + '</td></tr>';
    if (L.nunggak) html += '<tr><td colspan="2" class="minus">Sewa tidak terbayar! Nunggak ' + g.p.nunggak + ' dari ' + C.nunggakMaks + ' kali.</td></tr>';
    $('laporan').innerHTML = html;
    var c = window.CERITA[L.hari] || { dari: 'Catatan', teks: window.TIPS[L.hari % window.TIPS.length] };
    $('surat').innerHTML = '<b>' + c.dari + '</b>' + c.teks;
    $('btn-besok').textContent = 'Buka Hari ' + g.p.hari;
    renderToko();
    tampil();
    $('malam').scrollTop = 0;
  }
  function daftarToko() {
    if (tabAktif === 'upgrade') return C.upgrade.map(function (u) {
      return { jenis: 'upgrade', id: u.id, nama: u.nama, ket: u.ket, biaya: u.biaya, punya: punya(u.id), kunci: !syaratOk(u.butuh) && 'Butuh ' + namaSyarat(u.butuh) };
    });
    if (tabAktif === 'menu') return C.menu.map(function (m) {
      var kunci = !syaratOk(m.butuh) ? 'Butuh ' + namaSyarat(m.butuh) : (m.tahapMin && g.p.tahap < TAHAP_IDX[m.tahapMin] ? 'Butuh tahap ' + C.tahap[TAHAP_IDX[m.tahapMin]].nama : false);
      return { jenis: 'menu', id: m.id, nama: m.nama + ' - ' + rupiah(hargaJual(m)), ket: m.resep.map(function (b) { return BAHAN[b].nama; }).join(' + '), biaya: m.biaya, punya: !!g.p.menu[m.id], kunci: kunci };
    });
    return C.tahap.slice(1).map(function (t, i) {
      var idx = i + 1;
      return { jenis: 'tahap', id: t.id, nama: t.nama, ket: 'Antrean ' + t.antre + ', harga x' + t.hargaKali + ', sewa ' + rupiah(t.sewa) + '/hari', biaya: t.biaya,
        punya: g.p.tahap >= idx, kunci: g.p.tahap < idx - 1 && 'Naik ke ' + C.tahap[idx - 1].nama + ' dulu' };
    });
  }
  function namaSyarat(s) {
    if (s.indexOf('menu:') === 0) return 'menu ' + MENU[s.slice(5)].nama;
    var u = C.upgrade.filter(function (x) { return x.id === s; })[0]; return u ? u.nama : s;
  }
  function renderToko() {
    ['upgrade', 'menu', 'tahap'].forEach(function (t) { $('tab-' + t).classList.toggle('aktif', t === tabAktif); });
    var box = $('toko'); box.innerHTML = '';
    daftarToko().forEach(function (it) {
      var d = el('div', 'item' + (it.punya ? ' punya' : ''));
      d.appendChild(el('div', null, '<b>' + it.nama + '</b><br>' + it.ket));
      var b = el('button', null, it.punya ? 'Sudah' : it.kunci ? 'Terkunci' : rupiah(it.biaya));
      b.disabled = it.punya || !!it.kunci || g.p.uang < it.biaya;
      if (it.kunci && !it.punya) d.firstChild.innerHTML += '<br><i>' + it.kunci + '</i>';
      b.onclick = function () { beli(it.jenis, it.id); };
      d.appendChild(b); box.appendChild(d);
    });
  }
  function beli(jenis, id) {
    var simpanTab = tabAktif; tabAktif = jenis;
    var it = daftarToko().filter(function (x) { return x.id === id; })[0];
    tabAktif = simpanTab;
    if (!it || it.punya || it.kunci || g.p.uang < it.biaya) return false;
    g.p.uang -= it.biaya;
    if (jenis === 'upgrade') g.p.punya[id] = true;
    else if (jenis === 'menu') g.p.menu[id] = true;
    else g.p.tahap = TAHAP_IDX[id];
    bunyi.kasir(); simpan(); renderToko(); bukaMalamUangSaja();
    toast(jenis === 'tahap' ? 'Naik kelas jadi ' + it.nama + '!' : it.nama.split(' - ')[0] + ' dibeli', 1.6);
    return true;
  }
  function bukaMalamUangSaja() {
    var rows = $('laporan').rows;
    for (var i = 0; i < rows.length; i++) if (rows[i].cells[0].textContent === 'Uang sekarang') rows[i].cells[1].textContent = rupiah(g.p.uang);
  }
  $('tab-upgrade').onclick = function () { tabAktif = 'upgrade'; renderToko(); };
  $('tab-menu').onclick = function () { tabAktif = 'menu'; renderToko(); };
  $('tab-tahap').onclick = function () { tabAktif = 'tahap'; renderToko(); };

  // ---------- DOM panel racik ----------
  function buatTombolBahan() {
    var box = $('bahan'); box.innerHTML = '';
    C.bahan.forEach(function (b) {
      if (!syaratOk(b.butuh)) return;
      var t = el('button', null, '<small>' + b.no + '</small>' + b.nama);
      t.style.background = b.warna; t.style.color = gelap(b.warna) ? '#fff8ec' : '#2a1a0e';
      t.disabled = !bahanAda(b.id); t.dataset.b = b.id;
      t.addEventListener('pointerdown', function (e) { e.preventDefault(); tambahBahan(b.id); });
      box.appendChild(t);
    });
  }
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
  var chipEl = {};
  function renderPesanan() {
    var box = $('pesanan'); box.innerHTML = ''; chipEl = {};
    if (!g.antre.length) { box.appendChild(el('div', 'order', '<b>Belum ada pesanan</b>Tunggu pelanggan datang')); return; }
    g.antre.forEach(function (p) {
      var m = MENU[p.menu], hafal = (g.p.hafal[m.id] || 0) >= C.hafalSetelah;
      var d = el('div', 'order', '<span class="no">#' + p.no + '</span><b>' + m.nama + '</b>' +
        '<span class="resep">' + (hafal ? 'resep sudah hafal' : m.resep.map(function (b) { return BAHAN[b].nama; }).join(' + ')) + '</span>' +
        '<div class="sabar"><i></i></div>');
      chipEl[p.id] = d; box.appendChild(d);
    });
  }
  function perbaruiSabar() {
    g.antre.forEach(function (p) {
      var d = chipEl[p.id]; if (!d) return;
      var f = p.sabar / p.sabarMaks; d.querySelector('i').style.width = (f * 100).toFixed(1) + '%';
      d.classList.toggle('genting', f < 0.3);
    });
  }
  $('btn-buang').onclick = buang;
  $('btn-sajikan').onclick = sajikan;

  // ---------- input keyboard ----------
  function aksiTombol(k) {
    if (g.layar === 'main') {
      if (k >= '1' && k <= '9') { var b = C.bahan[+k - 1]; if (b) tambahBahan(b.id); }
      else if (k === ' ' || k === 'Enter') sajikan();
      else if (k === 'Backspace' || k === 'x' || k === 'Delete') buang();
      else if (k === 'Escape' || k === 'p') jedaToggle();
    } else if (k === 'Enter' || k === ' ') aksiUtama();
    else if ((k === 'Escape' || k === 'p') && g.layar === 'jeda') jedaToggle();
  }
  addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Backspace') e.preventDefault();
    aksiTombol(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && g.layar === 'main') jedaToggle();
    if (S.ok) { if (document.hidden) S.a.suspend(); else S.a.resume(); }
  });
  function aksiUtama() {
    if (g.layar === 'judul') { if (simpanan) lanjutSimpanan(); else mulaiBaru(); }
    else if (g.layar === 'malam') mulaiHari();
    else if (g.layar === 'jeda') jedaToggle();
    else if (g.layar === 'kalah') { g.layar = 'judul'; tampil(); }
  }
  function jedaToggle() { if (g.layar === 'main' || g.layar === 'jeda') { g.layar = g.layar === 'jeda' ? 'main' : 'jeda'; tampil(); } }
  $('btn-main').onclick = function () { suaraInit(); mulaiBaru(); };
  $('btn-lanjut-simpan').onclick = function () { suaraInit(); lanjutSimpanan(); };
  $('btn-lanjut').onclick = jedaToggle; $('btn-jeda').onclick = jedaToggle;
  $('btn-besok').onclick = mulaiHari;
  $('btn-lagi').onclick = function () { g.layar = 'judul'; tampil(); };
  $('btn-suara').onclick = function () { suaraInit(); suaraMute(!mute); };

  // ---------- toast & teks melayang ----------
  var toastSisa = 0;
  function toast(t, dur) { $('toast').textContent = t; $('toast').hidden = false; toastSisa = dur || 2; }
  function teksMelayang(t, slot, warna) { g.teks.push({ t: t, slot: slot, warna: warna, umur: 1.3 }); }

  // ---------- gambar isometrik ----------
  var GX = 7, GY = 5, TW = 60, TH = 30, OX = 0, OY = 0;
  function P(x, y, z) { return [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2 - (z || 0) * TW]; }
  function poli(pts, warna) { ctx.fillStyle = warna; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); }
  function kotak(x, y, w, d, h, atas, kiri, kanan) {
    poli([P(x, y + d, h), P(x + w, y + d, h), P(x + w, y + d, 0), P(x, y + d, 0)], kiri);
    poli([P(x + w, y, h), P(x + w, y + d, h), P(x + w, y + d, 0), P(x + w, y, 0)], kanan);
    poli([P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)], atas);
  }
  function orang(x, y, baju, kulit, skala) {
    var s = (skala || 1) * TW, b = P(x, y, 0);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b[0], b[1], s * 0.2, s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = baju; ctx.beginPath(); ctx.ellipse(b[0], b[1] - s * 0.28, s * 0.16, s * 0.27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kulit || '#e0ac69'; ctx.beginPath(); ctx.arc(b[0], b[1] - s * 0.64, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2018'; ctx.beginPath(); ctx.arc(b[0], b[1] - s * 0.68, s * 0.12, Math.PI, 0); ctx.fill();
    return [b[0], b[1] - s * 0.8];
  }

  function gambar() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // langit sesuai jam
    var f = g.layar === 'main' ? g.waktu / C.hariDetik : g.layar === 'malam' || g.layar === 'kalah' ? 1 : 0.15;
    var langit = ctx.createLinearGradient(0, 0, 0, H);
    langit.addColorStop(0, f < 0.7 ? '#f6d7a7' : '#f29e4c'); langit.addColorStop(1, f < 0.7 ? '#c9b48f' : '#6b4f6a');
    ctx.fillStyle = langit; ctx.fillRect(0, 0, W, H);
    if (!g.p) { gambarAdegan(true); return; }
    gambarAdegan(false);
    // gelap: malam / mati lampu
    var gelapA = (f > 0.75 ? (f - 0.75) * 1.6 : 0) + (lampuMati() && g.layar === 'main' ? 0.35 : 0);
    if (g.layar === 'malam' || g.layar === 'kalah') gelapA = 0.55;
    if (gelapA > 0) { ctx.fillStyle = 'rgba(20,22,40,' + Math.min(0.7, gelapA) + ')'; ctx.fillRect(0, 0, W, H); }
    if (g.kejadian && g.kejadian.id === 'hujan' && g.layar === 'main') hujan();
  }

  function aturKamera(demo) {
    var atas = 64, bawah = H;
    if (!demo && g.layar === 'main') { var pr = $('panel-racik').getBoundingClientRect(); bawah = pr.top + 14; }
    if (demo) { atas = H * 0.08; bawah = H * 0.55; }
    var aw = W - 16, ah = Math.max(120, bawah - atas);
    // di layar sempit boleh sedikit terpotong di pojok kiri-kanan supaya warung tampak lebih besar
    TW = Math.min(aw / ((GX + GY) / 2 - (W < 600 ? 0.7 : 0)), ah / ((GX + GY) / 4 + 1.3), 130); TH = TW / 2;
    OX = W / 2 - (GX - GY) * TW / 4;
    OY = atas + TW * 1.1 + (ah - ((GX + GY) / 4 + 1.3) * TW) / 2;
  }

  function gambarAdegan(demo) {
    aturKamera(demo);
    var t = demo ? 1 : g.p.tahap, pk = function (id) { return !demo && punya(id); };
    var lantai = [['#9a9a9a', '#8d8d8d'], ['#d9c3a0', '#cdb590'], ['#c79e72', '#b98f63'], ['#e9dcc6', '#d8c7ab']][t];
    for (var x = 0; x < GX; x++) for (var y = 0; y < GY; y++) poli([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], lantai[(x + y) % 2]);
    if (t === 0) { // marka jalan di depan gerobak
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(2, TW * 0.05); ctx.setLineDash([TW * 0.3, TW * 0.3]);
      var a = P(0, 4.5), b = P(GX, 4.5); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
    } else { // dinding belakang
      var dw = [null, ['#e8d5b0', '#d4bd94'], ['#7a5536', '#6b4a2e'], ['#3f4a5a', '#36404e']][t];
      poli([P(0, 0, 0), P(GX, 0, 0), P(GX, 0, 1.1), P(0, 0, 1.1)], dw[0]);
      poli([P(0, 0, 0), P(0, GY, 0), P(0, GY, 1.1), P(0, 0, 1.1)], dw[1]);
      // jendela
      ctx.fillStyle = 'rgba(160,210,240,.55)';
      poli([P(4.2, 0, 0.45), P(6.2, 0, 0.45), P(6.2, 0, 0.9), P(4.2, 0, 0.9)], 'rgba(160,210,240,.55)');
    }
    if (pk('neon')) { // papan nama
      var n = P(1.2, 0, 0.98), n2 = P(3.6, 0, 0.98);
      ctx.save(); ctx.shadowColor = '#ff6ec7'; ctx.shadowBlur = 14; ctx.strokeStyle = '#ff9ad5'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(n[0], n[1]); ctx.lineTo(n2[0], n2[1]); ctx.lineTo(n2[0], n2[1] + TW * 0.28); ctx.lineTo(n[0], n[1] + TW * 0.28); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#ffd1ec'; ctx.font = 'bold ' + Math.round(TW * 0.22) + 'px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('KOPI', (n[0] + n2[0]) / 2, (n[1] + n2[1]) / 2 + TW * 0.21); ctx.restore();
    }
    if (pk('kulkas')) kotak(5.7, 0.15, 0.8, 0.6, 0.85, '#dfe9f0', '#b8c9d6', '#9fb3c3');
    if (pk('speaker')) kotak(0.2, 0.2, 0.35, 0.35, 0.5, '#444', '#2b2b2b', '#1f1f1f');
    if (pk('genset')) kotak(6.2, 1.6, 0.6, 0.5, 0.35, '#d14b3a', '#a83a2c', '#8f3024');
    // penjual & barista
    orang(3.6, 0.6, '#6aa84f', '#c68642', 1.05);
    if (pk('barista')) orang(2.2, 0.6, pk('mahir') ? '#2b2b2b' : '#45818e', '#e0ac69', 1.0);
    // meja saji / gerobak
    if (t === 0) {
      kotak(1.8, 1.1, 3, 0.7, 0.55, '#c27b3e', '#a3652e', '#8a5426');
      var r1 = P(2.1, 1.8, 0), r2 = P(4.5, 1.8, 0);
      ctx.fillStyle = '#2b2018'; [r1, r2].forEach(function (r) { ctx.beginPath(); ctx.arc(r[0], r[1], TW * 0.13, 0, Math.PI * 2); ctx.fill(); });
      if (pk('payung')) { var pu = P(3.3, 1.4, 1.5); ctx.fillStyle = '#e0533d'; ctx.beginPath(); ctx.ellipse(pu[0], pu[1], TW * 1.6, TW * 0.55, 0, Math.PI, 0); ctx.fill(); }
    } else {
      kotak(0.8, 1.1, 5.2, 0.7, 0.6, ['#c27b3e', '#c27b3e', '#5c3a21', '#f3e3c3'][t], ['#a3652e', '#a3652e', '#4a2e1a', '#d8c7ab'][t], ['#8a5426', '#8a5426', '#3d2615', '#c7b493'][t]);
      if (pk('payung')) { var aw = P(0, 1.6, 1.3), aw2 = P(GX, 1.6, 1.3); ctx.fillStyle = 'rgba(224,83,61,.85)'; ctx.fillRect(Math.min(aw[0], aw2[0]), Math.min(aw[1], aw2[1]) - TW * 0.15, Math.abs(aw2[0] - aw[0]), TW * 0.15); }
    }
    // gelas di meja
    var mj = P(2.2, 1.35, t === 0 ? 0.55 : 0.6); ctx.fillStyle = '#fff8ec'; ctx.fillRect(mj[0] - 4, mj[1] - 10, 8, 10);
    // antrean pelanggan
    if (!demo) {
      var kap = kapasitas();
      for (var s = 0; s < kap; s++) { var q = P(1.2 + s * 1.0, 2.55, 0); ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q[0], q[1], TW * 0.24, TW * 0.11, 0, 0, Math.PI * 2); ctx.stroke(); }
      g.antre.forEach(function (p, i) {
        var top = orang(1.2 + i * 1.0, 2.55 + (1 - p.masuk) * 1.5, p.warna, '#e0ac69', 1);
        var fr = p.sabar / p.sabarMaks;
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(top[0] - TW * 0.25, top[1] - 10, TW * 0.5, 6);
        ctx.fillStyle = fr < 0.3 ? '#e0533d' : '#6aa84f'; ctx.fillRect(top[0] - TW * 0.25, top[1] - 10, TW * 0.5 * fr, 6);
        ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.arc(top[0], top[1] - 24, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2a1a0e'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.no, top[0], top[1] - 19);
      });
      g.teks.forEach(function (tx) {
        var q = P(1.2 + tx.slot * 1.0, 2.55, 1.4 + (1.3 - tx.umur) * 0.6);
        ctx.globalAlpha = Math.min(1, tx.umur * 1.5); ctx.fillStyle = tx.warna; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeText(tx.t, q[0], q[1]); ctx.fillText(tx.t, q[0], q[1]); ctx.globalAlpha = 1;
      });
    }
    // meja duduk
    var meja = [];
    if (t >= 1 || demo) meja.push([1.3, 4.0]);
    if (pk('meja1') || t >= 2) meja.push([3.3, 4.0]);
    if (pk('meja2') || t >= 3) meja.push([5.3, 4.0]);
    meja.forEach(function (m, i) {
      kotak(m[0], m[1], 0.7, 0.6, 0.4, '#8a5426', '#6b4226', '#5c3a21');
      if (!demo && i < Math.min(3, Math.floor(g.lap ? g.lap.dilayani / 4 : 0))) orang(m[0] - 0.25, m[1] + 0.3, WARNA_BAJU[(i * 3) % 8], '#c68642', 0.85);
    });
    if (t >= 3 || demo) { kotak(6.4, 4.2, 0.4, 0.4, 0.3, '#8a5426', '#6b4226', '#5c3a21'); var dn = P(6.6, 4.4, 0.6); ctx.fillStyle = '#6aa84f'; ctx.beginPath(); ctx.arc(dn[0], dn[1], TW * 0.25, 0, Math.PI * 2); ctx.fill(); }
  }

  function hujan() {
    ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath();
    var tv = g.frame / 60;
    for (var h = 0; h < 90; h++) {
      var x = ((h * 137.13 + tv * 50) % (W + 40)) - 20, y = ((h * 236.6 + tv * 700) % (H + 40)) - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14);
    }
    ctx.stroke();
  }

  function perbaruiHud() {
    if (!g.p || g.layar === 'judul') return;
    var jam = 7 + 14 * Math.min(1, g.waktu / C.hariDetik), j = Math.floor(jam), mnt = Math.floor((jam - j) * 60);
    $('hud-hari').textContent = 'Hari ' + Math.min(g.lap ? g.lap.hari : g.p.hari, C.jumlahHari) + '/' + C.jumlahHari;
    $('hud-waktu').textContent = ('0' + j).slice(-2) + ':' + ('0' + mnt).slice(-2);
    $('hud-uang').textContent = rupiah(g.p.uang);
    $('hud-tahap').textContent = tahap().nama;
    $('hud-rep').textContent = 'Reputasi ' + Math.round(g.p.rep);
    $('hud-kejadian').textContent = g.kejadian ? g.kejadian.nama : '';
  }

  function tampil() {
    var L = g.layar;
    $('judul').hidden = L !== 'judul';
    $('jeda').hidden = L !== 'jeda';
    $('malam').hidden = L !== 'malam';
    $('kalah').hidden = L !== 'kalah';
    $('hud').hidden = L === 'judul' || L === 'kalah';
    $('panel-racik').hidden = L !== 'main';
    $('btn-lanjut-simpan').hidden = !(L === 'judul' && simpanan);
    if (L === 'judul') { simpanan = muatSimpan(); $('btn-lanjut-simpan').hidden = !simpanan; if (simpanan) $('btn-lanjut-simpan').textContent = 'Lanjut (Hari ' + simpanan.p.hari + ')'; }
    if (L !== 'main') $('toast').hidden = L !== 'malam' || toastSisa <= 0;
  }

  // ---------- loop ----------
  var manual = false, akhir = 0;
  function loop(t) {
    var dt = Math.min(0.05, (t - akhir) / 1000 || 0); // dt dibatasi: tab kembali aktif tidak melompat
    akhir = t;
    if (!manual) update(dt);
    gambar(); perbaruiHud(); if (g.layar === 'main') perbaruiSabar();
    requestAnimationFrame(loop);
  }

  // ---------- test hook untuk /uji-main (JANGAN dihapus) ----------
  // seed/step/tekan mengaktifkan mode manual: waktu hanya maju lewat step(), hasil uji bisa diulang persis.
  // tekan('1+3', 0.1) = tekan tombol 1 lalu 3. Helper uji: baru, racik, sajikan, buang, beli, besok, setUang, sampaiMalam.
  var LANGKAH = 1 / 60;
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
        tamat: g.tamatJenis || null, mute: mute, suara: !!S.ok, layarUkuran: [W, H]
      };
    },
    seed: function (n) { manual = true; RNG.seed(n); return this.state(); },
    step: function (detik) { manual = true; var n = Math.round((detik || LANGKAH) / LANGKAH); for (var i = 0; i < n; i++) update(LANGKAH); gambar(); perbaruiHud(); return this.state(); },
    tekan: function (key, detik) {
      manual = true;
      (key === '+' ? ['+'] : key.split('+')).forEach(aksiTombol);
      return this.step(detik || LANGKAH);
    },
    baru: function () { manual = true; mulaiBaru(); return this.state(); },
    racik: function (menuId) { g.gelas = MENU[menuId].resep.slice(); renderGelas(); return this.state(); },
    sajikan: function () { sajikan(); return this.state(); },
    buang: function () { buang(); return this.state(); },
    beli: function (jenis, id) { return beli(jenis, id); },
    besok: function () { if (g.layar === 'malam') mulaiHari(); return this.state(); },
    setUang: function (n) { g.p.uang = n; return this.state(); },
    sampaiMalam: function () { manual = true; var n = 0; while (g.layar === 'main' && n++ < 60 * 700) update(LANGKAH); return this.state(); },
    otomatis: function () { manual = false; }
  };

  addEventListener('resize', ukur);
  ukur(); tampil(); requestAnimationFrame(loop);
})();
