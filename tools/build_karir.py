"""
Halaman Karir: karir.html (info) dan lamar-tutor.html (formulir bertahap + unggah CV PDF). Dipanggil dari build_pages.py.
Form dikirim ke CRM lewat js/karir.js (lihat `careers` di js/config.js).
"""
from build_programs import tx, esc, ARROW, SEP, CHECK


def page_karir(head, nav, tail, build, crumbs):
    def fld(name, label, typ="text", req=False, ac=""):
        r = " required" if req else ""
        a = f' autocomplete="{ac}"' if ac else ""
        opt = "" if req else " " + tx("em", ("(opsional)", "(optional)"))
        return (f'<div class="ufield"><input id="k-{name}" name="{name}" type="{typ}" placeholder=" " maxlength="200"{r}{a} />'
                f'<label for="k-{name}">{tx("span", label)}{opt}</label><small class="err" aria-live="polite"></small></div>')

    def sel(name, label, opts, req=True):
        o = "".join(f'<option value="{v}"' + (f' data-en="{esc(en)}"' if en else "") + f'>{esc(idn)}</option>' for v, idn, en in opts)
        r = " required" if req else ""
        return (f'<div class="ufield ufield--sel"><select id="k-{name}" name="{name}" aria-label="{esc(label[0])}"{r}>'
                f'<option value="" data-en="{esc(label[1])}">{esc(label[0])}</option>{o}</select><small class="err" aria-live="polite"></small></div>')

    def chips(name, items):
        return "".join(
            f'<label class="k-chip"><input type="checkbox" name="{name}" value="{v}" /><span>{tx("span", t)}</span></label>'
            for v, t in items)

    progs = [("kids", ("English for Kids", "English for Kids")), ("teens", ("English for Teens", "English for Teens")),
             ("general", ("General English", "General English")), ("pte", ("PTE for WHV", "PTE for WHV")),
             ("business", ("Business English", "Business English"))]
    times = [("pagi", ("Pagi", "Morning")), ("siang", ("Siang", "Midday")), ("sore", ("Sore", "Afternoon")), ("malam", ("Malam", "Evening"))]

    perks = [
        (("Mengajar dari mana saja", "Teach from anywhere"), ("Semua kelas online lewat video call. Cukup laptop, internet stabil, dan ruang yang tenang.", "All classes run online over video call. All you need is a laptop, stable internet, and a quiet space.")),
        (("Kelas kecil", "Small classes"), ("Kelompok kecil agar setiap peserta kebagian waktu bicara, dan kamu bisa mengenal murid satu per satu.", "Small groups so every learner gets speaking time, and you get to know each student.")),
        (("Materi & dukungan siap", "Materials and support"), ("Kurikulum, tes penempatan, dan laporan kemajuan sudah tersedia. Kamu fokus mengajar.", "Curriculum, placement test, and progress reports are ready. You focus on teaching.")),
        (("Jadwal fleksibel", "Flexible schedule"), ("Pilih jam yang cocok: pagi, siang, sore, atau malam. Kelas berjalan Senin–Jumat per gelombang.", "Choose the hours that suit you: morning, midday, afternoon, or evening. Classes run Monday–Friday per batch.")),
    ]
    perks_html = "".join(
        f'<article class="pd-fit__card" data-reveal style="--delay:{i * .08:.2f}s"><span class="pd-fit__num">0{i + 1}</span>{tx("h3", t)}{tx("p", d)}</article>'
        for i, (t, d) in enumerate(perks))
    steps = [
        (("Kirim lamaran", "Send your application"), ("Isi form di bawah. Cukup 5 menit.", "Fill in the form below. It takes about 5 minutes.")),
        (("Seleksi berkas", "Application review"), ("Tim kami memeriksa latar belakang dan kecocokan program.", "Our team reviews your background and programme fit.")),
        (("Demo mengajar", "Teaching demo"), ("Mengajar singkat lewat video call dengan tim Elevaree.", "A short teaching demo over video call with the Elevaree team.")),
        (("Bergabung", "Join us"), ("Orientasi singkat, lalu kamu siap mengajar di gelombang berikutnya.", "A short orientation, then you're ready to teach in the next batch.")),
    ]
    steps_html = "".join(
        f'<li class="k-step" data-reveal style="--delay:{i * .07:.2f}s"><span class="k-step__n">{i + 1}</span><div>{tx("h3", t)}{tx("p", d)}</div></li>'
        for i, (t, d) in enumerate(steps))

    edu = [("sma", "SMA / SMK", "High school"), ("d3", "Diploma (D3)", "Diploma"), ("s1", "Sarjana (S1)", "Bachelor's"), ("s2", "Magister (S2) atau lebih", "Master's or higher")]
    exp = [("0", "Belum ada pengalaman", "No experience yet"), ("1", "Kurang dari 1 tahun", "Under 1 year"), ("2", "1–3 tahun", "1–3 years"), ("4", "Lebih dari 3 tahun", "Over 3 years")]
    src = [("instagram", "Instagram", ""), ("tiktok", "TikTok", ""), ("linkedin", "LinkedIn", ""), ("teman", "Teman / kenalan", "Friend / acquaintance"), ("lainnya", "Lainnya", "Other")]

    scribble = ('<svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true">'
                '<path d="M3 15 C 50 4, 110 4, 217 12 M 20 20 C 80 13, 140 14, 200 18"/></svg>')
    main = f"""  <main class="karir-page">
    <section class="hero">
      <div class="container">
        {crumbs(("Karir", "Careers"))}
        <div class="hero__panel">
          <div class="hero__copy">
            {tx("p", ("Karir · Tutor Elevaree", "Careers · Elevaree Tutor"), "eyebrow fade-in", ' style="--d:.1s"')}
            <h1 class="hero__title">
              <span class="line">{tx("span", ("Ajar Bahasa Inggris,", "Teach English,"))}</span>
              <span class="line"><span><em class="scribble">{tx("span", ("Dampingi Mereka", "Help Learners"))}{scribble}</em></span></span>
              <span class="line">{tx("span", ("Berani Bicara", "Speak Up"))}</span>
            </h1>
            {tx("p", ("Elevaree mencari tutor bahasa Inggris untuk anak, remaja, dewasa, calon peserta WHV Australia, dan pekerja. Mengajar online, kelas kecil, dan materi sudah siap.", "Elevaree is looking for English tutors for kids, teens, adults, Australia WHV applicants, and professionals. Teach online, in small classes, with materials ready."), "hero__lead fade-in", ' style="--d:.7s"')}
            <div class="hero__actions fade-in" style="--d:.85s">
              <a href="lamar-tutor.html" class="btn btn--maroon">{tx("span", ("Lamar jadi tutor", "Apply as a tutor"))}{ARROW}</a>
              <a href="tentang.html" class="link-arrow" data-en="About Elevaree">Tentang Elevaree</a>
            </div>
          </div>
          <div class="hero__collage">
            <div class="tile tile--lilac tile--a" data-depth="10"><img src="assets/img/guru-1.png" alt="Tutor Elevaree" /></div>
            <div class="tile tile--lime tile--b" data-depth="16"><img src="assets/img/kids-duo.png" alt="Murid Elevaree" /></div>
            <span class="rec-dot" data-depth="22" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="head-split">
          {tx("p", ("Kenapa Elevaree", "Why Elevaree"), "eyebrow", " data-reveal")}
          {tx("h2", ("Mengajar dengan<br/>Dukungan Penuh", "Teach with<br/>Full Support"), "h2", ' data-reveal style="--delay:.06s"', raw=True)}
        </div>
        <div class="pd-fit">{perks_html}</div>
      </div>
    </section>

    <section class="section section--soft">
      <div class="container">
        <div class="head-split">
          {tx("p", ("Proses seleksi", "Selection process"), "eyebrow", " data-reveal")}
          {tx("h2", ("Empat Langkah<br/>Menjadi Tutor", "Four Steps to<br/>Become a Tutor"), "h2", ' data-reveal style="--delay:.06s"', raw=True)}
        </div>
        <ol class="k-steps">{steps_html}</ol>
      </div>
    </section>

    <section class="cta-wrap" id="lamar">
      <div class="container">
        <div class="cta" data-reveal>
          <div>
            {tx("p", ("Bergabung", "Join us"), "cta__eyebrow")}
            {tx("h2", ("Siap mengajar<br/>bersama Elevaree?", "Ready to teach<br/>with Elevaree?"), "cta__title", raw=True)}
            {tx("p", ("Pengisian lamaran hanya sekitar 5 menit. Siapkan CV dalam format PDF.", "The application takes about 5 minutes. Have your CV ready as a PDF."), "cta__text")}
          </div>
          <a href="lamar-tutor.html" class="btn btn--butter">{tx("span", ("Lamar sekarang", "Apply now"))}{ARROW}</a>
        </div>
      </div>
    </section>
  </main>

"""
    build("karir.html",
          ("Karir Tutor — Elevaree Academy", "Tutor Careers — Elevaree Academy"),
          ("Lowongan tutor bahasa Inggris online di Elevaree Academy. Lamar dan bergabung mengajar anak, remaja, dewasa, WHV, dan pekerja.",
           "Online English tutor openings at Elevaree Academy. Apply to teach kids, teens, adults, WHV applicants, and professionals."),
          "page-karir", main, head, nav, tail)

    page_lamar(head, nav, tail, build, fld, sel, chips, progs, times, edu, exp, src)


