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
  window.ELEVAREE_CRM = {
    send: function (lead) {
      if (!C.url || !C.key || !lead || !lead.name || !lead.wa) return Promise.resolve(false);
      var u = utm(), intake = {};
      intake[lead.intakeKey || 'form'] = lead.intake || {};
      intake.page = location.pathname;
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
      return fetch(C.url.replace(/\/$/, '') + '/rest/v1/rpc/submit_lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: C.key },
        body: JSON.stringify({
          p_full_name: lead.name, p_whatsapp: lead.wa, p_email: lead.email || null,
          p_objective: lead.objective || null, p_consent: true,
          p_utm_source: u.utm_source, p_utm_medium: u.utm_medium, p_utm_campaign: u.utm_campaign,
          p_intake: intake,
        }),
        signal: ctrl ? ctrl.signal : undefined,
        keepalive: true,
      }).then(function (r) { return r.ok; }).catch(function () { return false; })
        .then(function (ok) { if (timer) clearTimeout(timer); return ok; });
    },
  };
})();
