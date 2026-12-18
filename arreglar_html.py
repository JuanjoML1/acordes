"""
arreglar_html.py
Arreglo puntual de las canciones (se puede ejecutar varias veces sin problema):

1. Escribe el título de la canción dentro de <title> (sacado de los
   metadatos JSON), para que la pestaña, los marcadores y Google lo vean
   aunque no se ejecute JavaScript.
2. Mueve los <script> que estaban después de </body> a justo antes de
   </body>, que es donde el HTML los admite.

No toca nada más del fichero y conserva los saltos de línea originales.

Uso (desde la carpeta del repositorio):
    python arreglar_html.py            -> muestra qué cambiaría, sin escribir
    python arreglar_html.py --aplicar  -> aplica los cambios
"""

import html
import json
import re
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
CARPETA = BASE / "canciones"
APLICAR = "--aplicar" in sys.argv

RE_META = re.compile(
    r'<script id="[^"]*-metadata" type="application/json">(.*?)</script>', re.S)
RE_TITLE = re.compile(r'(<title data-md="titulo">)(.*?)(</title>)', re.S)
RE_SCRIPTS_FUERA = re.compile(
    r'(?P<nl>\r?\n)(?P<ind>[ \t]*)</body>(?P<scripts>(?:\s*<script\b[^>]*>\s*</script>)+)(?P<fin>\s*</html>)')


def arreglar(texto):
    nuevo = texto

    # 1. Título estático
    m = RE_META.search(nuevo)
    if m:
        try:
            titulo = json.loads(m.group(1)).get("titulo")
        except json.JSONDecodeError:
            titulo = None
        if titulo not in (None, ""):
            nuevo = RE_TITLE.sub(
                lambda t: t.group(1) + html.escape(str(titulo), quote=False) + t.group(3),
                nuevo, count=1)

    # 2. Scripts dentro de <body>
    def mover(s):
        nl, ind = s.group("nl"), s.group("ind")
        scripts = re.findall(r'<script\b[^>]*>\s*</script>', s.group("scripts"))
        bloque = "".join(nl + ind + "    " + sc for sc in scripts)
        return bloque + nl + ind + "</body>" + s.group("fin")

    nuevo = RE_SCRIPTS_FUERA.sub(mover, nuevo, count=1)
    return nuevo


def main():
    cambiados = 0
    total = 0
    for ruta in sorted(CARPETA.rglob("*.html")):
        total += 1
        with open(ruta, encoding="utf-8", newline="") as f:
            texto = f.read()
        nuevo = arreglar(texto)
        if nuevo != texto:
            cambiados += 1
            if APLICAR:
                with open(ruta, "w", encoding="utf-8", newline="") as f:
                    f.write(nuevo)
            elif cambiados <= 10:
                print("cambiaría:", ruta.relative_to(BASE))
    accion = "modificados" if APLICAR else "por modificar (usa --aplicar)"
    print(f"{cambiados} de {total} ficheros {accion}")


if __name__ == "__main__":
    main()
