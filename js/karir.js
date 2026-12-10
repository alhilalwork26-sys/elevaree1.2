/* Elevaree — form lamaran tutor (karir.html).
   Kirim ke CRM Supabase (js/crm.js, fungsi submit_lead, ditandai 'tutor'), plus opsional
   formEndpoint (Apps Script, Sheet "Pelamar Tutor") dan careers.crmWebhook (JSON).
   Semua kosong = mode demo (tersimpan di browser ini). */
(() => {
  const C = window.ELEVAREE || {};
  const CR = C.careers || {};
  const form = document.querySelector('.js-karir');
  if (!form) return;
  const done = document.querySelector('.js-done');
  const status = form.querySelector('.js-status');
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'id');
  const M = {
    req: { id: 'Wajib diisi.', en: 'Required.' },
    wa: { id: 'Nomor WhatsApp belum valid (contoh 0812xxxxxxxx).', en: 'Enter a valid WhatsApp number (e.g. 0812xxxxxxxx).' },
    email: { id: 'Email belum valid.', en: 'Enter a valid email.' },
    link: { id: 'Tautan harus diawali http:// atau https://', en: 'The link must start with http:// or https://' },
    pick: { id: 'Pilih minimal satu.', en: 'Pick at least one.' },
    consent: { id: 'Centang persetujuan agar lamaran bisa dikirim.', en: 'Please tick the consent box to submit.' },
    sending: { id: 'Mengirim…', en: 'Sending…' },
    fail: { id: 'Gagal mengirim. Periksa koneksi lalu coba lagi.', en: 'Could not send. Check your connection and try again.' },
    wait: { id: 'Tunggu sebentar sebelum mengirim lagi.', en: 'Please wait a moment before sending again.' },
  };
  const m = (k) => M[k][lang()];
  const val = (n) => (form.elements.namedItem(n).value || '').trim();
  const checked = (n) => [...form.querySelectorAll(`input[name="${n}"]:checked`)].map((i) => i.value);
  const fieldErr = (el, msg) => {
    const box = el.closest('.ufield');
    if (!box) return;
    box.classList.toggle('is-invalid', !!msg);
    const s = box.querySelector('.err');
    if (s) s.textContent = msg || '';
  };

  // Format nomor Indonesia ke 62xxxxxxxx
  const normWa = (v) => {
    let d = v.replace(/[^\d+]/g, '').replace(/^\+/, '');
    if (d.startsWith('0')) d = '62' + d.slice(1);
    else if (d.startsWith('8')) d = '62' + d;
    return d;
  };

  form.addEventListener('input', (e) => { if (e.target.closest('.ufield')) fieldErr(e.target, ''); });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'programs') form.querySelector('.js-err-programs').textContent = '';
    if (e.target.name === 'times') form.querySelector('.js-err-times').textContent = '';
    if (e.target.name === 'consent') form.querySelector('.js-consent-err').textContent = '';
  });

  function validate() {
    let first = null;
    const bad = (el, msg) => { fieldErr(el, msg); first = first || el; };
    ['name', 'city', 'edu', 'exp', 'motivation'].forEach((n) => {
      const el = form.elements.namedItem(n);
      if (!el.value.trim()) bad(el, m('req'));
    });
    if (val('name') && val('name').length < 3) bad(form.elements.namedItem('name'), m('req'));
    const wa = normWa(val('wa'));
    if (!/^62\d{8,13}$/.test(wa)) bad(form.elements.namedItem('wa'), m('wa'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))) bad(form.elements.namedItem('email'), m('email'));
    if (val('link') && !/^https?:\/\/\S+\.\S+/i.test(val('link'))) bad(form.elements.namedItem('link'), m('link'));
    if (!checked('programs').length) { form.querySelector('.js-err-programs').textContent = m('pick'); first = first || form.querySelector('input[name="programs"]'); }
    if (!checked('times').length) { form.querySelector('.js-err-times').textContent = m('pick'); first = first || form.querySelector('input[name="times"]'); }
    if (!form.elements.namedItem('consent').checked) { form.querySelector('.js-consent-err').textContent = m('consent'); first = first || form.elements.namedItem('consent'); }
    if (first) first.focus();
    return !first;
  }

  const refCode = () => 'TR' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();

  async function send(rec) {
    const jobs = [];
    const crmOn = !!(C.crm && C.crm.url && C.crm.key && window.ELEVAREE_CRM);
    if (crmOn) {
      // 1) tabel khusus pelamar (tools/supabase-tutor.sql); 2) jika belum dibuat/gagal, cadangan: lead biasa bertanda 'tutor'
      const u = new URLSearchParams(location.search);
      const viaTable = fetch(C.crm.url.replace(/\/$/, '') + '/rest/v1/rpc/submit_tutor_application', {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.crm.key }, keepalive: true,
        body: JSON.stringify({
          p_application_id: rec.id, p_full_name: rec.name, p_whatsapp: rec.wa, p_email: rec.email, p_city: rec.city,
          p_education: rec.edu, p_major: rec.major, p_experience: rec.exp, p_certificate: rec.cert,
          p_programs: checked('programs'), p_times: checked('times'), p_motivation: rec.motivation, p_link: rec.link,
          p_heard_from: rec.from, p_lang: rec.lang, p_consent: true,
          p_utm_source: u.get('utm_source'), p_utm_medium: u.get('utm_medium'), p_utm_campaign: u.get('utm_campaign'),
        }),
      }).then(async (r) => r.ok && (await r.json()) === true).catch(() => false);
      jobs.push(viaTable.then((ok) => {
        if (ok) return;
        return window.ELEVAREE_CRM.send({
          name: rec.name, wa: rec.wa, email: rec.email, objective: 'Lamaran tutor: ' + rec.programs, intakeKey: 'tutor',
          intake: { applicationId: rec.id, status: rec.status, city: rec.city, education: rec.edu, major: rec.major, experience: rec.exp,
            certificate: rec.cert, programs: rec.programs, times: rec.times, motivation: rec.motivation, link: rec.link, from: rec.from, lang: rec.lang },
        }).then((ok2) => { if (!ok2) throw new Error('crm'); });
      }));
    }
    if (C.formEndpoint) {
      const body = new URLSearchParams({ ...rec, type: 'tutor' });
      jobs.push(fetch(C.formEndpoint, { method: 'POST', mode: 'no-cors', body }));
    }
    if (CR.crmWebhook) {
      // text/plain agar tidak memicu preflight CORS; Zapier/Make/n8n tetap bisa membaca JSON-nya
      jobs.push(fetch(CR.crmWebhook, {
        method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ ...rec, type: 'tutor-application', source: CR.crmSource || 'website-karir' }),
      }));
    }
    if (!jobs.length) { // mode demo
      try {
        const all = JSON.parse(localStorage.getItem('elv-applicants') || '[]');
        all.push(rec);
        localStorage.setItem('elv-applicants', JSON.stringify(all.slice(-50)));
      } catch (e) { /* abaikan */ }
      return;
    }
    await Promise.all(jobs);
  }

  let lastSent = 0;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements.namedItem('website').value) return; // jebakan bot
    if (!validate()) return;
    if (Date.now() - lastSent < 15000) { status.textContent = m('wait'); return; }
    const btn = form.querySelector('.k-submit');
    const rec = {
      id: refCode(), sentAt: new Date().toISOString(), status: 'Baru',
      name: val('name'), wa: normWa(val('wa')), email: val('email'), city: val('city'),
      edu: val('edu'), exp: val('exp'), cert: val('cert'), major: val('major'),
      programs: checked('programs').join(', '), times: checked('times').join(', '),
      motivation: val('motivation'), link: val('link'), from: val('source'), lang: lang(), page: location.pathname,
    };
    btn.disabled = true;
    status.textContent = m('sending');
    try {
      await send(rec);
      lastSent = Date.now();
      status.textContent = '';
      form.hidden = true;
      done.querySelector('.js-ref').textContent = rec.id;
      done.hidden = false;
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      status.textContent = m('fail');
      btn.disabled = false;
    }
  });

  // pesan status ikut berganti bahasa
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-lang]')) return;
    setTimeout(() => { form.querySelectorAll('.is-invalid .err').forEach((s) => { s.textContent = ''; }); status.textContent = ''; }, 0);
  });
})();
