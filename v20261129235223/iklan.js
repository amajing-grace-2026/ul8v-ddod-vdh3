// Adapter video berhadiah. Game hanya memanggil IKLAN.tayang(selesai, batal).
// - Bila halaman memuat Google H5 Games Ads (window.adBreak), dipakai iklan reward sungguhan.
// - Bila belum ada jaringan iklan: tampil "video contoh" (promosi Amajing Labs) dengan hitung mundur,
//   supaya alur hadiah bisa diuji dan dimainkan sekarang.
(function () {
  var C = window.CONFIG;
  window.IKLAN = {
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
      contoh(selesai, batal);
    }
  };

  var PROMO = [
    ['Amajing Labs', 'Game & aplikasi buatan anak negeri. Kirim masukanmu supaya game ini makin seru!'],
    ['Traktir kopi pembuatnya', 'Game ini gratis. Dukungan lewat Saweria membuat hari-hari baru tetap datang.'],
    ['Warung Kopi Naik Kelas', 'Dari gerobak pinggir jalan menjadi kafe. Ajak temanmu adu cepat sampai Kafe!']
  ];
  function contoh(selesai, batal) {
    var el = document.getElementById('iklan'), sisa = C.iklanContohDetik, p = PROMO[Math.floor(Date.now() / 1000) % PROMO.length];
    document.getElementById('iklan-judul').textContent = p[0];
    document.getElementById('iklan-teks').textContent = p[1];
    var hitung = document.getElementById('iklan-hitung'), tutup = document.getElementById('iklan-tutup'), bar = document.getElementById('iklan-bar');
    el.hidden = false; tutup.textContent = 'Lewati (tanpa hadiah)';
    function tik() {
      hitung.textContent = sisa > 0 ? 'Hadiah dalam ' + sisa + ' detik' : 'Selesai!';
      bar.style.width = (100 * (1 - sisa / C.iklanContohDetik)) + '%';
      if (sisa <= 0) { clearInterval(id); tutup.textContent = 'Ambil hadiah'; }
      sisa--;
    }
    var id = setInterval(tik, 1000); tik();
    tutup.onclick = function () {
      clearInterval(id); el.hidden = true;
      if (sisa < 0) selesai(); else batal('Video dilewati, hadiah batal.');
    };
  }
})();
