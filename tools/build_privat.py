"""
Halaman Kelas Privat: privat-kids.html (dimulai dari English for Kids; program lain menyusul).
Dipanggil dari build_pages.py. Harga sengaja tidak ditulis: dibahas admin lewat WhatsApp.
"""
from build_programs import tx, esc, ARROW, SEP, CHECK, WA_ICO


def page_privat(head, nav, tail, build, crumbs):
    scribble = ('<svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true">'
                '<path d="M3 15 C 50 4, 110 4, 217 12 M 20 20 C 80 13, 140 14, 200 18"/></svg>')

    why = [
        (("Perhatian penuh, 100% untuk si kecil", "Full attention, 100% on your child"),
         ("Satu tutor hanya untuk satu anak. Setiap pertanyaan dijawab, setiap kemajuan terlihat, dan tidak ada yang tertinggal.", "One tutor for one child. Every question gets answered, every step forward is seen, and nobody gets left behind.")),
        (("Jadwal ikut ritme keluarga", "A schedule that fits your family"),
         ("Pilih hari dan jam yang pas dengan sekolah dan kegiatan si kecil. Kami atur bersama, bukan sebaliknya.", "Pick days and times that fit school and activities. We plan it together, not the other way round.")),
        (("Materi dibuat untuk dia", "Lessons made for them"),
         ("Dari level, minat, sampai tujuannya. Suka dinosaurus atau sepak bola? Bisa jadi bahan belajar yang seru.", "From level and interests to goals. Into dinosaurs or football? That can become a fun lesson.")),
        (("Berani salah, jadi berani bicara", "Safe to make mistakes, so brave to speak"),
         ("Tanpa rasa malu di depan teman, anak lebih cepat percaya diri mengucapkan bahasa Inggris dengan suaranya sendiri.", "With no friends watching, kids gain confidence faster in saying English out loud, in their own voice.")),
    ]
    why_html = "".join(
        f'<article class="pd-fit__card" data-reveal style="--delay:{i * .08:.2f}s"><span class="pd-fit__num">0{i + 1}</span>{tx("h3", t)}{tx("p", d)}</article>'
        for i, (t, d) in enumerate(why))

    fit = [
        ("Si kecil pendiam atau malu bicara di kelas ramai", "Your child is quiet or shy in a big class"),
        ("Ingin mengejar materi sekolah atau naik level lebih cepat", "You want to catch up on school English or level up faster"),
        ("Sedang bersiap tampil: lomba, presentasi, atau Show Day", "Preparing to perform: a contest, a presentation, or a show"),
        ("Jadwal keluarga padat dan susah cocok dengan kelas kelompok", "A busy family schedule that rarely fits group classes"),
    ]
    fit_html = "".join(f'<li data-reveal style="--delay:{i * .06:.2f}s"><span class="pd-out__dot">{CHECK}</span>{tx("span", (a, b))}</li>' for i, (a, b) in enumerate(fit))

    steps = [
        (("Isi form singkat", "Fill in a short form"), ("Ceritakan usia, level, dan tujuan si kecil. Cukup 2 menit.", "Tell us your child's age, level, and goals. It takes 2 minutes.")),
        (("Admin menghubungi kamu", "Our admin contacts you"), ("Lewat WhatsApp, kami bahas kebutuhan, biaya, dan jadwal yang tersedia.", "On WhatsApp we discuss needs, fees, and available schedules.")),
        (("Cocokkan tutor", "Match a tutor"), ("Kami pilihkan tutor yang cocok dengan usia dan gaya belajar si kecil.", "We pick a tutor who suits your child's age and learning style.")),
        (("Mulai kelas pertama", "Start the first class"), ("Live lewat video call dari rumah. Si kecil belajar, kamu tenang.", "Live over video call from home. They learn, you relax.")),
    ]
    steps_html = "".join(
        f'<li class="k-step" data-reveal style="--delay:{i * .07:.2f}s"><span class="k-step__n">{i + 1}</span><div>{tx("h3", t)}{tx("p", d)}</div></li>'
        for i, (t, d) in enumerate(steps))

    faq = [
        (("Berapa biayanya?", "How much does it cost?"),
         ("Biaya disesuaikan dengan jumlah sesi dan jadwal yang kamu pilih. Admin kami akan mengirim rinciannya lewat WhatsApp setelah kamu mengisi form, tanpa kewajiban apa pun.",
          "The fee depends on the number of sessions and the schedule you choose. Our admin sends the details on WhatsApp after you fill in the form, with no obligation.")),
        (("Anak saya usia berapa yang cocok?", "What age is it for?"),
         ("Kelas privat English for Kids untuk anak usia 7–12 tahun. Untuk usia 4–6 tahun, ada program Pre School yang segera hadir.",
          "Private English for Kids is for ages 7–12. For ages 4–6, our Pre School programme is coming soon.")),
        (("Belajarnya lewat apa dan di mana?", "How and where do classes run?"),
         ("Semua kelas live online lewat video call, jadi cukup dari rumah dengan laptop atau tablet dan internet yang stabil.",
          "All classes run live online over video call, so a laptop or tablet and a steady internet connection from home is enough.")),
        (("Bisa ganti jadwal kalau ada halangan?", "Can we reschedule?"),
         ("Bisa dibicarakan dengan admin. Aturan pergantian jadwal kami jelaskan sebelum kelas dimulai supaya semuanya jelas sejak awal.",
          "Yes, talk to our admin. We explain the rescheduling rules before classes start so everything is clear from the beginning.")),
    ]
    faq_html = "".join(
        f'<div class="faq__item{" is-open" if i == 0 else ""}" data-reveal style="--delay:{i * .04:.2f}s">'
        f'<button class="faq__q" aria-expanded="{"true" if i == 0 else "false"}"><span class="faq__n">({i + 1:02d})</span>{tx("span", q)}<i class="faq__icon"></i></button>'
        f'<div class="faq__a"><div>{tx("p", a)}</div></div></div>'
        for i, (q, a) in enumerate(faq))

    inc = [
        ('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10.5 5-3v9l-5-3"/>', ("Kelas live lewat video call", "Live class over video call")),
        ('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.5a6.5 6.5 0 0 1 3 5.5"/>', ("1 murid, 1 tutor", "1 learner, 1 tutor")),
        ('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', ("Jadwal fleksibel, disepakati bersama", "Flexible schedule, agreed together")),
        ('<path d="m5 12 4.5 4.5L19 7"/>', ("Materi sesuai level dan minat", "Lessons matched to level and interests")),
    ]
    includes = "".join(f'<li style="--i:{i}"><svg viewBox="0 0 24 24">{svg}</svg>{tx("span", t)}</li>' for i, (svg, t) in enumerate(inc))

    reg = "daftar.html?paket=privat&amp;program=kids"
    main = f"""  <main class="privat-page">
    <section class="hero">
      <div class="container">
        <nav class="crumbs fade-in" style="--d:.05s" aria-label="Breadcrumb">
          <a href="index.html" data-en="Home">Beranda</a>{SEP}<a href="english-for-kids.html">English for Kids</a>{SEP}{tx("b", ("Kelas Privat", "Private Class"), extra=' aria-current="page"')}
        </nav>
        <div class="hero__panel">
          <div class="hero__copy">
            {tx("p", ("English for Kids · Kelas Privat", "English for Kids · Private Class"), "eyebrow fade-in", ' style="--d:.1s"')}
            <h1 class="hero__title">
              <span class="line">{tx("span", ("Satu Anak, Satu Tutor,", "One Child, One Tutor,"))}</span>
              <span class="line"><span><em class="scribble">{tx("span", ("Berani Bicara", "Speaking Up"))}{scribble}</em></span></span>
              <span class="line">{tx("span", ("Lebih Cepat", "Even Faster"))}</span>
            </h1>
            {tx("p", ("Setiap anak punya ritme belajarnya sendiri. Di kelas privat, tutor Elevaree mendampingi si kecil sepenuhnya: pelan saat perlu, cepat saat ia siap, dan selalu seru.", "Every child learns at their own pace. In a private class, an Elevaree tutor stays fully with your child: slow when needed, quick when they're ready, and always fun."), "hero__lead fade-in", ' style="--d:.7s"')}
            <div class="hero__actions fade-in" style="--d:.85s">
              <a href="{reg}" class="btn btn--maroon">{tx("span", ("Daftar kelas privat", "Book a private class"))}{ARROW}</a>
              <a href="#kontak" data-wa="privat" class="btn btn--light">{WA_ICO}{tx("span", ("Tanya admin via WhatsApp", "Ask our admin on WhatsApp"))}</a>
            </div>
          </div>
          <div class="hero__collage hero__collage--team">
            <img class="team-art team-art--kid" src="assets/img/privat-kids-hero.webp" alt="Anak perempuan belajar bahasa Inggris lewat video call dengan tutornya" width="1400" height="896" fetchpriority="high" />
          </div>
        </div>
      </div>
    </section>

    <div class="container pd-body">
      <div class="pd-main">
        <section class="pd-sec" id="alasan">
          {tx("h2", ("Belajar yang Dibuat Khusus untuk Dia", "Learning Made Just for Them"), "pd-h", " data-reveal")}
          <div class="pd-fit pd-fit--two">{why_html}</div>
        </section>

        <section class="pd-sec" id="cocok">
          {tx("h2", ("Kenali Si Kecil di Daftar Ini?", "Does This Sound Like Your Child?"), "pd-h", " data-reveal")}
          <ul class="pd-checks">{fit_html}</ul>
        </section>

        <section class="pd-sec" id="cara">
          {tx("h2", ("Empat Langkah Menuju Kelas Pertama", "Four Steps to the First Class"), "pd-h", " data-reveal")}
          <ol class="k-steps k-steps--two">{steps_html}</ol>
        </section>

        <section class="pd-sec" id="faq">
          {tx("h2", ("Yang Sering Ditanyakan", "Frequently Asked"), "pd-h", " data-reveal")}
          <div class="faq">{faq_html}</div>
        </section>
      </div>

      <aside class="buy" aria-label="Pendaftaran Kelas Privat English for Kids">
        <div class="buy__media bg-mustard">
          <img src="assets/img/prog-kids.webp" alt="" />
          <span class="buy__live"><i></i>{tx("span", ("Kelas privat", "Private class"))}</span>
        </div>
        <div class="buy__price">
          {tx("p", ("Harga kelas privat", "Private class price"), "buy__from")}
          <p class="buy__amount"><b>Rpxxxx</b></p>
          <p class="buy__next"><i></i>{tx("span", ("Biaya dibahas bersama admin sesuai jadwalmu", "The fee is discussed with our admin based on your schedule"))}</p>
        </div>
        <a href="{reg}" class="btn btn--maroon buy__main">{tx("span", ("Daftar sekarang", "Register now"))}{ARROW}</a>
        <div class="buy__row">
          <a href="#kontak" data-wa="privat" class="btn btn--outline btn--sm">{tx("span", ("Tanya admin", "Ask admin"))}</a>
          <button type="button" class="btn btn--outline btn--sm js-share"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>{tx("span", ("Bagikan", "Share"))}</button>
        </div>
        {tx("p", ("Kelas ini termasuk", "This class includes"), "buy__title")}
        <ul class="buy__list">{includes}</ul>
      </aside>
    </div>

    <section class="cta-wrap">
      <div class="container">
        <div class="cta" data-reveal>
          <div>
            {tx("p", ("Siap mulai?", "Ready to start?"), "cta__eyebrow")}
            {tx("h2", ("Beri si kecil perhatian<br/>penuh yang ia butuhkan", "Give your child the<br/>full attention they need"), "cta__title", raw=True)}
            {tx("p", ("Isi form singkat, dan admin kami akan menghubungi kamu lewat WhatsApp untuk membahas biaya dan jadwal.", "Fill in a short form and our admin will contact you on WhatsApp to discuss the fee and schedule."), "cta__text")}
          </div>
          <a href="{reg}" class="btn btn--butter">{tx("span", ("Daftar kelas privat", "Book a private class"))}{ARROW}</a>
        </div>
      </div>
    </section>
  </main>

"""
    build("privat-kids.html",
          ("Kelas Privat English for Kids — Elevaree Academy", "Private English for Kids Class — Elevaree Academy"),
          ("Kelas privat bahasa Inggris online untuk anak 7–12 tahun: satu tutor untuk satu anak, jadwal fleksibel, materi sesuai level dan minat.",
           "Private online English classes for kids aged 7–12: one tutor per child, flexible schedule, lessons tailored to level and interests."),
          "page-privat", main, head, nav, tail)