def page_lamar(head, nav, tail, build, fld, sel, chips, progs, times, edu, exp, src):
    """lamar-tutor.html — formulir lamaran bertahap (3 langkah) + unggah CV PDF."""
    crumb = (f'<nav class="crumbs fade-in" style="--d:.05s" aria-label="Breadcrumb">'
             f'<a href="index.html" data-en="Home">Beranda</a>{SEP}<a href="karir.html" data-en="Careers">Karir</a>{SEP}'
             + tx("b", ("Lamar jadi tutor", "Apply as a tutor"), extra=' aria-current="page"') + '</nav>')

    steps = [("Data diri", "Your details"), ("Latar belakang", "Background"), ("Dokumen & kirim", "Documents & submit")]
    stepper = "".join(
        f'<li class="k-st" data-st="{i + 1}"><span class="k-st__n">{i + 1}</span>{tx("span", t, "k-st__t")}</li>'
        for i, t in enumerate(steps))

    prepare = [
        (("CV dalam format PDF", "Your CV as a PDF"), ("Maksimal 5 MB. Hanya file PDF yang diterima.", "Max 5 MB. Only PDF files are accepted.")),
        (("Sertifikat bahasa Inggris", "English certificate"), ("Jika ada (IELTS, TOEFL, PTE, dll). Boleh disebut skornya saja.", "If you have one (IELTS, TOEFL, PTE, etc.). Just the score is fine.")),
        (("Jam mengajar", "Teaching hours"), ("Pikirkan jam yang konsisten tersedia tiap hari kerja.", "Think of the hours you can consistently offer on weekdays.")),
    ]
    prep_html = "".join(f'<li>{CHECK}<div>{tx("b", t)}{tx("span", d)}</div></li>' for t, d in prepare)

    consent = tx("span", ("Saya menyatakan data yang saya isi benar, dan setuju Elevaree menyimpan data serta CV saya untuk proses seleksi tutor dan menghubungi saya lewat WhatsApp atau email.",
                          "I confirm the information is accurate, and agree that Elevaree may store my details and CV for the tutor selection process and contact me via WhatsApp or email."))
    privacy = tx("span", ("Kebijakan Privasi", "Privacy Policy"))

    form = f"""
          <form class="k-form js-karir" novalidate autocomplete="on">
            <div class="k-hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>

            <section class="k-panel" data-panel="1">
              <header class="k-panel__head">{tx("h2", ("Data diri", "Your details"))}{tx("p", ("Kontak yang bisa kami hubungi untuk proses seleksi.", "Contact details we can use during the selection process."))}</header>
              <div class="urow">{fld("name", ("Nama lengkap", "Full name"), req=True, ac="name")}{fld("wa", ("Nomor WhatsApp", "WhatsApp number"), "tel", True, "tel")}</div>
              <div class="urow">{fld("email", ("Email", "Email"), "email", True, "email")}{fld("city", ("Kota domisili", "City"), req=True, ac="address-level2")}</div>
            </section>

            <section class="k-panel" data-panel="2" hidden>
              <header class="k-panel__head">{tx("h2", ("Latar belakang & program", "Background & programmes"))}{tx("p", ("Ceritakan pendidikan, pengalaman, dan kelas yang ingin kamu ajar.", "Tell us about your education, experience, and the classes you'd like to teach."))}</header>
              <div class="urow">{sel("edu", ("Pendidikan terakhir", "Highest education"), edu)}{sel("exp", ("Pengalaman mengajar", "Teaching experience"), exp)}</div>
              <div class="urow">{fld("major", ("Jurusan / bidang", "Major / field"))}{fld("cert", ("Sertifikat / skor bahasa Inggris", "English certificate / score"))}</div>
              <fieldset class="k-group"><legend>{tx("span", ("Program yang ingin diajar", "Programmes you'd like to teach"))}</legend><div class="k-chips">{chips("programs", progs)}</div><small class="err js-err-programs" aria-live="polite"></small></fieldset>
              <fieldset class="k-group"><legend>{tx("span", ("Waktu mengajar yang tersedia", "Available teaching times"))}</legend><div class="k-chips">{chips("times", times)}</div><small class="err js-err-times" aria-live="polite"></small></fieldset>
            </section>

            <section class="k-panel" data-panel="3" hidden>
              <header class="k-panel__head">{tx("h2", ("Dokumen & pengiriman", "Documents & submit"))}{tx("p", ("Unggah CV (PDF) dan ceritakan motivasimu.", "Upload your CV (PDF) and tell us your motivation."))}</header>
              <div class="k-up">
                <input class="k-up__input js-cv" id="k-cv" name="cv" type="file" accept="application/pdf,.pdf" />
                <label class="k-drop" for="k-cv">
                  <span class="k-drop__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg></span>
                  <span class="k-drop__t">{tx("b", ("Tarik file CV ke sini", "Drag your CV here"))}{tx("span", ("atau klik untuk memilih · hanya PDF, maks. 5 MB", "or click to browse · PDF only, max 5 MB"))}</span>
                </label>
                <div class="k-file js-file" hidden>
                  <span class="k-file__ico" aria-hidden="true">PDF</span>
                  <span class="k-file__meta"><b class="js-fname"></b><small class="js-fsize"></small></span>
                  <button type="button" class="k-file__rm js-frm" aria-label="Hapus file"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
                </div>
                <small class="err js-err-cv" aria-live="polite"></small>
              </div>
              <div class="ufield"><textarea id="k-motivation" name="motivation" rows="4" placeholder=" " maxlength="900" required></textarea><label for="k-motivation">{tx("span", ("Kenapa ingin mengajar di Elevaree?", "Why do you want to teach at Elevaree?"))}</label><small class="err" aria-live="polite"></small></div>
              <div class="urow">{fld("link", ("Tautan video perkenalan / portofolio", "Intro video / portfolio link"), "url")}{sel("source", ("Tahu lowongan dari mana?", "How did you find us?"), src, req=False)}</div>
              <label class="lv-consent"><input type="checkbox" name="consent" /><span>{consent} <a href="kebijakan-privasi.html" target="_blank" rel="noopener">{privacy}</a></span></label>
              <small class="err js-consent-err" aria-live="polite"></small>
            </section>

            <div class="k-actions">
              <button type="button" class="btn btn--ghost k-back js-back" hidden>{tx("span", ("Kembali", "Back"))}</button>
              <button type="button" class="btn btn--maroon k-next js-next">{tx("span", ("Lanjut", "Next"))}{ARROW}</button>
              <button type="submit" class="btn btn--maroon k-submit js-submit" hidden>{tx("span", ("Kirim lamaran", "Submit application"))}{ARROW}</button>
            </div>
            <p class="k-status js-status" role="status" aria-live="polite"></p>
          </form>
          <div class="k-done js-done" hidden>
            <span class="k-done__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
            {tx("h2", ("Lamaran terkirim. Terima kasih!", "Application sent. Thank you!"))}
            {tx("p", ("Tim Elevaree akan menghubungi lewat WhatsApp atau email dalam beberapa hari kerja jika profilmu cocok.", "The Elevaree team will contact you via WhatsApp or email within a few working days if your profile is a match."))}
            <p class="k-done__ref">{tx("span", ("Kode lamaran:", "Application code:"))} <b class="js-ref"></b></p>
            <a href="index.html" class="btn btn--maroon">{tx("span", ("Kembali ke beranda", "Back to home"))}{ARROW}</a>
          </div>"""

    main = f"""  <main class="apply-page">
    <section class="apply">
      <div class="container">
        {crumb}
        <header class="apply__head">
          {tx("p", ("Lamaran tutor", "Tutor application"), "eyebrow fade-in", ' style="--d:.1s"')}
          <h1 class="apply__title fade-in" style="--d:.2s">{tx("span", ("Lamar Jadi Tutor Elevaree", "Apply to Be an Elevaree Tutor"))}</h1>
          {tx("p", ("Tiga langkah singkat. Tim kami membaca setiap lamaran.", "Three short steps. Our team reads every application."), "apply__lead fade-in", ' style="--d:.3s"')}
        </header>
        <div class="apply__grid">
          <aside class="apply__side">
            <h3>{tx("span", ("Siapkan dulu", "Have ready"))}</h3>
            <ul class="apply__prep">{prep_html}</ul>
            <p class="apply__sec">{tx("span", ("Data dan CV-mu hanya dipakai untuk seleksi tutor dan tidak dibagikan ke pihak lain.", "Your details and CV are used only for tutor selection and are not shared with others."))}</p>
          </aside>
          <div class="apply__card">
            <ol class="k-stepper" aria-label="Langkah">{stepper}</ol>
            <div class="k-bar" aria-hidden="true"><i class="js-bar"></i></div>
            {form}
          </div>
        </div>
      </div>
    </section>
  </main>

"""
    tail2 = tail.replace('  <script src="js/main.js"></script>', '  <script src="js/main.js"></script>\n  <script src="js/karir.js"></script>', 1)
    build("lamar-tutor.html",
          ("Lamar Jadi Tutor — Elevaree Academy", "Apply as a Tutor — Elevaree Academy"),
          ("Formulir lamaran tutor bahasa Inggris Elevaree Academy. Isi data dan unggah CV (PDF).",
           "Elevaree Academy English tutor application form. Fill in your details and upload your CV (PDF)."),
          "page-apply", main, head, nav, tail2)
