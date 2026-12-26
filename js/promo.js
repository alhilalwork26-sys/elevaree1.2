// Poster kelas percobaan di beranda: popup sekali sehari + bagian promo. Hilang otomatis setelah ELEVAREE.trial.until.
(function () {
  var pop = document.querySelector('.promo-pop');
  if (!pop || window.ELEVAREE_TRIAL_CLOSED || document.documentElement.classList.contains('trial-poster-off') || typeof pop.showModal !== 'function') return;
  var C = window.ELEVAREE || {}, KEY = 'elv-promo-seen';

  document.querySelectorAll('[data-promo-wa]').forEach(function (a) {
    if (!C.waNumber) { a.hidden = true; return; }
    var en = document.documentElement.lang === 'en';
    a.href = 'https://wa.me/' + C.waNumber + '?text=' + encodeURIComponent(en ? "Hi Elevaree! I'd like to ask about the Free Trial Class." : 'Halo Elevaree! Saya mau tanya tentang Free Trial Class.');
  });

  function open() {
    if (pop.open) return;
    pop.showModal();
    document.documentElement.classList.add('modal-open');
  }
  pop.addEventListener('close', function () { document.documentElement.classList.remove('modal-open'); });
  pop.addEventListener('click', function (e) {
    if (e.target === pop || e.target.closest('[data-promo-close]')) pop.close();
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-promo-open]')) open();
  });

  var today = new Date().toDateString();
  try { if (localStorage.getItem(KEY) === today) return; } catch (e) {}
  // datang dengan tautan ke bagian tertentu (mis. #faq): jangan ditutupi popup
  if (location.hash && location.hash !== '#beranda') return;
  setTimeout(function () {
    if (document.hidden || document.querySelector('dialog[open]')) return;
    open();
    try { localStorage.setItem(KEY, today); } catch (e) {}
  }, 1500);
})();
