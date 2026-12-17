/* Pruebas de la página MantenPlus en Chromium real (Playwright) + accesibilidad (axe-core).
   Uso: npm ci && npm test   (CHROMIUM_PATH=/ruta/a/chromium si Playwright no trae su navegador) */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };

// Ícono de la app (PNG de 1×1) para simular que la agenda en línea ya despertó
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`); };

// Servidor estático mínimo: prueba el sitio tal como lo sirve GitHub Pages
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const ORIGIN = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

  const open = async (viewport, extra = {}, file = 'index.html') => {
    const mobile = viewport.width < 861;
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, ...extra });
    const problems = [];
    page.on('pageerror', (e) => problems.push(`JS: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`fallida: ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
    // La web despierta la agenda en línea (MantenPLUS Core en Render) con una petición a /health: se responde aquí
    const wakes = [];
    await page.route('https://app.mantenplus.cl/health', (route) => { wakes.push(route.request()); route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }); });
    await page.goto(`${ORIGIN}/${file}`, { waitUntil: 'networkidle' });
    return { page, problems, wakes };
  };
  const scrollAll = (page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });

  // 1. Recorrido base de las dos páginas en cuatro anchos
  for (const file of ['index.html', 'galeria.html']) {
    for (const width of [390, 820, 1440, 1920]) {
      const { page, problems } = await open({ width, height: width < 861 ? 844 : 900 }, {}, file);
      await scrollAll(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(`${file} ${width} px: sin scroll horizontal`, overflow <= 0, overflow > 0 ? `${overflow} px de más` : '');
      check(`${file} ${width} px: sin errores JS ni peticiones fallidas`, problems.length === 0, problems.join(' | '));
      check(`${file} ${width} px: no pide videos pendientes`, await page.evaluate(() => !document.querySelector('video') && performance.getEntriesByType('resource').every((e) => !/assets\/video\//.test(e.name))));
      // Fuerza la carga de las fotos diferidas y comprueba que todos los archivos existan
      await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
      const fotosOk = await page.waitForFunction(() => [...document.images].filter((i) => i.offsetParent).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 8000 }).then(() => true, () => false);
      check(`${file} ${width} px: todas las fotos visibles cargan`, fotosOk);
      check(`${file} ${width} px: íconos SVG del sitio apuntan al sprite de la misma página`, await page.evaluate(() => [...document.querySelectorAll('use')].every((u) => /^#/.test(u.getAttribute('href')) && document.getElementById(u.getAttribute('href').slice(1)))));
      check(`${file} ${width} px: logo con eslogan y botón verde de WhatsApp visibles`, await page.evaluate(() => {
        const tag = document.querySelector('.brand__tagline'); const fab = document.querySelector('[data-wa-fab]');
        return tag.offsetHeight > 0 && /cuidado y reparación/.test(tag.textContent) && fab.offsetHeight > 0 && getComputedStyle(fab.querySelector('.wa-fab__circle')).backgroundColor === 'rgb(37, 211, 102)';
      }));
      await page.close();
    }
  }

  // 2. Menú móvil: ocupa la pantalla, todo alcanzable (también en teléfonos bajos), foco dentro, resto inerte
  for (const [width, height] of [[390, 844], [375, 667], [820, 1180]]) {
    const { page } = await open({ width, height });
    await page.click('[data-menu-toggle]');
    await page.waitForTimeout(450); // fin de la animación de apertura
    const m = await page.evaluate(() => {
      const menu = document.querySelector('[data-mobile-menu]');
      menu.scrollTop = menu.scrollHeight;
      const last = [...menu.querySelectorAll('a')].pop().getBoundingClientRect();
      return { bottom: menu.getBoundingClientRect().bottom, h: menu.getBoundingClientRect().height, lastReachable: last.bottom <= innerHeight, focusIn: menu.contains(document.activeElement), inert: document.querySelector('main').inert };
    });
    check(`${width}×${height}: menú a pantalla completa y todo alcanzable`, m.bottom >= height - 2 && m.lastReachable, `alto ${Math.round(m.h)} px`);
    check(`${width} px: foco dentro del menú y página inerte`, m.focusIn && m.inert);
    await page.keyboard.press('Escape');
    check(`${width} px: Escape cierra y devuelve el foco`, await page.evaluate(() => document.querySelector('[data-mobile-menu]').hidden && document.activeElement.matches('[data-menu-toggle]')));
    await page.close();
  }

  // 2b. Despertar la agenda: al abrir la web se avisa a MantenPLUS Core una sola vez, sin cookies ni la página visitada
  for (const file of ['index.html', 'galeria.html']) {
    const { page, problems, wakes } = await open({ width: 390, height: 844 }, {}, file);
    for (let i = 0; i < 40 && wakes.length === 0; i++) await page.waitForTimeout(100);
    const h = wakes[0] ? await wakes[0].allHeaders() : {};
    check(`${file}: al abrir la web se despierta la agenda en línea (/health)`, wakes.length === 1 && wakes[0].method() === 'GET', `${wakes.length} peticiones`);
    check(`${file}: el aviso no envía cookies ni la página visitada`, wakes.length === 1 && !h.referer && !h.cookie, JSON.stringify({ referer: h.referer, cookie: h.cookie }));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.waitForTimeout(300);
    check(`${file}: volver a la pestaña antes de 10 minutos no repite el aviso`, wakes.length === 1, `${wakes.length} peticiones`);
    check(`${file}: sin errores JS ni peticiones fallidas con el aviso`, problems.length === 0, problems.join(' | '));
    await page.close();
  }

  {
    // Opciones del aviso: sin CORS (no lee la respuesta), sin cookies y sin la dirección de la página
    const page = await browser.newPage();
    await page.addInitScript(() => { const f = window.fetch; window.__wakeOpts = []; window.fetch = (u, o) => { window.__wakeOpts.push([String(u), o]); return f(u, o); }; });
    await page.route('https://app.mantenplus.cl/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
    await page.goto(`${ORIGIN}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__wakeOpts.length > 0, null, { timeout: 4000 }).catch(() => {});
    const [u, o] = (await page.evaluate(() => window.__wakeOpts[0])) || [];
    check('Despertar: petición sin CORS, sin cookies y sin la página visitada', u === 'https://app.mantenplus.cl/health' && o?.mode === 'no-cors' && o?.credentials === 'omit' && o?.referrerPolicy === 'no-referrer', JSON.stringify([u, o]));
    await page.close();
  }

  // 3. Interacciones en escritorio
  {
    const { page } = await open({ width: 1440, height: 900 });
    // WhatsApp real: se intercepta window.open para comprobar el mensaje sin salir de la página
    await page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
    const lastOpened = () => page.evaluate(() => window.__opened.at(-1) || '');
    // Portada limpia: un solo «Agendar», que lleva directo a la agenda en línea (sin panel previo: la agenda
    // de MantenPLUS Core pregunta servicio, equipo y falla una sola vez)
    const AGENDA = 'https://app.mantenplus.cl/agendar/mantenplus';
    await page.route(`${AGENDA}**`, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Agenda</title>' }));
    const heroAg = await page.$$eval('.hero a', (els) => els.filter((a) => /Agendar/.test(a.textContent)).map((a) => a.getAttribute('href')));
    check('Portada: un solo botón «Agendar»', heroAg.length === 1, heroAg.join(' '));
    check('Portada: el botón lleva a la agenda con el origen', heroAg[0] === `${AGENDA}?fuente=sitio-web`, heroAg[0]);
    check('Portada: sin panel ni formulario previo a la agenda', await page.evaluate(() => !document.querySelector('[data-book-sheet], [data-quick-book], dialog form')));
    const goes = async (selector) => {
      await Promise.all([page.waitForURL(`${AGENDA}**`), page.click(selector)]);
      const url = page.url();
      await page.goBack(); await page.waitForSelector('.hero__cta');
      await page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
      return url;
    };
    const u1 = await goes('.hero__cta');
    check('Agenda: «Agendar servicio» de la portada abre la agenda en línea al primer toque', u1 === `${AGENDA}?fuente=sitio-web`, u1);
    const u2 = await goes('.site-header .btn--primary');
    check('Agenda: el «Agendar» de la cabecera también', u2 === `${AGENDA}?fuente=sitio-web`, u2);
    const ag = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /Agendar/.test(a.textContent)).map((a) => a.href));
    check('Agenda: todos los botones «Agendar» abren el formulario en línea', ag.length >= 4 && ag.every((h) => h.startsWith('https://app.mantenplus.cl/agendar/mantenplus')), ag.filter((h) => !h.startsWith('https://app.mantenplus.cl/agendar/mantenplus')).join(' '));
    check('Agenda: todos los botones marcan el origen (fuente=sitio-web → «Web · Sitio web»)', ag.every((h) => new URL(h).searchParams.get('fuente') === 'sitio-web'), ag.filter((h) => !h.includes('fuente=sitio-web')).join(' '));
    check('Agenda: sin «Agendar» repetidos en Servicios, Cómo trabajamos y Charlas de uso', await page.evaluate(() => ['servicios', 'como-trabajamos', 'charlas-de-uso'].every((id) => !document.querySelector(`#${id} a[href*="app.mantenplus.cl/agendar"]`))));
    check('Portada: foto sin logos de terceros (copia propia para la portada)', (await page.getAttribute('.hero-media__img', 'src')) === 'assets/img/portada-cocina-1280.webp');
    // Enlaces de WhatsApp y llamada: número real
    check('WhatsApp: todos los enlaces van al número real y abren en pestaña nueva', await page.evaluate(() => { const l = [...document.querySelectorAll('a[href*="wa.me/"]')]; return l.length >= 7 && l.every((a) => a.href.startsWith('https://wa.me/56935402182?') && a.target === '_blank'); })); // 7: menú, instalación, empresas, preguntas, contacto, pie y botón flotante
    check('Llamada: todos los enlaces marcan +56 9 3540 2182', await page.evaluate(() => { const l = [...document.querySelectorAll('a[href^="tel:"]')]; return l.length >= 4 && l.every((a) => a.getAttribute('href') === 'tel:+56935402182'); }));
    check('Sin datos provisorios en la página', !/569XXXXXXXX|Número definitivo pendiente/.test(await page.content()));
    // Comparador y pestañas
    await page.focus('#caso-lavadora .ba__range'); await page.keyboard.press('ArrowRight');
    check('Comparador: teclado mueve el tirador', (await page.$eval('#caso-lavadora [data-ba]', (e) => e.style.getPropertyValue('--pos'))) === '51%');
    await page.click('#tab-campana');
    check('Comparador: pestañas cambian de caso', await page.isVisible('#caso-campana') && await page.isHidden('#caso-lavadora'));
    // Carrusel sin avance automático
    await page.locator('#como-trabajamos').scrollIntoViewIfNeeded(); await page.waitForTimeout(7000);
    const active = () => page.evaluate(() => [...document.querySelectorAll('[data-step]')].findIndex((s) => s.classList.contains('is-active')));
    check('Carrusel: no avanza solo', (await active()) === 0);
    await page.click('[data-dot] >> nth=2');
    check('Carrusel: los pasos numerados seleccionan', (await active()) === 2);
    // Portada: eslogan en la marca; H1 con servicio y ciudad; franja de servicios
    check('Portada: H1 con el servicio y Santiago', (await page.textContent('h1')).replace(/\s+/g, ' ').trim() === 'Servicio técnico de electrodomésticos en Santiago');
    check('Portada: el eslogan sigue junto al logo y no se repite en el H1', await page.evaluate(() => /cuidado y reparación/.test(document.querySelector('.site-header .brand__tagline').textContent) && !/cuidado/.test(document.querySelector('h1').textContent)));
    check('Portada: franja «Reparación · Mantención · Instalación»', /Reparación · Mantención · Instalación/.test(await page.textContent('.hero .eyebrow')));
    // Botones flotantes: «Llámanos» arriba de «Escríbenos», ambos fijos
    const fabs = await page.evaluate(() => {
      const call = document.querySelector('.fab-stack .call-fab'); const wa = document.querySelector('.fab-stack .wa-fab');
      return { fixed: getComputedStyle(document.querySelector('.fab-stack')).position === 'fixed', tel: call.getAttribute('href').startsWith('tel:'), above: call.getBoundingClientRect().bottom <= wa.getBoundingClientRect().top, labels: call.textContent.trim() + '|' + wa.textContent.trim() };
    });
    check('Botones flotantes: «Llámanos» (tel:) sobre «Escríbenos», fijos', fabs.fixed && fabs.tel && fabs.above && fabs.labels === 'Llámanos|Escríbenos', JSON.stringify(fabs));
    // Estructura acordada: sin lavadora vectorial; con instalación, galería y empresas
    check('Estructura: sin la sección de la lavadora desarmada', await page.evaluate(() => !document.querySelector('#ingenieria, [data-xp]')));
    check('Estructura: secciones de instalación, galería y empresas', await page.evaluate(() => ['instalacion', 'galeria', 'empresas'].every((id) => document.getElementById(id))));
    check('Galería: 6 fotos en cuadrícula y enlace a la galería completa', await page.evaluate(() => document.querySelectorAll('#galeria .g-tile img').length === 6 && !!document.querySelector('#galeria a[href="galeria.html"]')));
    check('Instalación: sin el botón «Proyectos para empresas»', await page.evaluate(() => !/Proyectos para empresas/.test(document.getElementById('instalacion').textContent)));
    check('Herramientas: dos fotos', await page.evaluate(() => document.querySelectorAll('.tools .g-tile img').length === 2));
    // Resultados: siete casos; cada pestaña muestra sus dos fotos
    const tabs = await page.$$eval('[data-tabs] [role="tab"]', (els) => els.map((e) => e.id));
    check('Resultados: siete pestañas', tabs.join() === 'tab-lavadora,tab-secadora,tab-lavavajillas,tab-horno,tab-microondas,tab-encimera,tab-campana', tabs.join());
    let allCases = true;
    for (const id of tabs) {
      await page.click(`#${id}`);
      const panel = await page.getAttribute(`#${id}`, 'aria-controls');
      await page.locator(`#${panel} [data-ba]`).scrollIntoViewIfNeeded();
      await page.waitForFunction((pid) => [...document.querySelectorAll(`#${pid} img`)].every((i) => i.complete && i.naturalWidth > 0), panel, { timeout: 5000 }).catch(() => { allCases = false; });
    }
    check('Resultados: las 7 pestañas cargan antes y después', allCases);
    await page.click('#tab-lavadora');
    check('Antes/después: fotos (no ilustraciones)', await page.evaluate(() => [...document.querySelectorAll('[data-ba] img')].every((i) => /\.webp$/.test(i.currentSrc || i.src))));
    // Contacto: WhatsApp, llamada al móvil y correo; redes con colores de marca
    check('Contacto: WhatsApp, llamada y correo', await page.evaluate(() => ['wa.me/', 'tel:+569', 'mailto:contacto@mantenplus.cl'].every((h) => document.querySelector(`#contacto .channel[href*="${h}"]`))));
    check('Redes: Facebook azul e Instagram con degradado', await page.evaluate(() => getComputedStyle(document.querySelector('.site-footer .social__link--fb')).backgroundColor === 'rgb(24, 119, 242)' && getComputedStyle(document.querySelector('.site-footer .social__link--ig')).backgroundImage.includes('gradient')));
    check('Contacto: muestra el número y el correo', await page.evaluate(() => { const t = [...document.querySelectorAll('#contacto .channel strong')].map((e) => e.textContent); return t.filter((x) => x === '+56 9 3540 2182').length === 2 && t.includes('contacto@mantenplus.cl'); }));
    // Cobertura
    for (const [q, cls] of [['nunoa', 'is-ok'], ['Chicureo', 'is-ok'], ['Maipú', 'is-ok'], ['padre hurtado', 'is-ok'], ['Cerrillos', 'is-maybe'], ['Narnia', 'is-error']]) {
      await page.fill('#checker-comuna', q); await page.click('[data-checker] button');
      check(`Cobertura: «${q}»`, (await page.getAttribute('[data-checker-result]', 'class')).includes(cls));
    }
    await page.fill('#checker-comuna', 'Vitacura'); await page.click('[data-checker] button');
    check('Cobertura: comuna cubierta lleva a la agenda en línea, con el origen', (await page.getAttribute('[data-checker-result] a', 'href')) === `${AGENDA}?fuente=sitio-web`);
    // Formulario de contacto
    const before = await page.evaluate(() => window.__opened.length);
    await page.click('[data-contact-form] button[type=submit]');
    check('Contacto: campos vacíos no avanzan', (await page.evaluate(() => window.__opened.length)) === before);
    await page.fill('#cf-nombre', 'Ana'); await page.fill('#cf-comuna', 'Las Condes'); await page.selectOption('#cf-equipo', 'Horno'); await page.fill('#cf-detalle', 'no calienta');
    await page.click('[data-contact-form] button[type=submit]');
    const form = decodeURIComponent(await lastOpened());
    check('Contacto: abre WhatsApp con el mensaje completo', form.startsWith('https://wa.me/56935402182?text=') && /soy Ana[\s\S]*horno en Las Condes[\s\S]*Problema: no calienta/.test(form), form);
    await page.close();
  }

  // 3b. Portada en celular: el botón se ve al entrar y los botones flotantes no lo tapan
  for (const [width, height] of [[360, 672], [390, 664]]) {
    const { page } = await open({ width, height });
    const r = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      const cta = box('.hero__cta'); const fabs = [box('.call-fab'), box('.wa-fab')];
      const hit = fabs.some((f) => !(f.right <= cta.left || f.left >= cta.right || f.bottom <= cta.top || f.top >= cta.bottom));
      return { visible: cta.bottom <= innerHeight, hit };
    });
    check(`${width}×${height}: «Agendar servicio» visible al entrar`, r.visible);
    check(`${width}×${height}: los botones flotantes no tapan el botón`, !r.hit);
    await page.route('https://app.mantenplus.cl/agendar/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Agenda</title>' }));
    await page.route('https://app.mantenplus.cl/favicon.png**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG })); // la app ya está despierta
    await Promise.all([page.waitForURL('https://app.mantenplus.cl/agendar/**'), page.tap('.hero__cta')]);
    check(`${width}×${height}: tocar «Agendar servicio» abre la agenda en línea (pasando por la página de espera)`, page.url() === 'https://app.mantenplus.cl/agendar/mantenplus?fuente=sitio-web', page.url());
    await page.close();
  }

  // 3c. Portada en computadores (desde 861 px de ancho, 5 dic 2026): texto a la izquierda y foto a la derecha.
  // Nada monta la foto, las dos caras se ven completas al entrar y nada las tapa, «Agendar servicio» se ve al entrar
  // y los botones flotantes no tapan el botón ni los sellos de confianza. Incluye los dos computadores del dueño
  // (1349×642 y 1920×960), un iPad horizontal (1180×740) y un celular acostado (932×430).
  // Caras en la foto original de 1280×960 (x1, y1, x2, y2).
  const CARAS = [[224, 96, 372, 224], [948, 296, 1096, 410]];
  // Los botones flotantes: mientras «Llámanos» y «Escríbenos» quedarían sobre la foto, se ocultan (quedan los
  // círculos) y no dejan una zona invisible que llame; al bajar, vuelven. En el monitor del dueño no cambian.
  const fabEstado = (page) => page.evaluate(() => {
    const vis = (e) => e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0;
    const m = document.querySelector('.hero-media').getBoundingClientRect();
    const labels = [...document.querySelectorAll('.fab-label')];
    const sobreFoto = labels.filter(vis).filter((l) => { const r = l.getBoundingClientRect(); return r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top; }).length;
    const centro = (e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); };
    const zonaInvisible = labels.filter((l) => l.offsetWidth > 0 && !vis(l)).some((l) => centro(l)?.closest('.call-fab, .wa-fab'));
    return { visibles: labels.filter(vis).length, sobreFoto, zonaInvisible, circulos: !!centro(document.querySelector('.wa-fab__circle'))?.closest('.wa-fab') && !!centro(document.querySelector('.call-fab__circle'))?.closest('.call-fab') };
  });
  for (const [width, height] of [[1349, 642], [1366, 640], [1280, 600], [1536, 730], [1366, 700], [1024, 600], [1024, 700], [1180, 740], [1440, 900], [1920, 950], [1920, 960], [932, 430]]) {
    const { page } = await open({ width, height });
    await page.waitForTimeout(1300); // los botones flotantes entran con una animación corta
    const fe = await fabEstado(page);
    check(`${width}×${height}: «Llámanos» y «Escríbenos» no quedan sobre la foto`, fe.sobreFoto === 0, `${fe.sobreFoto} sobre la foto`);
    check(`${width}×${height}: las palabras ocultas no dejan una zona invisible que llame`, !fe.zonaInvisible);
    check(`${width}×${height}: los círculos de llamada y WhatsApp se pueden tocar`, fe.circulos);
    if (width === 1920) check(`${width}×${height}: en el monitor se ven «Llámanos» y «Escríbenos» al entrar`, fe.visibles === 2, `${fe.visibles} de 2`);
    const r = await page.evaluate((lista) => {
      const rect = (b) => [b.left, b.top, b.right, b.bottom];
      const box = (sel) => rect(document.querySelector(sel).getBoundingClientRect());
      const area = (a) => Math.max(0, a[2] - a[0]) * Math.max(0, a[3] - a[1]);
      const cut = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
      const media = box('.hero-media'), card = box('.hero__card'), trust = box('.hero__stage > .trust'), cta = box('.hero__cta');
      const pantalla = [0, 0, innerWidth, innerHeight];
      // Solo lo que se ve: las etiquetas ocultas no tapan nada
      const fabs = [...document.querySelectorAll('.fab-label, .call-fab__circle, .wa-fab__circle')].filter((e) => e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0).map((e) => rect(e.getBoundingClientRect()));
      // Con la foto recortada (object-fit: cover) se calcula el encuadre
      const imgEl = document.querySelector('.hero-media__img'), img = imgEl.getBoundingClientRect();
      const s = Math.max(img.width / 1280, img.height / 960);
      const [px, py] = getComputedStyle(imgEl).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      const offX = (1280 * s - img.width) * px, offY = (960 * s - img.height) * py;
      const encima = [card, trust, ...fabs];
      const caras = lista.map(([x1, y1, x2, y2]) => {
        const f = [img.left + x1 * s - offX, img.top + y1 * s - offY, img.left + x2 * s - offX, img.top + y2 * s - offY];
        const visible = cut(cut(f, media), pantalla);
        return { seVe: area(visible) / area(f), tapada: Math.max(...encima.map((e) => area(cut(visible, e)))) / area(f) };
      });
      const sellos = [...document.querySelectorAll('.hero__stage > .trust li')].map((li) => { const rg = document.createRange(); rg.selectNodeContents(li); return rect(rg.getBoundingClientRect()); });
      return {
        caras, montaFoto: area(cut(card, media)) + area(cut(trust, media)), ctaVisible: cta[3] <= innerHeight,
        tapaBoton: fabs.some((f) => area(cut(f, cta)) > 0), tapaSellos: sellos.filter((t) => fabs.some((f) => area(cut(f, t)) > 0)).length,
      };
    }, CARAS);
    check(`${width}×${height}: el texto y los sellos no montan la foto`, r.montaFoto === 0, `${Math.round(r.montaFoto)} px²`);
    r.caras.forEach((f, i) => {
      check(`${width}×${height}: la cara del técnico ${i + 1} se ve completa al entrar`, f.seVe >= 0.98, `${Math.round(f.seVe * 100)} %`);
      check(`${width}×${height}: nada tapa la cara del técnico ${i + 1}`, f.tapada === 0, `${Math.round(f.tapada * 100)} %`);
    });
    check(`${width}×${height}: «Agendar servicio» visible al entrar`, r.ctaVisible);
    check(`${width}×${height}: los botones flotantes no tapan el botón`, !r.tapaBoton);
    check(`${width}×${height}: los botones flotantes no tapan los sellos de confianza`, r.tapaSellos === 0, `${r.tapaSellos} sellos tapados`);
    if (width === 1349) {
      await page.evaluate(() => scrollTo(0, 450)); await page.waitForTimeout(600);
      const abajo = await fabEstado(page);
      check(`${width}×${height}: al bajar por la página vuelven «Llámanos» y «Escríbenos»`, abajo.visibles === 2, `${abajo.visibles} de 2`);
    }
    await page.close();
  }

  // 3d. Letras fijas: Firefox en Windows 7 y 8 no aplica el grosor de las letras variables y dibuja todo con un solo
  // grosor (los títulos se ven delgados). Se simula sirviendo, en lugar de cada letra variable, una copia de un solo
  // grosor. Ahí main.js debe pasar a las copias fijas; en un navegador normal no debe cambiar nada.
  {
    const pagina = async (file, { sinVariables = false, recordado = false, sinMainJs = false } = {}) => {
      const page = await browser.newPage({ viewport: { width: 1349, height: 642 } });
      await page.route('https://app.mantenplus.cl/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
      if (sinVariables) {
        for (const [variable, fija] of [['jakarta-latin', 'jakarta-latin-700'], ['inter-latin', 'inter-latin-400']]) {
          await page.route(`**/assets/fonts/${variable}.woff2`, (route) => route.fulfill({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(path.join(ROOT, 'assets/fonts', `${fija}.woff2`)) }));
        }
      }
      if (sinMainJs) await page.route('**/assets/js/main.js', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
      if (recordado) await page.addInitScript(() => localStorage.setItem('letras-fijas', '1'));
      await page.goto(`${ORIGIN}/${file}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      const r = await page.evaluate(() => ({
        clase: document.documentElement.classList.contains('letras-fijas'),
        recuerda: localStorage.getItem('letras-fijas'),
        copias: performance.getEntriesByType('resource').filter((e) => /fonts\/\w+-latin-\d+\.woff2/.test(e.name)).length,
        familia: getComputedStyle(document.querySelector('h1')).fontFamily.split(',')[0].replace(/"/g, ''),
        ancho: document.querySelector('h1').getBoundingClientRect().width,
        cargada: document.fonts.check('800 48px "Plus Jakarta Sans Fija"'),
      }));
      await page.close();
      return r;
    };
    const normal = await pagina('index.html');
    check('Letras: en un navegador normal no se usan ni se descargan las copias fijas', !normal.clase && normal.copias === 0 && normal.familia === 'Plus Jakarta Sans', JSON.stringify(normal));
    const sin = await pagina('index.html', { sinVariables: true });
    check('Letras: sin letras variables (Firefox en Windows 7) pasa a las copias fijas', sin.clase && sin.familia === 'Plus Jakarta Sans Fija' && sin.cargada, JSON.stringify(sin));
    check('Letras: con las copias fijas, el título tiene el mismo grosor que en un navegador normal', Math.abs(sin.ancho - normal.ancho) < 1, `${Math.round(sin.ancho)} px vs ${Math.round(normal.ancho)} px`);
    check('Letras: lo recuerda para la próxima visita', sin.recuerda === '1');
    const galeria = await pagina('galeria.html', { sinVariables: true });
    check('Letras: también en la galería', galeria.clase && galeria.familia === 'Plus Jakarta Sans Fija', JSON.stringify(galeria));
    const desdeInicio = await pagina('index.html', { recordado: true, sinMainJs: true });
    check('Letras: si ya lo recordaba, usa las copias fijas desde el inicio (script del <head>)', desdeInicio.clase);
    const corregido = await pagina('index.html', { recordado: true });
    check('Letras: si el navegador sí aplica el grosor, vuelve a la letra variable y lo olvida', !corregido.clase && corregido.recuerda === null, JSON.stringify(corregido));
    // Cada letra y grosor que usan las páginas tiene su copia fija (si se agrega otro grosor: tools/letras-fijas.py)
    for (const [file, width] of [['index.html', 1440], ['index.html', 390], ['galeria.html', 1440]]) {
      const { page } = await open({ width, height: 900 }, {}, file);
      const faltan = await page.evaluate(() => {
        const sinComillas = (s) => s.replace(/"/g, '').trim();
        const fijas = new Set([...document.fonts].filter((f) => / Fija$/.test(sinComillas(f.family))).map((f) => `${sinComillas(f.family).replace(/ Fija$/, '')} ${f.weight}`));
        const usadas = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
          if (!n.textContent.trim()) continue;
          const cs = getComputedStyle(n.parentElement); const fam = sinComillas(cs.fontFamily.split(',')[0]);
          if (fam === 'Inter' || fam === 'Plus Jakarta Sans') usadas.add(`${fam} ${cs.fontWeight}`);
        }
        return [...usadas].filter((u) => !fijas.has(u));
      });
      check(`Letras: ${file} ${width} px: cada grosor usado tiene su copia fija`, faltan.length === 0, faltan.join(', '));
      await page.close();
    }
  }

  // 4. Carrusel en móvil
  {
    const { page } = await open({ width: 390, height: 844 });
    await page.locator('.story').scrollIntoViewIfNeeded();
    await page.click('[data-story-next]'); await page.waitForTimeout(900);
    check('390 px: carrusel avanza con la flecha', await page.evaluate(() => document.querySelectorAll('[data-step]')[1].classList.contains('is-active')));
    await page.close();
  }

  // 5. Galería completa: filtro por categoría, sin carrusel
  {
    const { page } = await open({ width: 1440, height: 900 }, {}, 'galeria.html');
    const visibles = () => page.evaluate(() => [...document.querySelectorAll('[data-gallery-group]')].filter((g) => !g.hidden).map((g) => g.dataset.galleryGroup).join(','));
    check('Galería completa: tres categorías', (await visibles()) === 'instalacion,reparacion,mantenimiento');
    const agG = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /Agendar/.test(a.textContent)).map((a) => a.href));
    check('Galería completa: los botones «Agendar» marcan el origen', agG.length >= 3 && agG.every((h) => h.startsWith('https://app.mantenplus.cl/agendar/mantenplus?') && new URL(h).searchParams.get('fuente') === 'sitio-web'), agG.join(' '));
    await page.click('[data-gallery-filter="mantenimiento"]');
    check('Galería completa: el filtro muestra solo mantenimiento', (await visibles()) === 'mantenimiento');
    await page.click('[data-gallery-filter="todas"]');
    check('Galería completa: «Todas» vuelve a mostrar todo', (await visibles()) === 'instalacion,reparacion,mantenimiento');
    await page.close();
  }

  // 5b. Página de espera de «Agendar» (punto 49): mientras la app duerme (el ícono no carga) muestra el aviso; al
  // despertar entra sola al formulario con el mismo servicio, equipo y origen. Nunca envía a otro sitio.
  {
    let awake = false;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'es-CL' });
    await page.route('https://app.mantenplus.cl/favicon.png**', (route) => (awake ? route.fulfill({ status: 200, contentType: 'image/png', body: PNG }) : route.fulfill({ status: 503, contentType: 'text/html', body: '<p>durmiendo</p>' })));
    await page.route('https://app.mantenplus.cl/agendar/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Agenda</title>' }));
    const ir = encodeURIComponent('/agendar/mantenplus?servicio=reparacion&equipo=horno&fuente=sitio-web');
    await page.goto(`${ORIGIN}/agenda.html?ir=${ir}`);
    await page.waitForTimeout(1500);
    const txt = await page.evaluate(() => ({ h: document.querySelector('h1').textContent, visible: getComputedStyle(document.querySelector('[data-box]')).opacity === '1', lang: document.documentElement.lang }));
    check('Espera: mientras la app duerme muestra «Estamos preparando su agenda»', txt.h === 'Estamos preparando su agenda' && txt.visible && txt.lang === 'es', JSON.stringify(txt));
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map((x) => `${x.id} (${x.nodes.length})`));
    check('Espera: axe sin infracciones WCAG A/AA', v.length === 0, v.join(', '));
    awake = true;
    await page.waitForURL('https://app.mantenplus.cl/agendar/**', { timeout: 8000 });
    check('Espera: al despertar entra sola al formulario con servicio, equipo y origen', page.url() === 'https://app.mantenplus.cl/agendar/mantenplus?servicio=reparacion&equipo=horno&fuente=sitio-web', page.url());
    await page.close();
  }
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'en-US' });
    await page.clock.install();
    await page.route('https://app.mantenplus.cl/favicon.png**', (route) => route.fulfill({ status: 503, contentType: 'text/html', body: '' }));
    await page.goto(`${ORIGIN}/agenda.html?ir=${encodeURIComponent('https://otro-sitio.example/agendar/x')}`);
    await page.clock.runFor(2000);
    check('Espera: en inglés para un navegador en inglés', (await page.textContent('h1')) === 'Getting your booking ready…' && (await page.evaluate(() => document.documentElement.lang)) === 'en');
    check('Espera: sin aviso de demora antes de 90 s', await page.isHidden('[data-slow]'));
    await page.clock.runFor(90000);
    const slow = await page.evaluate(() => ({ text: document.querySelector('[data-slow-text]').textContent, wa: document.querySelector('[data-wa]').href, shown: !document.querySelector('[data-slow]').hidden }));
    check('Espera: a los 90 s ofrece WhatsApp', slow.shown && /WhatsApp/.test(slow.text) && slow.wa.startsWith('https://wa.me/56935402182?text='), JSON.stringify(slow));
    await page.route('https://app.mantenplus.cl/favicon.png**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
    await page.route('https://app.mantenplus.cl/agendar/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '' }));
    await page.clock.runFor(4000);
    await page.waitForURL('https://app.mantenplus.cl/**', { timeout: 8000 });
    check('Espera: un destino de otro sitio se cambia por la agenda de MantenPlus', page.url() === 'https://app.mantenplus.cl/agendar/mantenplus?fuente=sitio-web', page.url());
    await page.close();
  }

  // 6. Accesibilidad WCAG 2.1 A/AA (axe-core)
  for (const file of ['index.html', 'galeria.html']) {
    for (const width of [390, 1440]) {
      const { page } = await open({ width, height: 900 }, {}, file);
      await scrollAll(page); await page.waitForTimeout(500);
      await page.addScriptTag({ content: AXE });
      const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map((x) => `${x.id} (${x.nodes.length})`));
      check(`${file} ${width} px: axe sin infracciones WCAG A/AA`, v.length === 0, v.join(', '));
      await page.close();
    }
  }

  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} pruebas superadas`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
