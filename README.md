# MantenPlus · mantenplus.cl

> Expertos en el cuidado y reparación de tus electrodomésticos.

Sitio web de **MantenPlus** (Servicios Integrales Varela), servicio técnico premium de electrodomésticos a domicilio en Santiago, Chile.

## Estructura

```
index.html                 Landing: Hero → Servicios → Instalación y panelado → Antes/después → Galería →
                           Cómo trabajamos → Charlas de uso → Equipo → Empresas → Opiniones → Cobertura →
                           Preguntas frecuentes → Contacto + footer
galeria.html               Galería completa por categoría (instalaciones, reparaciones, mantenimiento)
assets/css/styles.css      Sistema visual (tokens, botones, header, hero, responsive)
assets/js/main.js          Menú móvil, WhatsApp, slider, pestañas, carrusel, micro-videos, filtro de galería,
                           comprobador de cobertura, formulario de contacto, enlace a la agenda y medición
assets/img/logo-mark.svg   Isotipo redibujado en vector
assets/img/                Fotos en WebP: portada, instalación, equipo, resultados/, galeria/, proceso/, herramientas/
assets/fonts/              Inter y Plus Jakarta Sans autoalojadas (licencia SIL OFL), más copias fijas por grosor
                           (*-NNN.woff2) para Firefox en Windows 7 y 8
assets/brand/              Logotipo original y fotos de referencia del uniforme
robots.txt, sitemap.xml    Indexación en Google para https://mantenplus.cl
.nojekyll                  GitHub Pages publica los archivos tal cual
tests/sitio.cjs            Pruebas en Chromium + accesibilidad (npm test)
tools/partes.py            Cabecera, botones flotantes (llamada y WhatsApp) y diálogo compartidos por las dos páginas
tools/letras-fijas.py      Genera las copias fijas de las letras (pip install fonttools brotli)
docs/
  01-arquitectura.md            Mapa del sitio, embudo de conversión, decisiones técnicas
  02-guia-visual.md             Paleta, tipografía, botones, movimiento
  03-tecnicas-interactivas.md   Slider antes/después, carrusel storytelling, micro-videos
  04-brief-fotografico.md       Dirección de arte para la foto del Hero y la del equipo
  05-publicacion.md             Conexión de mantenplus.cl (Cloudflare + NIC Chile), GitHub Pages y correo Zoho
  06-integracion-codex.md       Qué se tomó de la propuesta Codex, qué se conservó y por qué
  07-directrices-marca.md       Directrices definitivas del 1 nov 2026 y estado de las imágenes
```

## Ver en local

Sitio estático, sin dependencias de compilación:

```bash
python3 -m http.server 8080   # luego abre http://localhost:8080
```

Pruebas automáticas (opcionales): `npm ci && npm test`.

## Datos de contacto

- Botones «Agendar»: agenda en línea **https://app.mantenplus.cl/agendar/mantenplus** (dominio propio del sistema desde el 05-12-2026; la dirección antigua `mantenplus.onrender.com` sigue funcionando) (`AGENDAR` en `tools/partes.py`, `AGENDA` en `assets/js/main.js`). Todos llevan `?fuente=sitio-web`, para que en MantenPLUS Core la solicitud llegue como «Web · Sitio web». Van directo a la agenda, sin panel previo: la agenda pregunta servicio, equipo y falla una sola vez (detalle en `docs/01-arquitectura.md`). Al abrir la web, `main.js` despierta la agenda (petición a `/health`), que en el plan gratuito de Render se duerme tras 15 minutos.
- WhatsApp Business y móvil: **+56 9 3540 2182** (`56935402182` en `assets/js/main.js` y en los enlaces `wa.me` y `tel:` de `index.html`, `galeria.html` y `tools/partes.py`).
- Correo: **contacto@mantenplus.cl** (Zoho Mail).
- Dominio: **https://mantenplus.cl** (archivo `CNAME`; no borrarlo).

## Pendiente: foto de portada en Google (anotado el 26-12-2026)

Crear y subir la foto de portada de la ficha de Google (Perfil de Empresa) con una foto **real** de técnicos que formen parte del equipo de MantenPlus.

- [ ] Tomar la foto: técnicos con el uniforme, trabajando en un electrodoméstico o el equipo reunido, en una cocina o lavandería ordenada. Celular horizontal, luz de día, personas al centro (Google recorta los bordes). Si es en casa de un cliente, con su permiso.
- [ ] Revisarla: sin textos, teléfonos, promociones ni filtros fuertes, y sin que destaque el logo de otra marca. JPG o PNG, desde 1024 × 576 px y menos de 5 MB.
- [ ] Subirla en Google: «Fotos y videos» → «Agrega una foto de portada».
- [ ] Agregar aparte, con «Agregar fotos», otras fotos reales: equipo completo, llegada a una casa, diagnóstico y reparaciones (antes y después por separado).

No usar un collage ni las fotos de la web con rótulo «Imagen referencial».

## Pendientes antes de publicar

- Redes sociales y reseñas: reemplazar `[LINK_INSTAGRAM]`, `[LINK_FACEBOOK]` y `[LINK_GOOGLE_RESENAS]`.
- Confirmar comunas de cobertura, reseñas reales y respuestas de Preguntas frecuentes (detalle en `docs/01-arquitectura.md`).
- Las fotos con rótulo «Imagen referencial» (logos ilegibles) conviene reemplazarlas por fotos propias con el uniforme oficial (ver `docs/07-directrices-marca.md`).
- Micro-videos de servicios: esperan en `<template data-pending-media>`; al subir cada archivo, sacar su `<video>` del template.
