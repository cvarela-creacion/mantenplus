"""Textos de las páginas de SEO local (punto 13). Los usa tools/paginas-seo.py.

Reglas: sin precios ni promesas no confirmadas; marcas con la fórmula «Especialistas en» y
siempre aclarando que MantenPlus es un servicio técnico independiente (no oficial).
"""

GARANTIA = (
    "¿Qué garantía tiene la reparación?",
    "Te entregamos por escrito el detalle del trabajo y su garantía de 30 días hábiles, el plazo "
    "que fija la Ley del Consumidor. Cubre el trabajo realizado y los repuestos que instalamos.",
)
OFICIAL = (
    "¿Son servicio técnico oficial de estas marcas?",
    "No. Somos un servicio técnico independiente, especializado en estas marcas.",
)
CONVIENE = (
    "¿Conviene reparar o comprar uno nuevo?",
    "Depende de la falla y del equipo. En la visita te mostramos la falla y el presupuesto antes "
    "de reparar, para que decidas con información. Si no conviene, te lo decimos.",
)


def _wa(texto: str) -> str:
    return texto.replace(" ", "%20").replace(",", "%2C")


def equipo(archivo, eq, icono, kicker, h1, enlace, description, lead, fallas, faq, cierre, wa):
    return {
        "archivo": archivo, "equipo": eq, "icono": icono, "kicker": kicker, "h1": h1,
        "enlace": enlace, "title": f"{h1} · MantenPlus", "description": description, "lead": lead,
        "fallas": fallas, "faq": faq, "cierre": cierre,
        "wa": _wa(f"Hola MantenPlus, necesito reparar mi {wa}."),
    }


AVISO_MARCA = (
    '        <p class="seo-disclaimer">MantenPlus es un servicio técnico independiente: no somos '
    "servicio técnico oficial de {marca}. Somos especialistas en sus equipos.</p>\n\n"
)


def marca(nombre, equipos, lead_extra, faq_extra):
    archivo = f"servicio-tecnico-{nombre.lower()}.html"
    h1 = f"Servicio técnico para {nombre} a domicilio en Santiago"
    return {
        "archivo": archivo, "icono": "i-wrench", "kicker": f"Especialistas en {nombre}",
        "h1": h1, "enlace": f"Equipos {nombre}",
        "title": f"Servicio técnico independiente para {nombre} en Santiago · MantenPlus",
        "description": (
            f"Reparación, mantención e instalación de electrodomésticos {nombre} a domicilio en "
            "Santiago. Servicio técnico independiente, especialistas en la marca. Diagnóstico y "
            "presupuesto antes de reparar."
        ),
        "lead": (
            f"Reparamos, mantenemos e instalamos equipos {nombre} en tu casa. {lead_extra} "
            "Te mostramos la falla y el presupuesto antes de reparar."
        ),
        "lista_titulo": f"Equipos {nombre} que atendemos",
        "fallas": equipos,
        "faq": [faq_extra, GARANTIA, OFICIAL],
        "cierre": f"¿Tu equipo {nombre} tiene una falla? Agenda la visita en línea.",
        "wa": _wa(f"Hola MantenPlus, tengo un equipo {nombre} con una falla."),
        "aviso": AVISO_MARCA.format(marca=nombre),
    }


