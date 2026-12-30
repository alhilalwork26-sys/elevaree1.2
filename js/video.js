/* Video penjelasan Free Trial: dibuka di jendela (dialog) saat tombol [data-video] diklik.
   File video baru dimuat saat dibuka (tidak memakai kuota sebelum diputar). Ganti VIDEO untuk volume berikutnya. */
(function () {
  var VIDEO = { src: 'assets/video/free-trial-syarat.mp4', poster: 'assets/video/free-trial-syarat-poster.webp' };
  var dlg, vid;

  function build() {
    var en = document.documentElement.lang === 'en';
    dlg = document.createElement('dialog');
    dlg.className = 'video-pop';
    dlg.setAttribute('aria-label', en ? 'Free trial class: requirements and how to register' : 'Kelas percobaan gratis: syarat dan cara daftar');
    dlg.innerHTML =
      '<button type="button" class="promo-pop__close" aria-label="' + (en ? 'Close' : 'Tutup') + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<video controls playsinline preload="none" poster="' + VIDEO.poster + '"></video>';
    document.body.appendChild(dlg);
    vid = dlg.querySelector('video');
    dlg.querySelector('button').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // klik di luar = tutup
    dlg.addEventListener('close', function () {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
      document.documentElement.classList.remove('modal-open');
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-video]') : null;
    if (!t) return;
    e.preventDefault();
    if (!dlg) build();
    vid.src = VIDEO.src;
    document.documentElement.classList.add('modal-open');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    var p = vid.play();
    if (p && p.catch) p.catch(function () {}); // jika browser menahan suara, pengunjung menekan Play sendiri
    if (window.elvTrack) window.elvTrack('putar_video', { dari: t.getAttribute('data-video') || '' });
  });
})();
