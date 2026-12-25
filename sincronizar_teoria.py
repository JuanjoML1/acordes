"""
sincronizar_teoria.py
Copia del portal de teoría (repositorio hermano ../teoria_musical) lo que
necesitan los diagramas de acordes de las canciones, y lo empaqueta en un
solo fichero: js/teoria-acordes.js

  datos/acordes-guitarra.js   las posiciones de los apuntes
  js/motor-acordes.js         nombres de acordes y cálculo de posiciones
  js/diagrama.js              dibujo del diagrama (SVG)
  js/sonido.js                el ▶ para escucharlo

Van envueltos en una función, para que sus nombres no choquen con los del
cancionero (los dos tienen, por ejemplo, una función nombreNota): desde
fuera solo se ve window.TeoriaAcordes. Así cada cancionero lleva su copia
y funciona también en local, sin cargar nada de otro repositorio.

Ejecútalo cuando cambies el diccionario de acordes en teoria_musical:
    python sincronizar_teoria.py
"""

from pathlib import Path

BASE = Path(__file__).resolve().parent
TEORIA = BASE.parent / "teoria_musical"
DESTINO = BASE / "js" / "teoria-acordes.js"

FICHEROS = ["datos/acordes-guitarra.js", "js/motor-acordes.js", "js/diagrama.js", "js/sonido.js"]
EXPORTA = ["leerCifrado", "escribirCifrado", "posiciones", "asignarDedos", "dibujarDiagrama",
           "tocarPosicion", "INSTRUMENTOS", "nombreNota"]


def main():
    if not TEORIA.is_dir():
        raise SystemExit(f"No encuentro el portal de teoría en {TEORIA}")
    partes = [
        "/* =====================================================",
        "   teoria-acordes.js  —  NO EDITAR A MANO",
        "   Generado por sincronizar_teoria.py a partir de teoria_musical:",
        *[f"     {f}" for f in FICHEROS],
        "   Todo va dentro de una función: fuera solo se ve window.TeoriaAcordes.",
        "   ===================================================== */",
        "window.TeoriaAcordes = (function () {",
        '"use strict";',
    ]
    for f in FICHEROS:
        texto = (TEORIA / f).read_text(encoding="utf8")
        partes += ["", f"/* ----- {f} ----- */", texto.rstrip()]
    partes += ["", "return { " + ", ".join(EXPORTA) + " };", "})();", ""]
    DESTINO.write_text("\n".join(partes), encoding="utf8", newline="\n")
    print(f"Creado {DESTINO.relative_to(BASE)} ({DESTINO.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
