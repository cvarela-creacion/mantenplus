#!/usr/bin/env python3
"""Genera las páginas de SEO local (punto 13) a partir de galeria.html.

Cada página reutiliza la cabecera, el pie, los botones flotantes y los íconos de galeria.html,
así el diseño queda idéntico. Solo cambian los metadatos y el contenido de <main>.
Uso:  python3 tools/paginas-seo.py     (escribe los .html en la raíz y actualiza sitemap.xml)
"""

import html
import json
import re
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITIO = "https://mantenplus.cl/"
AGENDA = "https://app.mantenplus.cl/agendar/mantenplus"
WHATSAPP = "https://wa.me/56935402182?text="
MARCAS = ["Bosch", "Siemens", "Miele", "Neff", "Gaggenau", "AEG"]
COMUNAS = [
    "Las Condes", "Vitacura", "Lo Barnechea", "La Reina", "Providencia", "Ñuñoa", "Peñalolén",
    "Santiago Centro", "Macul", "La Florida", "San Miguel", "Huechuraba", "Chicureo",
    "Maipú", "Pudahuel", "Padre Hurtado",
]

PASOS = [
    ("Agendas en línea", "Eliges el día y nos cuentas la falla. Te confirmamos el bloque horario."),
    ("Diagnóstico en tu casa", "Te mostramos la falla y el presupuesto antes de reparar. Tú decides si seguimos."),
    ("Reparación", "Trabajamos con repuestos de calidad, protegiendo tu cocina o lavadero."),
    ("Garantía por escrito", "Te entregamos el detalle del trabajo y su garantía de 30 días hábiles."),
]

import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from paginas_seo_datos import PAGINAS  # noqa: E402


def esc(texto: str) -> str:
    return html.escape(texto, quote=True)


def agenda(p: dict) -> str:
    if p.get("equipo"):
        return f"{AGENDA}?servicio=reparacion&amp;equipo={p['equipo']}&amp;fuente=sitio-web"
    return f"{AGENDA}?fuente=sitio-web"


def metadatos(p: dict) -> str:
    url = SITIO + p["archivo"]
    return f"""  <title>{esc(p['title'])}</title>
  <meta name="description" content="{esc(p['description'])}">
  <meta name="theme-color" content="#FFFFFF">
  <link rel="canonical" href="{url}">

  <!-- Open Graph / redes -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_CL">
  <meta property="og:site_name" content="MantenPlus">
  <meta property="og:title" content="{esc(p['title'])}">
  <meta property="og:description" content="{esc(p['description'])}">
  <meta property="og:url" content="{url}">"""


def datos_estructurados(p: dict) -> str:
    url = SITIO + p["archivo"]
    grafo = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Service",
                "name": p["h1"],
                "serviceType": p["kicker"],
                "description": p["description"],
                "url": url,
                "areaServed": {"@type": "City", "name": "Santiago"},
                "provider": {
                    "@type": "HomeAndConstructionBusiness",
                    "name": "MantenPlus",
                    "url": SITIO,
                    "telephone": "+56935402182",
                },
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITIO},
                    {"@type": "ListItem", "position": 2, "name": p["kicker"], "item": url},
                ],
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                    for q, a in p["faq"]
                ],
            },
        ],
    }
    cuerpo = json.dumps(grafo, ensure_ascii=False, indent=2)
    return f'  <script type="application/ld+json">\n{cuerpo}\n  </script>\n'


