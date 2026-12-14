#!/usr/bin/env python3
"""Genera privacidad.html (punto 8) con la cabecera y el pie de galeria.html. Uso: python3 tools/privacidad.py"""
import re, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
base = (R / "galeria.html").read_text(encoding="utf-8")
T = "Política de privacidad · MantenPlus"
D = "Cómo MantenPlus usa y protege los datos personales de sus clientes: qué datos pedimos, para qué, quién los procesa, cuánto tiempo los guardamos y cómo ejercer tus derechos."
U = "https://mantenplus.cl/privacidad.html"
meta = f'''  <title>{T}</title>
  <meta name="description" content="{D}">
  <meta name="theme-color" content="#FFFFFF">
  <link rel="canonical" href="{U}">

  <!-- Open Graph / redes -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_CL">
  <meta property="og:site_name" content="MantenPlus">
  <meta property="og:title" content="{T}">
  <meta property="og:description" content="{D}">
  <meta property="og:url" content="{U}">'''
main = '''  <main id="contenido">
    <section class="section seo-page" aria-labelledby="priv-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="Ruta de navegación"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Política de privacidad</span></nav>
        <header class="section-head">
          <p class="kicker">Tus datos</p>
          <h1 class="section-title" id="priv-title">Política de privacidad</h1>
          <p class="section-lead">Cómo usamos y cuidamos los datos que nos entregas al agendar un servicio. Última actualización: 8 de diciembre de 2026.</p>
        </header>

        <div class="legal">
          <h2>1. Quién es responsable de tus datos</h2>
          <p>MantenPlus es el nombre comercial de Servicios Integrales Varela, servicio técnico de electrodomésticos a domicilio en Santiago de Chile. Somos responsables de los datos que nos entregas. Para cualquier consulta sobre tus datos, escríbenos a <a href="mailto:contacto@mantenplus.cl">contacto@mantenplus.cl</a>.</p>

          <h2>2. Qué datos pedimos</h2>
          <ul>
            <li><strong>Al agendar:</strong> nombre, teléfono, correo (opcional), dirección y comuna, el equipo, la falla que nos cuentas y tu preferencia de día y hora.</li>
            <li><strong>En la visita:</strong> los datos del equipo (marca, modelo y número de serie), el trabajo realizado, los repuestos, los pagos, y el nombre, el RUT y la firma de quien recibe el trabajo.</li>
            <li><strong>Si nos escribes</strong> por WhatsApp, correo o teléfono: lo que nos cuentes para atenderte.</li>
          </ul>
          <p>No pedimos datos sensibles, como salud, creencias u origen. Nuestra web no usa cookies de publicidad ni de medición.</p>

          <h2>3. Para qué los usamos</h2>
          <ul>
            <li>Coordinar y realizar la visita, y avisarte cuando el técnico va en camino.</li>
            <li>Emitir la orden de trabajo, la boleta o factura, y respaldar la garantía.</li>
            <li>Guardar el historial de tu equipo, que puedes ver con el código QR de tu orden de trabajo.</li>
            <li>Enviarte recordatorios de mantención, <strong>solo si los aceptaste</strong> al agendar. Para dejar de recibirlos, responde el correo con la palabra BAJA.</li>
            <li>Responder tus consultas y reclamos.</li>
          </ul>
          <p><strong>No vendemos, arrendamos ni cedemos tus datos</strong>, y no los usamos para publicidad de terceros.</p>

          <h2>4. Con qué autorización</h2>
          <p>Usamos tus datos con la autorización que nos das al marcar la casilla del formulario, y para cumplir obligaciones legales, como las tributarias y la garantía que exige la Ley del Consumidor. Puedes retirar tu autorización cuando quieras, escribiéndonos. Esto no afecta lo que ya hicimos con ella.</p>

          <h2>5. Quién más procesa tus datos</h2>
          <p>Para funcionar, usamos estos servicios. Cada uno procesa los datos solo para prestarnos su servicio:</p>
          <ul>
            <li><strong>Render</strong> (Estados Unidos): aloja nuestro sistema de gestión.</li>
            <li><strong>Neon</strong> (Estados Unidos): guarda la base de datos.</li>
            <li><strong>Brevo</strong> (Unión Europea): envía los correos de confirmación y recordatorios.</li>
            <li><strong>GitHub Pages</strong> (Estados Unidos): publica esta página web.</li>
            <li><strong>OpenStreetMap o Google Maps</strong>: ubican tu dirección en el mapa para planificar la ruta.</li>
            <li><strong>WhatsApp</strong> (Meta), si nos escribes por ahí.</li>
          </ul>
          <p>Algunos de estos servicios están fuera de Chile. Por eso, tus datos pueden guardarse o procesarse en el extranjero.</p>

          <h2>6. Cuánto tiempo los guardamos</h2>
          <ul>
            <li><strong>El historial de tus servicios</strong> se guarda mientras seas nuestro cliente, para respaldar la garantía y el historial de tus equipos.</li>
            <li><strong>Las boletas, facturas y sus antecedentes</strong> se guardan por el plazo que exige la ley tributaria.</li>
            <li><strong>Ubicación al firmar:</strong> cuando firmas la orden de trabajo, el teléfono del técnico registra una sola vez su ubicación, para confirmar que la visita se hizo en tu dirección. El punto exacto se borra a los 6 meses, salvo que haya un reclamo abierto sobre esa visita.</li>
          </ul>
          <p>Si nos pides eliminar tus datos, lo hacemos, salvo lo que la ley nos obligue a conservar.</p>

          <h2>7. Tus derechos</h2>
          <p>Puedes pedirnos, sin costo:</p>
          <ul>
            <li><strong>Acceso:</strong> saber qué datos tuyos tenemos.</li>
            <li><strong>Corrección:</strong> corregir los que estén incorrectos o incompletos.</li>
            <li><strong>Eliminación:</strong> borrar tus datos, salvo los que la ley nos obligue a conservar.</li>
            <li><strong>Oposición:</strong> dejar de recibir recordatorios u otras comunicaciones.</li>
          </ul>
          <p>Escríbenos a <a href="mailto:contacto@mantenplus.cl">contacto@mantenplus.cl</a> con tu nombre y tu teléfono o correo, para identificarte. Te responderemos en el plazo que fija la ley.</p>

          <h2>8. Cómo los protegemos</h2>
          <p>La web y el sistema usan conexión cifrada (https). Solo nuestro personal entra al sistema, con usuario y contraseña, y cada persona ve lo que necesita para su trabajo. La base de datos tiene copias de respaldo.</p>

          <h2>9. Cambios a esta política</h2>
          <p>Esta política se rige por la Ley 19.628 sobre Protección de la Vida Privada. La actualizaremos cuando entre en vigencia la Ley 21.719, el 15 de octubre de 2027, o cuando cambie nuestra forma de trabajar. Siempre verás aquí la fecha de la última actualización.</p>
        </div>
      </div>
    </section>
  </main>
'''
out = re.sub(r'  <title>.*?<meta property="og:url" content="[^"]*">', lambda m: meta, base, count=1, flags=re.S)
out = re.sub(r'  <main id="contenido">.*?  </main>\n', lambda m: main, out, count=1, flags=re.S)
(R / "privacidad.html").write_text(out, encoding="utf-8")
