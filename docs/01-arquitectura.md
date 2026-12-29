# 01 · Arquitectura y estrategia de conversión — mantenplus.cl

## Concepto rector: «La visita técnica más pulcra de tu vida»

El cliente medio-alto de Santiago no compra «una reparación». Compra **tranquilidad**: que alguien de confianza entre a su casa, cuide su cocina de diseño y deje su Bosch o su Miele funcionando como nuevo. Toda la web está pensada para responder, en este orden, a sus tres miedos:

1. **«¿Puedo dejar entrar a esta persona a mi casa?»** → uniforme, credencial, trato cercano en la puerta, equipo real.
2. **«¿Me van a cobrar de más?»** → diagnóstico transparente *antes* de reparar y garantía por escrito.
3. **«¿Saben de equipos de alta gama?»** → despiece técnico, especialización en ingeniería alemana.

Cada sección responde una objeción y termina invitando a **Agendar servicio** (agenda en línea: https://app.mantenplus.cl/agendar/mantenplus). WhatsApp, la llamada y el correo quedan como contacto directo.

## Mapa del sitio (fase 1: landing de una página + páginas SEO)

| # | Sección (ancla) | Objetivo | Recurso clave |
|---|---|---|---|
| 0 | Header fijo | Navegar sin perder la CTA | Logo con eslogan + 7 enlaces + «Agendar» |
| 1 | **Hero** | Captar y convertir en 5 segundos | Portada limpia: foto real de una cocina luminosa (`portada-cocina`, sin logos de terceros). En computadores, el texto va a la izquierda y la foto a la derecha; en el celular, la foto va arriba y la tarjeta blanca debajo. Franja de servicios, H1 «Servicio técnico de electrodomésticos en Santiago», una línea de texto y **un solo** botón «Agendar servicio», que lleva directo a la agenda en línea |
| 2 | Franja de marcas | Autoridad inmediata | Bosch, Miele, Neff (en texto) |
| 3 | `#servicios` | «Reparan lo que tengo» | Tarjetas por equipo con **micro-video en bucle** |
| 4 | `#instalacion` | **Diferencial**: instalación y panelado | Equipos encastrables y panelables de alta gama |
| 5 | `#resultados` | Prueba visual | **Slider antes/después** con fotos |
| 6 | `#galeria` | Trabajo real en terreno | Cuadrícula de 6 fotos (sin carrusel) + «Ver galería completa» (`galeria.html`) |
| 7 | `#como-trabajamos` | Quitar el miedo a la visita | Proceso de 4 pasos, sin avance automático |
| 8 | `#charlas-de-uso` | **Diferencial único** | Bloque editorial + consejos + «incluida en cada visita» |
| 9 | `#equipo` | Solidez y confianza | Foto del equipo, 4 pilares y herramientas de diagnóstico |
| 10 | `#empresas` | Clientes institucionales (B2B) | Constructoras, inmobiliarias y administraciones: instalación y mantenimiento por contrato |
| 11 | `#opiniones` | Prueba social | Reseñas reales de Google |
| 12 | `#cobertura` | «¿Llegan a mi comuna?» | Comunas por zona + comprobador |
| 13 | `#faq` | Resolver objeciones finales | Acordeón con 10 preguntas |
| 14 | `#contacto` | Cierre | WhatsApp directo, llamada al móvil, contacto@mantenplus.cl, redes |
| — | Botones flotantes | Contacto siempre a mano | «Llámanos» (azul, audífonos) sobre «Escríbenos» (verde original de WhatsApp). En el celular solo se ven los círculos. En computadores, mientras las palabras quedarían sobre la foto de la portada (por ejemplo, en un notebook), también quedan solo los círculos; al bajar, vuelven |

**Fase 2 (SEO local), publicada el 08-12-2026 (punto 13):** 12 páginas generadas con `tools/paginas-seo.py` (textos en `tools/paginas_seo_datos.py`), con la cabecera, el pie y los íconos de `galeria.html`:
- por equipo: `reparacion-lavadoras.html`, `-refrigeradores`, `-lavavajillas`, `-hornos`, `-encimeras` y `-campanas`. El botón «Agendar» abre la agenda con `servicio=reparacion` y el equipo ya elegidos;
- por marca: `servicio-tecnico-bosch.html`, `-miele` y `-neff` (las de Siemens, Gaggenau, AEG y cafeteras se retiraron el 30-12-2026 y llevan a la portada). Título «Servicio técnico para <marca>» y aviso destacado de servicio independiente (no oficial).

Cada una trae fallas o equipos, la visita en 4 pasos, marcas y comunas, preguntas frecuentes, enlaces a las otras 11 y datos estructurados (`Service`, `BreadcrumbList`, `FAQPage`). Para cambiar un texto: editar `tools/paginas_seo_datos.py` y correr `python3 tools/paginas-seo.py` (también agrega las páginas nuevas a `sitemap.xml`). Las páginas por comuna quedan para después: con textos casi iguales, Google las puede tratar como páginas puerta.

**Política de privacidad (punto 8, publicada el 08-12-2026):** `privacidad.html`, generada con `tools/privacidad.py` (el texto está en ese archivo) sobre la cabecera y el pie de `galeria.html`. Se enlaza desde el pie de todas las páginas, junto a «Servicios Integrales Varela». Rige la Ley 19.628; revisarla cuando entre en vigencia la Ley 21.719 (15-10-2027) o cambien los servicios que procesan datos (Render, Neon, Brevo, GitHub Pages, mapas, WhatsApp). Al cambiar el pie de `galeria.html`, volver a correr `tools/paginas-seo.py` y `tools/privacidad.py`.

## Embudo de conversión

```
Visita → Hero («Agendar servicio») → Agenda en línea de MantenPLUS Core (servicio, equipo, falla, dirección y contacto)
         https://app.mantenplus.cl/agendar/mantenplus?fuente=sitio-web
```

- **Una sola acción principal** en todo el sitio: *Agendar servicio*, que abre la agenda en línea. WhatsApp («Escríbenos»), la llamada y el correo son contacto adicional.
- Parámetros que acepta la agenda (el sitio hoy envía solo `fuente`; los demás sirven para enlaces futuros, por ejemplo desde una página de un servicio, y llegan ya marcados):
  - `servicio`: `reparacion`, `mantencion` o `instalacion`.
  - `equipo`: `lavadora`, `secadora`, `lavasecadora`, `lavavajillas`, `refrigerador`, `horno`, `encimera`, `campana`, `microondas` u `otro`.
  - `detalle`: la avería elegida (solo en reparaciones; si es «No estoy seguro», no se envía).
  - `fuente`: siempre `sitio-web`, en todos los botones «Agendar» del sitio. En MantenPLUS Core la solicitud llega como «Web · Sitio web», para distinguirla de las que llegan desde Instagram, Facebook, Google, WhatsApp o el QR impreso (cada uno con su enlace en Configuración → Recibir solicitudes).
- **Sin panel previo** (3 dic 2026, decisión del dueño): el panel «Agendar servicio» del 2 dic preguntaba servicio, equipo y avería, y la agenda volvía a mostrar esas mismas preguntas. Se quitó para que el cliente responda una sola vez: todos los «Agendar» (Hero, cabecera, menú, Contacto, comprobador de cobertura y galería) van directo a `…/agendar/mantenplus?fuente=sitio-web`.
- Sin «Agendar» repetidos en Servicios, Cómo trabajamos ni Charlas de uso (2 dic 2026). El de cierre vive en Contacto.
- **La web despierta la agenda** (3 dic 2026): con el plan gratuito de Render, MantenPLUS Core se duerme tras 15 minutos sin uso y tarda cerca de un minuto en despertar. Al abrir la web (y al volver a la pestaña tras 10 minutos), `assets/js/main.js` le pide `/health` (sin CORS, sin cookies ni la página visitada; si falla, no pasa nada), así la agenda ya está despierta cuando el visitante toca «Agendar». Con un plan pagado de Render deja de hacer falta, pero no estorba.
- Eventos medibles ya implementados (`data-track`): `header_agendar`, `menu_agendar`, `hero_abrir_agenda` (botón de la portada), `contacto_agendar`, `galeria_agendar`, `cobertura_agendar`. Se envían a GA4 (`gtag`) y Meta Pixel (`fbq`) si están instalados.

## Decisiones técnicas

- **HTML + CSS + JS sin frameworks** en esta fase: 0 dependencias, ~1 KB de JS, carga instantánea. Cuando el sitio crezca (páginas SEO, blog de Charlas de uso) la migración natural es **Astro** reutilizando este mismo CSS.
- **Metas de Core Web Vitals:** LCP < 2,0 s en 4G, CLS < 0,05, INP < 150 ms.
  - Foto del Hero en AVIF/WebP con `fetchpriority="high"` y `preload` (dejado comentado hasta tener la foto).
  - Todas las imágenes con `width`/`height` → sin saltos de diseño.
  - Videos en bucle: `muted playsinline loop preload="none"` y carga diferida con `IntersectionObserver`.
- **Accesibilidad:** contraste AA, foco visible, «saltar al contenido», menú con `aria-expanded`, `prefers-reduced-motion` respetado.
- **SEO:** `lang="es-CL"`, metadatos Open Graph, datos estructurados `HomeAndConstructionBusiness`.
- **iOS / Android:** `viewport-fit=cover` + `env(safe-area-inset-bottom)` para el notch y la barra de gestos; objetivos táctiles ≥ 44 px.
- **Portada en computadores** (5 dic 2026, pedido del dueño): desde 861 px de ancho, el texto va a la izquierda y la foto a la derecha. Antes, la tarjeta blanca montaba la parte de abajo de una foto ancha y baja. En un monitor solo se veían los torsos de los técnicos. En un notebook de 1366×768 (unos 1366×640 útiles con la barra del navegador), la tarjeta les tapaba la cara y «Agendar servicio» quedaba bajo el borde. En `styles.css`:
  - la foto mide el alto de la pantalla menos la cabecera, entre 360 y 560 px, y nunca es más alta que ancha. Así se ve a los dos técnicos casi de cuerpo entero, también en un iPad horizontal, y nada tapa la foto. `picture` va como bloque, para que `object-position` funcione;
  - el título se ajusta a la altura de la pantalla. En pantallas de hasta 760 px de alto, los espacios son más compactos, así el botón se ve al entrar. Estas reglas van después de las reglas base de la portada, para que estas no las anulen;
  - los sellos de confianza van bajo el botón, a la izquierda, así las etiquetas de los botones flotantes ya no los tapan;
  - en un notebook, las palabras «Llámanos» y «Escríbenos» de los botones flotantes quedaban sobre las piernas del técnico de la derecha. Mientras quedarían sobre la foto, `main.js` pone `.is-compact` en los botones flotantes y las palabras se ocultan; quedan los círculos, como en el celular. Al bajar por la página, vuelven. Las palabras ocultas no reciben clics, así no queda una zona invisible que llame. En un monitor grande no cambia nada. En ventanas angostas (por ejemplo, un iPad horizontal), los círculos igual tocan la esquina de la foto: se dejaron a la vista para no esconder WhatsApp.

  El celular no cambia: se comparó píxel a píxel. La prueba 3c de `tests/sitio.cjs` usa 12 tamaños de pantalla, incluidos los dos computadores del dueño, un iPad horizontal y un celular acostado. En cada uno revisa:
  - que nada monte la foto;
  - que las dos caras se vean completas al entrar y que nada las tape;
  - que el botón se vea al entrar;
  - que los botones flotantes no tapen el botón ni los sellos;
  - que «Llámanos» y «Escríbenos» no queden sobre la foto, que las palabras ocultas no dejen una zona invisible que llame y que los círculos se puedan tocar.

  Además revisa que en el monitor del dueño las palabras se vean al entrar y que en el notebook vuelvan al bajar.

- **Letras fijas para Firefox en Windows 7 y 8** (5 dic 2026, pedido del dueño): esos navegadores no aplican el grosor de las letras variables. Dibujan todo con el grosor normal (400) y los títulos y «MANTENPLUS» se ven delgados. Chrome en el mismo computador sí lo aplica. Funciona así:
  - `main.js` mide un texto en grosor 800 y en 400; si miden lo mismo, pone `<html class="letras-fijas">`;
  - con esa clase, `styles.css` usa copias fijas de cada grosor (familias «Inter Fija» y «Plus Jakarta Sans Fija», generadas con `tools/letras-fijas.py`). Mientras cargan, se sigue viendo la letra variable;
  - el navegador lo recuerda (`localStorage`), y en la próxima visita un script del `<head>` aplica la clase desde el inicio. Si después el navegador sí aplica el grosor, vuelve a la letra variable y lo olvida.

  Los demás navegadores no descargan las copias ni cambian: se comparó píxel a píxel. La prueba 3d simula ese Firefox en Chromium: en vez de cada letra variable, sirve una copia de un solo grosor.

## Nota legal sobre marcas

Bosch, Miele y Neff son marcas de terceros. Se muestran **en texto** (no con sus logotipos) y con la fórmula «Especialistas en», que describe experiencia sin dar a entender que MantenPlus es servicio técnico **oficial/autorizado**. Si en algún momento obtienen una certificación oficial, se puede cambiar el texto y usar los logos con permiso.

## Datos pendientes de reemplazar

| Marcador | Dónde |
|---|---|
| ~~`569XXXXXXXX`~~ | Resuelto el 8 nov 2026: +56 9 3540 2182 en todos los enlaces `wa.me` y `tel:` |
| `[LINK_INSTAGRAM]`, `[LINK_FACEBOOK]` | `index.html` (menú móvil, Contacto y footer) |
| `[LINK_GOOGLE_RESENAS]` | `index.html`, botones de Opiniones (ficha de Google Business) |
| `assets/img/hero-tecnico-puerta.{avif,webp,jpg}` | Foto del Hero (ver `04-brief-fotografico.md`) |
| `assets/img/og-mantenplus.jpg` | Imagen 1200×630 para compartir en redes/WhatsApp |

## Contenido a validar con el equipo antes de publicar

El sitio no inventa cifras, plazos ni reseñas. Aun así, estos textos describen la forma de trabajar y deben confirmarse:

| Qué | Dónde | Por qué |
|---|---|---|
| **Comunas de cobertura** | `#cobertura` (atributos `data-comuna`) | Lista propuesta (sector oriente, centro/sur oriente, Huechuraba y Chicureo). El comprobador «¿Llegamos a tu comuna?» lee esta lista: basta con agregar o quitar `<li data-comuna="…">`. |
| **Reseñas** | `#opiniones` | Hoy son espacios reservados. Pegar **solo reseñas reales** de Google (formato en el comentario del HTML). Si al publicar aún no hay, ocultar la sección con `hidden`. |
| Respuestas de **Preguntas frecuentes** | `#faq` | Valor de la visita informado al agendar, presupuesto antes de reparar, garantía por escrito, explicación del repuesto antes de usarlo, mantenciones preventivas. |
| Promesas del servicio | Hero, Cómo trabajamos, Equipo | Uniforme y credencial, aviso cuando el técnico va en camino, charla de uso incluida. |
| Consejos técnicos | `#charlas-de-uso` | Son recomendaciones generales correctas; revisar que coincidan con lo que enseñan los técnicos. |

**Pregunta sugerida para agregar cuando se confirme:** «¿Son servicio técnico oficial de estas marcas?». Responder solo con lo que sea cierto (independiente o certificado).

## Conversión implementada en la fase final

- **Comprobador de cobertura:** acepta nombres sin tildes («nunoa» → Ñuñoa) y el alias «Chicureo». Si la comuna está cubierta, ofrece «Agendar servicio» (agenda en línea); si no, «Consultar por WhatsApp». Registra el evento `cobertura_consulta`.
- **Formulario de contacto sin servidor:** valida con el navegador y abre WhatsApp con un mensaje ordenado (nombre, equipo, comuna, marca/modelo y problema). No guarda datos. Evento `contacto_formulario`.
- **Barra fija móvil:** se oculta mientras se ve el Hero, la sección Contacto o el footer, para no duplicar botones.
