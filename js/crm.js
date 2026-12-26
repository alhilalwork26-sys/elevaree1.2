/* =========================================================
   KIRIM PENDAFTAR KE CRM (Supabase)
   Dipanggil dari formulir pendaftaran, kelas percobaan, dan tes level.
   Aman dipanggil kapan saja: kalau CRM belum diatur / gagal, tidak ada yang rusak
   dan pendaftar tetap lanjut seperti biasa (WhatsApp / Google Sheets).
   ========================================================= */
(function () {
  'use strict';
  var C = (window.ELEVAREE || {}).crm || {};

  function utm() {
    var p = new URLSearchParams(location.search), s = window.sessionStorage, out = {};
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
      var v = p.get(k);
      try { if (v) s.setItem('elv-' + k, v); else v = s.getItem('elv-' + k); } catch (e) { /* abaikan */ }
      out[k] = v || null;
    });
    return out;
  }

  /**
   * lead = { name, wa, email, objective, intakeKey, intake }
   * intake dikelompokkan per formulir (mis. 'order', 'trial', 'level') supaya kiriman
   * beruntun dari orang yang sama digabung di CRM, bukan saling menimpa.
   */
  var QKEY = 'elv-crm-queue';
  function readQ() { try { return JSON.parse(window.localStorage.getItem(QKEY) || '[]'); } catch (e) { return []; } }
  function writeQ(q) { try { window.localStorage.setItem(QKEY, JSON.stringify(q.slice(-20))); } catch (e) { /* abaikan */ } }

  // Satu kali kirim. Mengembalikan true bila berhasil, 'drop' bila ditolak server karena isian (percuma diulang), false bila gagal jaringan.
  function post(body) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
    return fetch(C.url.replace(/\/$/, '') + '/rest/v1/rpc/submit_lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: C.key },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined,
      keepalive: true,
    }).then(function (r) { return r.ok ? true : (r.status >= 400 && r.status < 500 ? 'drop' : false); })
      .catch(function () { return false; })
      .then(function (ok) { if (timer) clearTimeout(timer); return ok; });
  }

  // Kiriman yang gagal disimpan di browser dan dicoba lagi di setiap halaman yang dibuka (maksimal 20 antrean).
  function flush() {
    if (!C.url || !C.key) return;
    var q = readQ();
    if (!q.length) return;
    writeQ([]);
    q.reduce(function (p, body) {
      return p.then(function () { return post(body).then(function (ok) { if (ok === false) writeQ(readQ().concat([body])); }); });
    }, Promise.resolve());
  }

  /**
   * lead = { name, wa, email, objective, intakeKey, intake }
   * intake dikelompokkan per formulir (mis. 'order', 'trial', 'level') supaya kiriman
   * beruntun dari orang yang sama digabung di CRM, bukan saling menimpa.
   * Bila gagal (jaringan putus, server sibuk) otomatis dicoba sekali lagi, lalu disimpan untuk dicoba di kunjungan berikutnya.
   */
  window.ELEVAREE_CRM = {
    // Apakah nomor ini sudah pernah mendaftar kelas percobaan sebelum tanggal `before`? Hanya true bila server menjawab true;
    // jaringan putus atau fungsi belum dipasang = false (jangan menghalangi pendaftar yang sah).
    trialJoined: function (wa, before) {
      if (!C.url || !C.key || !wa) return Promise.resolve(false);
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
      return fetch(C.url.replace(/\/$/, '') + '/rest/v1/rpc/trial_already_joined', {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.key },
        body: JSON.stringify({ p_whatsapp: wa, p_before: before || null }), signal: ctrl ? ctrl.signal : undefined,
      }).then(function (r) { return r.ok ? r.json() : false; }).then(function (v) { return v === true; })
        .catch(function () { return false; })
        .then(function (v) { if (timer) clearTimeout(timer); return v; });
    },
    send: function (lead) {
      if (!C.url || !C.key || !lead || !lead.name || !lead.wa) return Promise.resolve(false);
      var u = utm(), intake = {};
      intake[lead.intakeKey || 'form'] = lead.intake || {};
      intake.page = location.pathname;
      var body = {
        p_full_name: lead.name, p_whatsapp: lead.wa, p_email: lead.email || null,
        p_objective: lead.objective || null, p_consent: true,
        p_utm_source: u.utm_source, p_utm_medium: u.utm_medium, p_utm_campaign: u.utm_campaign,
        p_intake: intake,
      };
      return post(body).then(function (ok) {
        if (ok !== false) return ok === true;
        return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return post(body); }).then(function (ok2) {
          if (ok2 === false) writeQ(readQ().concat([body]));
          return ok2 === true;
        });
      });
    },
  };
  if (document.readyState === 'complete') setTimeout(flush, 1500);
  else window.addEventListener('load', function () { setTimeout(flush, 1500); });
})();