EQUIPOS = [
    equipo(
        "reparacion-lavadoras.html", "lavadora", "a-lavadora", "Lavadoras y secadoras",
        "Reparación de lavadoras a domicilio en Santiago", "Lavadoras y secadoras",
        "Reparación y mantención de lavadoras, secadoras y lavasecadoras a domicilio en Santiago. "
        "Especialistas en Bosch, Siemens, Miele y otras marcas de alta gama. Diagnóstico y "
        "presupuesto antes de reparar.",
        "Lavadoras de carga frontal y superior, lavasecadoras y secadoras de condensación o bomba "
        "de calor. Vamos a tu casa, encontramos la falla y te damos el presupuesto antes de reparar.",
        [
            ("No centrifuga", "Escobillas o motor gastados, ropa desbalanceada o un sensor que falla."),
            ("No desagua o queda con agua", "Bomba de desagote o filtro obstruidos, o la manguera doblada."),
            ("Pierde agua", "Fuelle de la puerta roto, mangueras sueltas o la cuba con fisuras."),
            ("Ruidos fuertes al girar", "Rodamientos, amortiguadores o un objeto atrapado en el tambor."),
            ("Muestra un código de error", "Leemos el código y revisamos la pieza que indica, sin adivinar."),
            ("No enciende o no calienta", "Placa electrónica, cierre de la puerta o resistencia de calefacción."),
        ],
        [
            ("¿Reparan lavadoras encastradas o bajo cubierta?",
             "Sí. Atendemos lavadoras y lavasecadoras encastrables y bajo cubierta. Cuando hay que "
             "sacarlas del mueble, lo hacemos con cuidado y las dejamos instaladas como estaban."),
            ("¿Conviene reparar o comprar una nueva?", CONVIENE[1]),
            GARANTIA, OFICIAL,
        ],
        "¿Tu lavadora tiene una falla? Agenda la visita en línea.", "lavadora",
    ),
    equipo(
        "reparacion-refrigeradores.html", "refrigerador", "a-refrigerador", "Refrigeradores",
        "Reparación de refrigeradores a domicilio en Santiago", "Refrigeradores",
        "Reparación y mantención de refrigeradores No Frost, side by side, french door y empotrados "
        "a domicilio en Santiago. Diagnóstico y presupuesto antes de reparar.",
        "Refrigeradores No Frost, side by side, french door y empotrados. Revisamos compresor, "
        "sensores, ventiladores y placa electrónica en tu casa, y te damos el presupuesto antes de reparar.",
        [
            ("No enfría o enfría poco", "Ventilador, sensor de temperatura, falta de gas o compresor."),
            ("Forma hielo en el fondo", "Falla del sistema de descongelado: resistencia, sensor o temporizador."),
            ("Gotea agua", "Desagüe del descongelado tapado o burletes de la puerta gastados."),
            ("Ruido del motor o ventilador", "Ventiladores con hielo o desgaste, o el compresor trabajando de más."),
            ("No enciende o la pantalla falla", "Placa electrónica, alimentación o el panel de control."),
            ("El dispensador no funciona", "Válvula de agua, filtro o línea de agua congelada."),
        ],
        [
            ("¿Reparan refrigeradores empotrados o panelados?",
             "Sí. Atendemos refrigeradores empotrados y panelables. Si hay que moverlos del mueble, "
             "lo hacemos con cuidado y los dejamos instalados como estaban."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu refrigerador tiene una falla? Agenda la visita en línea.", "refrigerador",
    ),
    equipo(
        "reparacion-lavavajillas.html", "lavavajillas", "a-lavavajillas", "Lavavajillas",
        "Reparación de lavavajillas a domicilio en Santiago", "Lavavajillas",
        "Reparación y mantención de lavavajillas de libre instalación y panelables a domicilio en "
        "Santiago. Especialistas en marcas de alta gama. Diagnóstico y presupuesto antes de reparar.",
        "Lavavajillas de libre instalación, integrables y panelables. Revisamos bombas, aspersores, "
        "resistencias y sistemas de secado en tu casa, y te damos el presupuesto antes de reparar.",
        [
            ("No desagua", "Filtro o bomba de desagote obstruidos, o la manguera de salida tapada."),
            ("No seca la vajilla", "Resistencia, ventilador de secado o falta de abrillantador."),
            ("Deja residuos o lava mal", "Aspersores tapados, bomba de lavado o filtros sucios."),
            ("Pierde agua", "Burletes, mangueras o el sistema de protección contra fugas activado."),
            ("Muestra un código de error", "Leemos el código y revisamos la pieza que indica, sin adivinar."),
            ("No calienta el agua", "Resistencia o sensor de temperatura."),
        ],
        [
            ("¿Reparan lavavajillas panelados?",
             "Sí. Atendemos lavavajillas integrables y panelables. Sacamos el equipo del mueble con "
             "cuidado y lo dejamos con su panel instalado como estaba."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu lavavajillas tiene una falla? Agenda la visita en línea.", "lavavajillas",
    ),
    equipo(
        "reparacion-cocinas.html", "cocina", "a-cocina", "Cocinas",
        "Reparación de cocinas a domicilio en Santiago", "Cocinas",
        "Reparación y mantención de cocinas de piso con quemadores, parrillas y horno a domicilio "
        "en Santiago. Diagnóstico y presupuesto antes de reparar.",
        "Cocinas de piso con quemadores y parrillas, con o sin horno incluido. Revisamos el "
        "encendido, los quemadores, las perillas y el horno en tu casa, y te damos el presupuesto "
        "antes de reparar.",
        [
            ("Un quemador no enciende", "Bujía, módulo de encendido o el quemador obstruido."),
            ("El chispero suena sin parar", "Humedad, suciedad o el interruptor de la perilla."),
            ("La llama se apaga al soltar la perilla", "Termocupla o sensor de llama."),
            ("Llama débil o amarilla", "Quemador sucio, obstruido o mal armado."),
            ("El horno no calienta o cuece disparejo", "Encendido, termostato o quemador del horno."),
            ("La puerta del horno no cierra bien", "Bisagras o burlete gastados."),
        ],
        [
            ("¿Qué diferencia hay entre una cocina y una encimera?",
             "La cocina va apoyada en el piso, con los quemadores arriba y muchas veces con horno "
             "abajo. La encimera va empotrada en la cubierta del mueble. Atendemos las dos."),
            ("¿Qué hago si siento olor a gas?",
             "No enciendas nada ni toques interruptores. Cierra la llave de paso, abre las ventanas, "
             "sal y llama a la emergencia de tu compañía de gas. La visita se agenda después, "
             "cuando el lugar esté seguro."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu cocina tiene una falla? Agenda la visita en línea.", "cocina",
    ),
    equipo(
        "reparacion-hornos.html", "horno", "a-horno", "Hornos",
        "Reparación de hornos a domicilio en Santiago", "Hornos",
        "Reparación y mantención de hornos eléctricos, multifunción, a vapor y pirolíticos a "
        "domicilio en Santiago. Diagnóstico y presupuesto antes de reparar.",
        "Hornos eléctricos, multifunción, a vapor y pirolíticos, empotrados o de libre instalación. "
        "Revisamos resistencias, termostatos, ventiladores y cierres en tu casa.",
        [
            ("No calienta", "Resistencia cortada, termostato o placa electrónica."),
            ("Cocción dispareja", "Ventilador de convección, resistencia trasera o sensor de temperatura."),
            ("El ventilador hace ruido o no gira", "Motor del ventilador o su rodamiento."),
            ("La puerta no cierra bien", "Bisagras, burlete o el bloqueo de la limpieza pirolítica."),
            ("Muestra un código de error", "Leemos el código y revisamos la pieza que indica, sin adivinar."),
            ("Hace saltar el automático", "Resistencia en cortocircuito o un cable dañado."),
        ],
        [
            ("¿Reparan hornos a vapor y pirolíticos?",
             "Sí. Atendemos hornos a vapor, combinados y con limpieza pirolítica, empotrados en "
             "columna o bajo cubierta."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu horno tiene una falla? Agenda la visita en línea.", "horno",
    ),
    equipo(
        "reparacion-encimeras.html", "encimera", "a-encimera", "Encimeras",
        "Reparación de encimeras a domicilio en Santiago", "Encimeras",
        "Reparación de encimeras de inducción, vitrocerámicas y a gas a domicilio en Santiago. "
        "Diagnóstico y presupuesto antes de reparar.",
        "Encimeras de inducción, vitrocerámicas y a gas. Revisamos zonas que no encienden, errores "
        "de placa y el encendido eléctrico en tu casa, y te damos el presupuesto antes de reparar.",
        [
            ("Una zona no enciende", "Módulo de potencia, bobina de inducción o resistencia."),
            ("Muestra un código de error", "Leemos el código y revisamos la pieza que indica, sin adivinar."),
            ("Se apaga sola", "Sobrecalentamiento por ventilación, sensor o la placa electrónica."),
            ("El panel táctil no responde", "Panel de control, suciedad en los sensores o la placa."),
            ("El chispero no enciende (gas)", "Bujía, módulo de encendido o el interruptor de la perilla."),
            ("Hace saltar el automático", "Módulo de potencia o conexión eléctrica dañada."),
        ],
        [
            ("¿Reparan encimeras de inducción?",
             "Sí. Revisamos los módulos de potencia, las bobinas y la placa de control de las "
             "encimeras de inducción."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu encimera tiene una falla? Agenda la visita en línea.", "encimera",
    ),
    equipo(
        "reparacion-campanas.html", "campana", "a-campana", "Campanas",
        "Reparación de campanas a domicilio en Santiago", "Campanas",
        "Reparación y mantención de campanas murales, de isla y extractores a domicilio en "
        "Santiago, con limpieza profunda de filtros. Diagnóstico y presupuesto antes de reparar.",
        "Campanas murales, de isla, integradas y extractores. Revisamos motores, iluminación y "
        "controles, y hacemos limpieza profunda de filtros en tu casa.",
        [
            ("Pierde succión", "Filtros saturados de grasa, ducto obstruido o el motor gastado."),
            ("Hace mucho ruido", "Motor o turbina con desgaste, o piezas sueltas."),
            ("Las luces no encienden", "Ampolletas o módulos LED, o su transformador."),
            ("Los botones no responden", "Panel de control o placa electrónica."),
            ("Gotea grasa", "Filtros saturados o el ducto con grasa acumulada."),
            ("No enciende", "Alimentación, placa o el motor."),
        ],
        [
            ("¿Hacen mantención y limpieza de campanas?",
             "Sí. Hacemos limpieza profunda de filtros y revisión del motor, también en campanas de "
             "isla."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu campana tiene una falla? Agenda la visita en línea.", "campana",
    ),
    equipo(
        "reparacion-cafeteras.html", "cafetera", "a-cafetera", "Cafeteras",
        "Reparación de cafeteras a domicilio en Santiago", "Cafeteras",
        "Reparación y mantención de cafeteras automáticas y empotradas a domicilio en Santiago. "
        "Miele, Bosch y otras marcas. Diagnóstico y presupuesto antes de reparar.",
        "Cafeteras automáticas de libre instalación y empotradas en columna. Revisamos el molinillo, "
        "la bomba, el grupo de café y el sistema de leche en tu casa, y te damos el presupuesto "
        "antes de reparar.",
        [
            ("No muele o hace ruido al moler", "Molinillo trabado, gastado o con un objeto adentro."),
            ("No sale café o sale muy poco", "Grupo de café sucio, conductos con sarro o la bomba."),
            ("Pierde agua", "Sellos gastados, una manguera suelta o el estanque mal puesto."),
            ("El café sale frío", "Calentador, sensor de temperatura o sarro acumulado."),
            ("No hace espuma o no sale vapor", "Boquilla o conducto de leche tapados, o la válvula de vapor."),
            ("Pide descalcificar o muestra un error", "Leemos el aviso y revisamos la pieza que indica, sin adivinar."),
        ],
        [
            ("¿Atienden cafeteras empotradas?",
             "Sí. Atendemos cafeteras integradas en columna. Las sacamos del mueble con cuidado y las "
             "dejamos instaladas como estaban."),
            ("¿Cada cuánto hay que descalcificar la cafetera?",
             "Depende del uso y de la dureza del agua. Muchas cafeteras avisan cuando toca: no "
             "conviene dejarlo pasar, porque el sarro tapa los conductos y exige más a la bomba."),
            CONVIENE, GARANTIA, OFICIAL,
        ],
        "¿Tu cafetera tiene una falla? Agenda la visita en línea.", "cafetera",
    ),
]

def _eq(*nombres):
    textos = {
        "Lavadoras y secadoras": "Carga frontal, lavasecadoras y secadoras de condensación o bomba de calor.",
        "Lavavajillas": "De libre instalación, integrables y panelables.",
        "Refrigeradores": "No Frost, side by side, french door y empotrados.",
        "Hornos": "Multifunción, a vapor y pirolíticos, empotrados.",
        "Encimeras": "Inducción, vitrocerámica y gas.",
        "Campanas": "Murales, de isla e integradas.",
        "Cafeteras empotradas": "Cafeteras automáticas integradas en columna.",
    }
    return [(n, textos[n]) for n in nombres]


MARCAS = [
    marca("Bosch", _eq("Lavadoras y secadoras", "Lavavajillas", "Refrigeradores", "Hornos", "Encimeras", "Campanas"),
          "Atendemos equipos de libre instalación y encastrables.",
          ("¿Atienden equipos Bosch encastrables?",
           "Sí. Atendemos equipos Bosch encastrables y panelables, y los dejamos instalados como estaban.")),
    marca("Siemens", _eq("Lavadoras y secadoras", "Lavavajillas", "Refrigeradores", "Hornos", "Encimeras", "Campanas"),
          "Atendemos equipos de libre instalación y encastrables.",
          ("¿Atienden equipos Siemens encastrables?",
           "Sí. Atendemos equipos Siemens encastrables y panelables, y los dejamos instalados como estaban.")),
    marca("Miele", _eq("Lavadoras y secadoras", "Lavavajillas", "Hornos", "Encimeras", "Campanas", "Cafeteras empotradas"),
          "Equipos de alta gama que piden un diagnóstico cuidadoso.",
          ("¿Atienden lavadoras y secadoras Miele?",
           "Sí. Atendemos lavadoras, lavasecadoras y secadoras Miele, en reparación y en mantención.")),
    marca("Neff", _eq("Hornos", "Encimeras", "Lavavajillas", "Campanas", "Refrigeradores"),
          "Especialistas en su línea de cocina empotrada.",
          ("¿Atienden hornos Neff empotrados?",
           "Sí. Atendemos hornos Neff empotrados en columna o bajo cubierta.")),
    marca("Gaggenau", _eq("Hornos", "Encimeras", "Campanas", "Lavavajillas", "Refrigeradores", "Cafeteras empotradas"),
          "Cocinas de alta gama, empotradas y paneladas.",
          ("¿Atienden equipos Gaggenau empotrados?",
           "Sí. Trabajamos con cuidado en cocinas de alta gama y dejamos los equipos instalados como estaban.")),
    marca("AEG", _eq("Lavadoras y secadoras", "Lavavajillas", "Hornos", "Encimeras", "Campanas", "Refrigeradores"),
          "Atendemos equipos de libre instalación y encastrables.",
          ("¿Atienden secadoras AEG con bomba de calor?",
           "Sí. Atendemos secadoras de condensación y con bomba de calor.")),
]

PAGINAS = EQUIPOS + MARCAS
