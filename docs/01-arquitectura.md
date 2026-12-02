# 01 · Arquitectura y estrategia de conversión — mantenplus.cl

## Concepto rector: «La visita técnica más pulcra de tu vida»

El cliente medio-alto de Santiago no compra «una reparación». Compra **tranquilidad**: que alguien de confianza entre a su casa, cuide su cocina de diseño y deje su Bosch o su Miele funcionando como nuevo. Toda la web está pensada para responder, en este orden, a sus tres miedos:

1. **«¿Puedo dejar entrar a esta persona a mi casa?»** → uniforme, credencial, trato cercano en la puerta, equipo real.
2. **«¿Me van a cobrar de más?»** → diagnóstico transparente *antes* de reparar y garantía por escrito.
3. **«¿Saben de equipos de alta gama?»** → despiece técnico, especialización en ingeniería alemana.

Cada sección responde una objeción y termina invitando a **Agendar servicio** (agenda en línea: https://mantenplus.onrender.com/agendar/mantenplus). WhatsApp, la llamada y el correo quedan como contacto directo.

## Mapa del sitio (fase 1: landing de una página + páginas SEO)

| # | Sección (ancla) | Objetivo | Recurso clave |
|---|---|---|---|
| 0 | Header fijo | Navegar sin perder la CTA | Logo con eslogan + 7 enlaces + «Agendar» |
| 1 | **Hero** | Captar y convertir en 5 segundos | Portada limpia: foto real de una cocina luminosa (`portada-cocina`, sin logos de terceros) y tarjeta blanca con franja de servicios, H1 «Servicio técnico de electrodomésticos en Santiago», una línea de texto y **un solo** botón «Agendar servicio», que abre el panel de 3 pasos |
| 2 | Franja de marcas | Autoridad inmediata | Bosch, Siemens, Miele, Neff, Gaggenau, AEG (en texto) |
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
| — | Botones flotantes | Contacto siempre a mano | «Llámanos» (azul, audífonos) sobre «Escríbenos» (verde original de WhatsApp) |

**Fase 2 (SEO local):** páginas `/reparacion-lavadoras`, `/reparacion-refrigeradores`, `/reparacion-encimeras`, `/servicio-tecnico-bosch`, `/servicio-tecnico-miele`… y por comuna (`/servicio-tecnico-las-condes`). Es lo que de verdad posiciona en Google para búsquedas como «técnico lavadora Bosch Vitacura».

## Embudo de conversión

```
Visita → Hero («Agendar servicio») → Panel (servicio + equipo + avería) → Agenda en línea con los datos ya elegidos
         https://mantenplus.onrender.com/agendar/mantenplus?servicio=reparacion&equipo=lavadora&detalle=No%20centrifuga&fuente=sitio-web
```

- **Una sola acción principal** en todo el sitio: *Agendar servicio*, que abre la agenda en línea. WhatsApp («Escríbenos»), la llamada y el correo son contacto adicional.
- Parámetros que recibe la agenda:
  - `servicio`: `reparacion`, `mantencion` o `instalacion`.
  - `equipo`: `lavadora`, `secadora`, `lavasecadora`, `lavavajillas`, `refrigerador`, `horno`, `encimera`, `campana`, `microondas` u `otro`.
  - `detalle`: la avería elegida (solo en reparaciones; si es «No estoy seguro», no se envía).
  - `fuente`: siempre `sitio-web`, en todos los botones «Agendar» del sitio. En MantenPLUS Core la solicitud llega como «Web · Sitio web», para distinguirla de las que llegan desde Instagram, Facebook, Google, WhatsApp o el QR impreso (cada uno con su enlace en Configuración → Recibir solicitudes).
- **Panel «Agendar servicio»** (`<dialog data-book-sheet>` en `index.html`): hoja que sube desde abajo en celular y ventana centrada en escritorio. Lo abren los botones con `data-book-open`: Hero, cabecera, menú, el canal «Agenda en línea» de Contacto y el comprobador de cobertura. Es HTML del sitio: abre al instante y la agenda de MantenPLUS Core solo se carga al tocar «Continuar a la agenda». Sin JavaScript (o en `galeria.html`, que no tiene panel), los mismos enlaces van directo a `…/agendar/mantenplus?fuente=sitio-web`.
- Sin «Agendar» repetidos en Servicios, Cómo trabajamos ni Charlas de uso (2 dic 2026). El de cierre vive en Contacto.
- El **panel** es un micro-compromiso: el usuario ya «empezó» a agendar y la solicitud llega pre-calificada.
- Eventos medibles ya implementados (`data-track`): `header_agendar`, `hero_agendar` (con servicio, equipo y detalle), `menu_agendar`, `hero_abrir_agenda` (abre el panel), `contacto_agendar`, `galeria_agendar`, `cobertura_agendar`, `hero_whatsapp`. Se envían a GA4 (`gtag`) y Meta Pixel (`fbq`) si están instalados.

## Decisiones técnicas

- **HTML + CSS + JS sin frameworks** en esta fase: 0 dependencias, ~1 KB de JS, carga instantánea. Cuando el sitio crezca (páginas SEO, blog de Charlas de uso) la migración natural es **Astro** reutilizando este mismo CSS.
- **Metas de Core Web Vitals:** LCP < 2,0 s en 4G, CLS < 0,05, INP < 150 ms.
  - Foto del Hero en AVIF/WebP con `fetchpriority="high"` y `preload` (dejado comentado hasta tener la foto).
  - Todas las imágenes con `width`/`height` → sin saltos de diseño.
  - Videos en bucle: `muted playsinline loop preload="none"` y carga diferida con `IntersectionObserver`.
- **Accesibilidad:** contraste AA, foco visible, «saltar al contenido», menú con `aria-expanded`, `prefers-reduced-motion` respetado.
- **SEO:** `lang="es-CL"`, metadatos Open Graph, datos estructurados `HomeAndConstructionBusiness`.
- **iOS / Android:** `viewport-fit=cover` + `env(safe-area-inset-bottom)` para el notch y la barra de gestos; objetivos táctiles ≥ 44 px.

## Nota legal sobre marcas

Bosch, Siemens, Miele, Neff, Gaggenau y AEG son marcas de terceros. Se muestran **en texto** (no con sus logotipos) y con la fórmula «Especialistas en», que describe experiencia sin dar a entender que MantenPlus es servicio técnico **oficial/autorizado**. Si en algún momento obtienen una certificación oficial, se puede cambiar el texto y usar los logos con permiso.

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
