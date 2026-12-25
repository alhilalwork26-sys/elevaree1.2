#!/usr/bin/env python3
"""
Menambahkan tag canonical + Open Graph (pratinjau saat link dibagikan) ke semua halaman publik,
dan membuat robots.txt + sitemap.xml. Dijalankan otomatis oleh build_programs.py.
Ganti DOMAIN di bawah kalau alamat website berubah.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOMAIN = "https://elevareeacademy.com"
OG_IMAGE = f"{DOMAIN}/assets/img/og-image.jpg"
SKIP = {"admin.html", "404.html"}          # tidak diindeks / bukan halaman nyata
HIDDEN = {"pte-for-whv", "business-english"}  # disembunyikan dulu: tanpa tautan, noindex, tidak masuk sitemap
START, END = "  <!-- seo -->", "  <!-- /seo -->"
PROGRAM_PAGES = {"pre-school", "english-for-kids", "english-for-teens", "general-english"}   # halaman program yang tampil
LOGO = f"{DOMAIN}/assets/img/logo.png"
ORG_ID = f"{DOMAIN}/#organisasi"


def ld_script(data):
    """JSON-LD satu blok. '</' dihindari supaya tidak menutup tag script."""
    js = json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return '  <script type="application/ld+json">\n' + js + "\n  </script>"


def faq_items(page_html):
    """Pertanyaan dan jawaban FAQ persis seperti yang tampil di halaman (bahasa Indonesia)."""
    out = []
    for m in re.finditer(r'<button class="faq__q".*?<span data-en="[^"]*">(.*?)</span><i class="faq__icon"></i></button>\s*'
                         r'<div class="faq__a"><div>(.*?)</div></div>', page_html, flags=re.S):
        q = html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip()
        a = html.unescape(re.sub(r"<[^>]+>", " ", m.group(2)))
        a = re.sub(r"\s+", " ", a).strip()
        if q and a:
            out.append({"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}})
    return out


def structured_data(name, title, desc, page_html):
    """Data terstruktur: lembaga + situs + FAQ di beranda; kursus + breadcrumb di halaman program."""
    org = {"@type": "EducationalOrganization", "@id": ORG_ID, "name": "Elevaree Academy", "url": DOMAIN + "/",
           "logo": LOGO, "image": OG_IMAGE, "areaServed": {"@type": "Country", "name": "Indonesia"},
           "availableLanguage": ["id", "en"],
           "description": "Kursus bahasa Inggris online dengan kelas live berkelompok kecil untuk anak, remaja, dan dewasa."}
    blocks = []
    if name == "index.html":
        blocks.append({"@context": "https://schema.org", **org})
        blocks.append({"@context": "https://schema.org", "@type": "WebSite", "name": "Elevaree Academy", "url": DOMAIN + "/",
                       "inLanguage": "id", "publisher": {"@id": ORG_ID}})
        faq = faq_items(page_html)
        if faq:
            blocks.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq})
    elif Path(name).stem in PROGRAM_PAGES:
        short = title.split(" — ")[0].strip()
        blocks.append({"@context": "https://schema.org", "@type": "Course", "name": short, "description": desc,
                       "url": url_for(name), "inLanguage": "id", "courseMode": "online",
                       "provider": {"@type": "EducationalOrganization", "@id": ORG_ID, "name": "Elevaree Academy", "url": DOMAIN + "/"}})
        blocks.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Beranda", "item": DOMAIN + "/"},
            {"@type": "ListItem", "position": 2, "name": short, "item": url_for(name)}]})
    return "\n".join(ld_script(b) for b in blocks)


def url_for(name):
    return DOMAIN + "/" if name == "index.html" else f"{DOMAIN}/{name}"


def block(name, title, desc, jsonld=""):
    e = lambda s: html.escape(s, quote=True)
    u = url_for(name)
    return "\n".join([
        START,
        f'  <link rel="canonical" href="{u}" />',
        '  <meta property="og:type" content="website" />',
        '  <meta property="og:site_name" content="Elevaree Academy" />',
        '  <meta property="og:locale" content="id_ID" />',
        f'  <meta property="og:title" content="{e(title)}" />',
        f'  <meta property="og:description" content="{e(desc)}" />',
        f'  <meta property="og:url" content="{u}" />',
        f'  <meta property="og:image" content="{OG_IMAGE}" />',
        '  <meta property="og:image:width" content="1200" />',
        '  <meta property="og:image:height" content="630" />',
        '  <meta name="twitter:card" content="summary_large_image" />',
    ] + ([jsonld] if jsonld else []) + [END])


def apply_all():
    pages = []
    for p in sorted(ROOT.glob("*.html")):
        if p.name in SKIP:
            continue
        s = p.read_text(encoding="utf-8")
        s = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\n?", "", s, flags=re.S)  # buang blok lama
        if p.stem in HIDDEN:
            d0 = re.search(r'<meta name="description" content=".*?" />', s, flags=re.S)
            if d0:
                s = s.replace(d0.group(0), d0.group(0) + "\n" + START + '\n  <meta name="robots" content="noindex, nofollow" />\n' + END, 1)
            p.write_text(s, encoding="utf-8")
            continue
        t = re.search(r"<title>(.*?)</title>", s, flags=re.S)
        d = re.search(r'<meta name="description" content="(.*?)" />', s, flags=re.S)
        if not t or not d:
            print("lewati (tanpa title/description):", p.name)
            continue
        title, desc = html.unescape(t.group(1)), html.unescape(d.group(1))
        s = s.replace(d.group(0), d.group(0) + "\n" + block(p.name, title, desc, structured_data(p.name, title, desc, s)), 1)
        p.write_text(s, encoding="utf-8")
        pages.append(p.name)
    urls = "".join(f"  <url><loc>{url_for(n)}</loc></url>\n" for n in sorted(pages, key=lambda n: (n != "index.html", n)))
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n",
        encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {DOMAIN}/sitemap.xml\n", encoding="utf-8")
    print("seo: ", len(pages), "halaman + sitemap.xml + robots.txt")


if __name__ == "__main__":
    apply_all()
