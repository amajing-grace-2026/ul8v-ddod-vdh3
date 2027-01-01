// Iklan. Game memanggil:
//   IKLAN.tayang(selesai, batal)  - video berhadiah (tawaran Bos Besar)
//   IKLAN.selingan(hari, selesai) - iklan selingan antar hari, 15 sampai 30 detik
// Bila halaman memuat Google H5 Games Ads (window.adBreak), dipakai iklan sungguhan.
// Bila belum ada jaringan iklan: tampil banner promosi Amajing Portal (gambar yang sama dengan halaman Tes).
(function () {
  var C = window.CONFIG, GH = 'https://amajing-grace-2026.github.io/', PORTAL = GH + '5bip-xdq3-ghj1/';
  var SKRIP = document.currentScript && document.currentScript.src || '', AKAR = SKRIP.replace(/[^\/]*$/, '') + 'ads/'; // ikut folder versi di dist
  var BANNER = [
    { gambar: 'k.jpg', url: PORTAL, nama: 'Amajing Portal', ajak: 'Buka Amajing Portal' },
    { gambar: 'a.jpg', url: GH + 'Gamebalap/?map=malang', nama: 'Neon Rush', ajak: 'Main Neon Rush' },
    { gambar: 'c.jpg', url: GH + 'ti35-1ipi-t3en/', nama: 'Toko Komputer', ajak: 'Main Toko Komputer' },
    { gambar: 'b.jpg', url: PORTAL, nama: 'Amajing Portal', ajak: 'Lihat semua game' },
    { gambar: 'd.jpg', url: GH + 'wm9d-83sq-y1cx/', nama: 'Amajing Defender', ajak: 'Main Amajing Defender' },
    { gambar: 'f.jpg', url: GH + 'dunia-awal/', nama: 'Dunia Awal', ajak: 'Main Dunia Awal' },
    { gambar: 'h.jpg', url: PORTAL, nama: 'Amajing Portal', ajak: 'Buka Amajing Portal' },
    { gambar: 'e.jpg', url: GH + '5gcx-64k1-i1w1/', nama: 'Ojek Hujan', ajak: 'Main Ojek Hujan' },
    { gambar: 'i.jpg', url: PORTAL, nama: 'Amajing Portal', ajak: 'Buka Amajing Portal' },
    { gambar: 'l.jpg', url: GH + '9g6v-wpau-xb59/', nama: 'Ngebut Malang', ajak: 'Main Ngebut Malang' },
    { gambar: 'j.jpg', url: PORTAL, nama: 'Amajing Portal', ajak: 'Jelajahi portal' }
  ];
  var KUNCI = 'amj-warung-kopi-naik-kelas-banner', urut = 0;
  try { urut = +localStorage.getItem(KUNCI) || 0; } catch (e) { /* abaikan */ }
  var DIAM = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  function $(i) { return document.getElementById(i); }

  window.IKLAN = {
    banner: BANNER,
    sungguhan: function () { return typeof window.adBreak === 'function'; },
    tayang: function (selesai, batal) {
      if (this.sungguhan()) {
        var dapat = false;
        window.adBreak({
          type: 'reward', name: 'bonus-bos-besar',
          beforeReward: function (tampilkan) { tampilkan(); },
          adViewed: function () { dapat = true; },
          adDismissed: function () { },
          afterAd: function () { },
          adBreakDone: function () { if (dapat) selesai(); else batal('Video belum selesai, hadiah batal.'); }
        });
        return;
      }
      putar({ wajib: C.iklanContohDetik, total: C.iklanContohDetik, hadiah: true }, selesai, batal);
    },
    /** Apakah selingan tayang sebelum hari ini dibuka? */
    giliran: function (hari) { return C.selinganTiapHari > 0 && hari >= C.selinganMulaiHari && (hari - C.selinganMulaiHari) % C.selinganTiapHari === 0; },
    selingan: function (selesai) {
      if (this.sungguhan()) { window.adBreak({ type: 'next', name: 'ganti-hari', adBreakDone: function () { selesai(); } }); return; }
      putar({ wajib: C.selinganMinDetik, total: Math.max(C.selinganMinDetik, C.selinganMaksDetik), hadiah: false }, selesai, selesai);
    }
  };

  // Waktu hanya berjalan saat halaman terlihat, jadi pindah tab tidak menghabiskan iklan.
  function putar(o, selesai, batal) {
    var el = $('iklan'), a = $('iklan-banner'), img = $('iklan-gambar'), vid = $('iklan-video'), ajak = $('iklan-ajak'), hitung = $('iklan-hitung'), tutup = $('iklan-tutup'), bar = $('iklan-bar');
    var lewat = 0, ganti = 0, akhir = performance.now(), beres = false;
    function pasang() {
      vid.muted = true; vid.onplaying = function () { vid.hidden = false; };
      var b = BANNER[urut % BANNER.length], n = BANNER[(urut + 1) % BANNER.length]; urut = (urut + 1) % BANNER.length;
      // video pendek bernama sama menutupi gambar begitu siap; gagal, hemat data, atau kurangi gerakan = gambar saja
      vid.hidden = true;
      if (!DIAM) { vid.src = AKAR + b.gambar.replace('.jpg', '.mp4'); var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { /* abaikan */ }); }
      img.src = AKAR + b.gambar; img.alt = b.nama + ', gratis di Amajing Portal';
      a.href = ajak.href = b.url; ajak.textContent = b.ajak;
      a.classList.remove('masuk'); void a.offsetWidth; a.classList.add('masuk');
      new Image().src = AKAR + n.gambar;
      try { localStorage.setItem(KUNCI, urut); } catch (e) { /* abaikan */ }
    }
    function gambar() {
      var sisa = Math.ceil(o.wajib - lewat), boleh = lewat >= o.wajib;
      bar.style.width = Math.min(100, 100 * lewat / o.total) + '%';
      if (o.hadiah) { hitung.textContent = boleh ? 'Selesai!' : 'Hadiah dalam ' + sisa + ' detik'; tutup.textContent = boleh ? 'Ambil hadiah' : 'Lewati (tanpa hadiah)'; tutup.disabled = false; }
      else { hitung.textContent = boleh ? 'Lanjut otomatis dalam ' + Math.max(0, Math.ceil(o.total - lewat)) + ' detik' : 'Bisa dilewati dalam ' + sisa + ' detik'; tutup.textContent = 'Lanjut buka warung'; tutup.disabled = !boleh; }
    }
    function selesaikan() { if (beres) return; beres = true; clearInterval(id); vid.pause(); el.hidden = true; if (lewat >= o.wajib) selesai(); else batal('Video dilewati, hadiah batal.'); }
    function tik() {
      var kini = performance.now(), d = Math.min(1.2, (kini - akhir) / 1000); akhir = kini; if (document.hidden) return;
      lewat += d; ganti += d;
      if (ganti >= C.bannerDetik && lewat < o.total - 1) { ganti = 0; pasang(); }
      gambar();
      if (!o.hadiah && lewat >= o.total) selesaikan();
    }
    $('iklan-label').textContent = o.hadiah ? 'Video sponsor · Promosi Amajing Labs' : 'Iklan · Promosi Amajing Labs';
    el.hidden = false; pasang(); gambar();
    var id = setInterval(tik, 200);
    tutup.onclick = selesaikan;
  }
})();
