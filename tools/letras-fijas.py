"""Copias fijas (un archivo por grosor) de las letras variables de la web.

Algunos navegadores no aplican el grosor de las letras variables: Firefox en Windows 7 y 8 dibuja todos los grosores
como el normal (400) y los títulos se ven delgados. main.js lo detecta y pone <html class="letras-fijas">; entonces
styles.css usa estas copias, que solo descargan esos navegadores. La licencia OFL de las letras permite estas copias
(no tienen nombres reservados) y sigue en assets/fonts/LICENSE-*.txt.

Uso: pip install fonttools brotli && python3 tools/letras-fijas.py  (reescribe assets/fonts/*-NNN.woff2)
"""
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FUENTES = Path(__file__).resolve().parent.parent / 'assets' / 'fonts'
# Grosores que usan las páginas (la prueba «letras fijas» de tests/sitio.cjs avisa si aparece uno sin su copia)
GROSORES = {'inter-latin': [400, 500, 600, 700], 'jakarta-latin': [700, 800]}

for nombre, grosores in GROSORES.items():
    for grosor in grosores:
        fuente = instancer.instantiateVariableFont(TTFont(FUENTES / f'{nombre}.woff2'), {'wght': grosor}, updateFontNames=True)
        fuente['OS/2'].usWeightClass = grosor
        fuente.flavor = 'woff2'
        destino = FUENTES / f'{nombre}-{grosor}.woff2'
        fuente.save(destino)
        print(f'{destino.name}: {destino.stat().st_size / 1024:.1f} KB')
