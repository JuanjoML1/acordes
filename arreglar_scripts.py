"""
arreglar_scripts.py
Comprueba que cada canción (canciones/<carpeta>/<fichero>.html) carga los
scripts que necesita, en este orden:

    ../../js/acordes.js        (detecta los acordes; sin él, transponer.js
    ../../js/transponer.js      falla y la letra no se ajusta al ancho)
    ../../js/cambiar_tema.js
    ../../js/metadata.js
    ../../js/diagramas.js      (popup con el diagrama de cada acorde)

Si falta alguno, lo añade en su sitio (justo antes del siguiente o después
del anterior), con el mismo sangrado y saltos de línea del fichero. No toca
nada más.

Uso (desde la carpeta del repositorio):
    python arreglar_scripts.py             -> arregla
    python arreglar_scripts.py --simular   -> solo dice qué arreglaría
"""

import argparse
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent
CARPETA_CANCIONES = BASE / "canciones"
SCRIPTS = ["acordes.js", "transponer.js", "cambiar_tema.js", "metadata.js", "diagramas.js"]

RE_SCRIPT = re.compile(r'([ \t]*)<script\s+src="\.\./\.\./js/([\w.-]+)"\s*>\s*</script>')


def arreglar(texto):
    """Devuelve (texto nuevo, [scripts añadidos])."""
    salto = "\r\n" if "\r\n" in texto else "\n"
    añadidos = []
    for i, nombre in enumerate(SCRIPTS):
        presentes = {m.group(2): m for m in RE_SCRIPT.finditer(texto)}
        if nombre in presentes:
            continue
        siguiente = next((presentes[s] for s in SCRIPTS[i + 1:] if s in presentes), None)
        anterior = next((presentes[s] for s in reversed(SCRIPTS[:i]) if s in presentes), None)
        if siguiente:
            sangrado = siguiente.group(1)
            etiqueta = f'{sangrado}<script src="../../js/{nombre}"></script>{salto}'
            texto = texto[:siguiente.start()] + etiqueta + texto[siguiente.start():]
        elif anterior:
            sangrado = anterior.group(1)
            etiqueta = f'{salto}{sangrado}<script src="../../js/{nombre}"></script>'
            texto = texto[:anterior.end()] + etiqueta + texto[anterior.end():]
        else:
            posicion = texto.lower().rfind("</html>")
            if posicion < 0:
                continue
            etiqueta = f'<script src="../../js/{nombre}"></script>{salto}'
            texto = texto[:posicion] + etiqueta + texto[posicion:]
        añadidos.append(nombre)
    return texto, añadidos


def main():
    parser = argparse.ArgumentParser(description="Añade los <script> que falten a las canciones.")
    parser.add_argument("--simular", action="store_true", help="No escribe nada, solo informa.")
    args = parser.parse_args()

    arregladas = 0
    for ruta in sorted(CARPETA_CANCIONES.rglob("*.html")):
        with open(ruta, encoding="utf8", newline="") as f:
            original = f.read()
        nuevo, añadidos = arreglar(original)
        if not añadidos:
            continue
        arregladas += 1
        print(f"   ✓ {ruta.relative_to(CARPETA_CANCIONES).as_posix()}  (+ {', '.join(añadidos)})")
        if not args.simular:
            with open(ruta, "w", encoding="utf8", newline="") as f:
                f.write(nuevo)

    print()
    print(f"Canciones {'que se arreglarían' if args.simular else 'arregladas'}: {arregladas}")


if __name__ == "__main__":
    main()
