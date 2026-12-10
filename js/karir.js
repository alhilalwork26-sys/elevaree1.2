/* Elevaree — lamaran tutor (lamar-tutor.html): formulir 3 langkah + unggah CV PDF.
   CV diunggah ke Supabase Storage (bucket "tutor-cv"), data masuk ke tabel tutor_applications lewat RPC
   submit_tutor_application (tools/supabase-tutor.sql). Cadangan: lead biasa (submit_lead) bertanda 'tutor'.
   Opsional: formEndpoint (Sheet "Pelamar Tutor") dan careers.crmWebhook (JSON).
   Tanpa CRM sama sekali = mode demo (data tersimpan di browser ini, CV tidak diunggah). */
(() => {
  const C = window.ELEVAREE || {};
  const CR = C.careers || {};
  const form = document.querySelector('.js-karir');
  if (!form) return;
  const $ = (s, el = form) => el.querySelector(s);
  const done = document.querySelector('.js-done');
  const status = $('.js-status');
  const MAX = 5 * 1024 * 1024;
  const BUCKET = 'tutor-cv';
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'id');
  const M = {
    req: { id: 'Wajib diisi.', en: 'Required.' },
    wa: { id: 'Nomor WhatsApp belum valid (contoh 0812xxxxxxxx).', en: 'Enter a valid WhatsApp number (e.g. 0812xxxxxxxx).' },
    email: { id: 'Email belum valid.', en: 'Enter a valid email.' },
    link: { id: 'Tautan harus diawali http:// atau https://', en: 'The link must start with http:// or https://' },
    pick: { id: 'Pilih minimal satu.', en: 'Pick at least one.' },
    consent: { id: 'Centang persetujuan agar lamaran bisa dikirim.', en: 'Please tick the consent box to submit.' },
    cvReq: { id: 'Unggah CV dalam format PDF.', en: 'Please upload your CV as a PDF.' },
    cvType: { id: 'File harus berformat PDF.', en: 'The file must be a PDF.' },
    cvSize: { id: 'Ukuran file maksimal 5 MB.', en: 'The file must be 5 MB or smaller.' },
    cvBad: { id: 'File ini bukan PDF yang valid.', en: 'This is not a valid PDF.' },
    sending: { id: 'Mengirim… jangan tutup halaman ini.', en: 'Sending… please keep this page open.' },
    upFail: { id: 'CV gagal diunggah. Periksa koneksi lalu coba lagi.', en: 'Could not upload the CV. Check your connection and try again.' },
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
    const s = $('.err', box);
    if (s) s.textContent = msg || '';
  };
  const normWa = (v) => {
    let d = v.replace(/[^\d+]/g, '').replace(/^\+/, '');
    if (d.startsWith('0')) d = '62' + d.slice(1);
    else if (d.startsWith('8')) d = '62' + d;
    return d;
  };

  /* ---------- Langkah ---------- */
  const panels = [...form.querySelectorAll('.k-panel')];
  const sts = [...document.querySelectorAll('.k-st')];
  const bar = document.querySelector('.js-bar');
  const back = $('.js-back'), next = $('.js-next'), submit = $('.js-submit');
  let step = 1;
  function show(n, scroll = true) {
    step = n;
    panels.forEach((p, i) => { p.hidden = i + 1 !== n; });
    sts.forEach((s, i) => { s.classList.toggle('is-active', i + 1 === n); s.classList.toggle('is-done', i + 1 < n); });
    if (bar) bar.style.width = ((n - 1) / (panels.length - 1)) * 100 + '%';
    back.hidden = n === 1;
    next.hidden = n === panels.length;
    submit.hidden = n !== panels.length;
    status.textContent = '';
    if (scroll) document.querySelector('.apply__card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const f = panels[n - 1].querySelector('input:not([type=checkbox]):not([type=file]), select, textarea');
    if (f && scroll) setTimeout(() => f.focus({ preventScroll: true }), 350);
  }

  /* ---------- Validasi per langkah ---------- */
  let cvFile = null;
  function validate(n) {
    let first = null;
    const bad = (el, msg) => { fieldErr(el, msg); first = first || el; };
    const need = (names) => names.forEach((nm) => { const el = form.elements.namedItem(nm); if (!el.value.trim()) bad(el, m('req')); });
    if (n === 1) {
      need(['name', 'city']);
      if (val('name') && val('name').length < 3) bad(form.elements.namedItem('name'), m('req'));
      if (!/^62\d{8,13}$/.test(normWa(val('wa')))) bad(form.elements.namedItem('wa'), m('wa'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))) bad(form.elements.namedItem('email'), m('email'));
    }
    if (n === 2) {
      need(['edu', 'exp']);
      if (!checked('programs').length) { $('.js-err-programs').textContent = m('pick'); first = first || $('input[name="programs"]'); }
      if (!checked('times').length) { $('.js-err-times').textContent = m('pick'); first = first || $('input[name="times"]'); }
    }
    if (n === 3) {
      if (!cvFile) { $('.js-err-cv').textContent = m('cvReq'); first = first || $('.js-cv'); }
      need(['motivation']);
      if (val('link') && !/^https?:\/\/\S+\.\S+/i.test(val('link'))) bad(form.elements.namedItem('link'), m('link'));
      if (!form.elements.namedItem('consent').checked) { $('.js-consent-err').textContent = m('consent'); first = first || form.elements.namedItem('consent'); }
    }
    if (first && first.focus) first.focus();
    return !first;
  }

  next.addEventListener('click', () => { if (validate(step)) show(step + 1); });
  back.addEventListener('click', () => show(step - 1));
  form.addEventListener('keydown', (e) => { // Enter di kolom isian = lanjut, bukan kirim
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && step < panels.length) { e.preventDefault(); next.click(); }
  });
  form.addEventListener('input', (e) => { if (e.target.closest('.ufield')) fieldErr(e.target, ''); });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'programs') $('.js-err-programs').textContent = '';
    if (e.target.name === 'times') $('.js-err-times').textContent = '';
    if (e.target.name === 'consent') $('.js-consent-err').textContent = '';
  });

  /* ---------- Unggah CV (PDF) ---------- */
  const input = $('.js-cv'), box = $('.js-file'), drop = $('.k-drop'), errCv = $('.js-err-cv');
  const fmtSize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  function clearFile() { cvFile = null; input.value = ''; box.hidden = true; drop.hidden = false; }
  async function setFile(f) {
    errCv.textContent = '';
    if (!f) return clearFile();
    if (!/\.pdf$/i.test(f.name) || (f.type && f.type !== 'application/pdf')) { errCv.textContent = m('cvType'); return clearFile(); }
    if (f.size > MAX) { errCv.textContent = m('cvSize'); return clearFile(); }
    if (f.size < 8) { errCv.textContent = m('cvBad'); return clearFile(); }
    // cek isi file: PDF asli selalu diawali "%PDF-"
    let head = '';
    try { head = await f.slice(0, 5).text(); } catch (e) { head = '%PDF-'; }
    if (head !== '%PDF-') { errCv.textContent = m('cvBad'); return clearFile(); }
    cvFile = f;
    $('.js-fname').textContent = f.name;
    $('.js-fsize').textContent = fmtSize(f.size);
    box.hidden = false;
    drop.hidden = true;
  }
  input.addEventListener('change', () => setFile(input.files[0]));
  $('.js-frm').addEventListener('click', () => { clearFile(); errCv.textContent = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) setFile(f); });

  /* ---------- Kirim ---------- */
  const refCode = () => 'TR' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
  const crmOn = () => !!(C.crm && C.crm.url && C.crm.key && window.ELEVAREE_CRM);
  const base = () => C.crm.url.replace(/\/$/, '');

  async function uploadCv(id) {
    const path = id + '.pdf';
    const r = await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, {
      method: 'POST', headers: { apikey: C.crm.key, 'Content-Type': 'application/pdf', 'x-upsert': 'false', 'cache-control': '3600' }, body: cvFile,
    });
    if (!r.ok) throw new Error('upload');
    return path;
  }

  async function send(rec) {
    const jobs = [];
    if (crmOn()) {
      const cvPath = await uploadCv(rec.id); // gagal unggah = kirim dibatalkan, pelamar bisa coba lagi
      rec.cvPath = cvPath;
      const u = new URLSearchParams(location.search);
      const viaTable = fetch(base() + '/rest/v1/rpc/submit_tutor_application', {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.crm.key }, keepalive: true,
        body: JSON.stringify({
          p_application_id: rec.id, p_full_name: rec.name, p_whatsapp: rec.wa, p_email: rec.email, p_city: rec.city,
          p_education: rec.edu, p_major: rec.major, p_experience: rec.exp, p_certificate: rec.cert,
          p_programs: checked('programs'), p_times: checked('times'), p_motivation: rec.motivation, p_link: rec.link,
          p_heard_from: rec.from, p_lang: rec.lang, p_consent: true, p_cv_path: cvPath,
          p_utm_source: u.get('utm_source'), p_utm_medium: u.get('utm_medium'), p_utm_campaign: u.get('utm_campaign'),
        }),
      }).then(async (r) => r.ok && (await r.json()) === true).catch(() => false);
      jobs.push(viaTable.then((ok) => {
        if (ok) return;
        return window.ELEVAREE_CRM.send({
          name: rec.name, wa: rec.wa, email: rec.email, objective: 'Lamaran tutor: ' + rec.programs, intakeKey: 'tutor',
          intake: { applicationId: rec.id, status: rec.status, city: rec.city, education: rec.edu, major: rec.major, experience: rec.exp,
            certificate: rec.cert, programs: rec.programs, times: rec.times, motivation: rec.motivation, link: rec.link, from: rec.from,
            lang: rec.lang, cvPath },
        }).then((ok2) => { if (!ok2) throw new Error('crm'); });
      }));
    }
    const plain = { ...rec, cv: cvFile ? cvFile.name : '' };
    if (C.formEndpoint) jobs.push(fetch(C.formEndpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ ...plain, type: 'tutor' }) }));
    if (CR.crmWebhook) {
      // text/plain agar tidak memicu preflight CORS; Zapier/Make/n8n tetap bisa membaca JSON-nya
      jobs.push(fetch(CR.crmWebhook, {
        method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ ...plain, type: 'tutor-application', source: CR.crmSource || 'website-karir' }),
      }));
    }
    if (!jobs.length) { // mode demo
      try {
        const all = JSON.parse(localStorage.getItem('elv-applicants') || '[]');
        all.push(plain);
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
    for (let n = 1; n <= panels.length; n++) if (!validate(n)) { show(n, false); validate(n); return; }
    if (Date.now() - lastSent < 15000) { status.textContent = m('wait'); return; }
    const rec = {
      id: refCode(), sentAt: new Date().toISOString(), status: 'Baru',
      name: val('name'), wa: normWa(val('wa')), email: val('email'), city: val('city'),
      edu: val('edu'), exp: val('exp'), cert: val('cert'), major: val('major'),
      programs: checked('programs').join(', '), times: checked('times').join(', '),
      motivation: val('motivation'), link: val('link'), from: val('source'), lang: lang(), page: location.pathname,
    };
    submit.disabled = true; back.disabled = true;
    status.textContent = m('sending');
    try {
      await send(rec);
      lastSent = Date.now();
      status.textContent = '';
      form.hidden = true;
      document.querySelector('.k-stepper').hidden = true;
      document.querySelector('.k-bar').hidden = true;
      $('.js-ref', done).textContent = rec.id;
      done.hidden = false;
      document.querySelector('.apply__card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      status.textContent = err && err.message === 'upload' ? m('upFail') : m('fail');
      submit.disabled = false; back.disabled = false;
    }
  });

  show(1, false);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-lang]')) return;
    setTimeout(() => { form.querySelectorAll('.is-invalid .err').forEach((s) => { s.textContent = ''; }); status.textContent = ''; }, 0);
  });
})();