def contenido(p: dict) -> str:
    fallas = "\n".join(
        f"""            <li class="seo-fault"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span><strong>{esc(t)}</strong>{esc(d)}</span></li>"""
        for t, d in p["fallas"]
    )
    pasos = "\n".join(
        f"""            <li class="seo-step"><span class="seo-step__num" aria-hidden="true">{i:02d}</span><h3 class="seo-step__title">{esc(t)}</h3><p>{esc(d)}</p></li>"""
        for i, (t, d) in enumerate(PASOS, 1)
    )
    marcas = "".join(f"<li>{m}</li>" for m in MARCAS)
    comunas = "".join(f"<li>{esc(c)}</li>" for c in COMUNAS)
    faq = "\n".join(
        f"""          <details class="faq-item" name="faq"{' open' if i == 0 else ''}>
            <summary><span class="faq-item__q">{esc(q)}</span><span class="acc-plus" aria-hidden="true"><svg class="icon"><use href="#i-plus"/></svg></span></summary>
            <div class="faq-item__a"><p>{esc(a)}</p></div>
          </details>"""
        for i, (q, a) in enumerate(p["faq"])
    )
    wa = WHATSAPP + p["wa"]
    relacionadas = "".join(
        f'<li><a href="{o["archivo"]}">{esc(o["enlace"])}</a></li>' for o in PAGINAS if o is not p
    )
    return f"""  <main id="contenido">
    <section class="section seo-page" aria-labelledby="seo-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="Ruta de navegación"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">{esc(p['kicker'])}</span></nav>
        <header class="section-head seo-hero">
          <span class="seo-hero__icon" aria-hidden="true"><svg viewBox="0 0 48 48"><use href="#{p['icono']}"/></svg></span>
          <p class="kicker">{esc(p['kicker'])}</p>
          <h1 class="section-title" id="seo-title">{esc(p['h1'])}</h1>
          <p class="section-lead">{esc(p['lead'])}</p>
          <div class="seo-hero__actions">
            <a class="btn btn--primary btn--lg" href="{agenda(p)}" data-track="seo_agendar">
              <svg class="icon" aria-hidden="true"><use href="#i-calendar"/></svg>
              Agendar servicio
            </a>
            <a class="btn btn--soft btn--lg" href="{wa}" data-track="seo_whatsapp">
              <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg>
              Escríbenos
            </a>
          </div>
        </header>

        <section class="seo-block" aria-labelledby="seo-fallas">
          <h2 class="seo-block__title" id="seo-fallas">{esc(p.get("lista_titulo", "Fallas que reparamos"))}</h2>
          <ul class="seo-faults" role="list">
{fallas}
          </ul>
        </section>

        <section class="seo-block" aria-labelledby="seo-pasos">
          <h2 class="seo-block__title" id="seo-pasos">Cómo es la visita</h2>
          <ol class="seo-steps" role="list">
{pasos}
          </ol>
        </section>

{p.get("aviso", "")}        <section class="seo-block seo-cols" aria-label="Marcas y comunas">
          <div>
            <h2 class="seo-block__title">Especialistas en estas marcas</h2>
            <ul class="seo-chips" role="list">{marcas}</ul>
            <p class="seo-note">¿Otra marca? <a href="{wa}">Escríbenos</a> y lo evaluamos.</p>
          </div>
          <div>
            <h2 class="seo-block__title">Comunas donde atendemos</h2>
            <ul class="seo-chips" role="list">{comunas}</ul>
            <p class="seo-note"><a href="index.html#cobertura">Revisa tu comuna</a></p>
          </div>
        </section>

        <section class="seo-block" aria-labelledby="seo-faq">
          <h2 class="seo-block__title" id="seo-faq">Preguntas frecuentes</h2>
          <div class="faq__list">
{faq}
          </div>
        </section>

        <nav class="seo-block" aria-labelledby="seo-mas">
          <h2 class="seo-block__title" id="seo-mas">Otros servicios</h2>
          <ul class="seo-links" role="list">{relacionadas}</ul>
        </nav>

        <div class="gallery-page__cta">
          <p>{esc(p['cierre'])}</p>
          <a class="btn btn--primary btn--lg" href="{agenda(p)}" data-track="seo_agendar_cierre">
            <svg class="icon" aria-hidden="true"><use href="#i-calendar"/></svg>
            Agendar servicio
          </a>
        </div>
      </div>
    </section>
  </main>
"""


def construir(base: str, p: dict) -> str:
    out = re.sub(r"  <title>.*?<meta property=\"og:url\" content=\"[^\"]*\">", lambda _m: metadatos(p), base, count=1, flags=re.S)
    out = out.replace("</head>", datos_estructurados(p) + "</head>", 1)
    out = re.sub(r"  <main id=\"contenido\">.*?  </main>\n", lambda _m: contenido(p), out, count=1, flags=re.S)
    return out


def sitemap() -> None:
    hoy = date.today().isoformat()
    actual = (RAIZ / "sitemap.xml").read_text(encoding="utf-8")
    for p in PAGINAS:
        loc = SITIO + p["archivo"]
        if loc not in actual:
            actual = actual.replace(
                "</urlset>", f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{hoy}</lastmod>\n  </url>\n</urlset>"
            )
    (RAIZ / "sitemap.xml").write_text(actual, encoding="utf-8")


def main() -> None:
    base = (RAIZ / "galeria.html").read_text(encoding="utf-8")
    for p in PAGINAS:
        (RAIZ / p["archivo"]).write_text(construir(base, p), encoding="utf-8")
        print("escrita", p["archivo"])
    sitemap()


if __name__ == "__main__":
    main()
