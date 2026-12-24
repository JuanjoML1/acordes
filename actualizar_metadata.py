"""
actualizar_metadata.py
Mete en cada canción (canciones/<carpeta>/<fichero>.html) los metadatos de
ignore/Acordes_metadatos.xlsx, el Excel de tres tablas creado con
migrar_excel.py:

  Canciones  título, autor, tono, cejilla, carpeta, ruta
  Álbumes    autor, álbum, año
  Pistas     canción ("Título (Autor)"), álbum, con, nº, año, link

En cada HTML:
  - reescribe el bloque <script id="jml-metadata" type="application/json">
    (lo crea si no existe), con la misma estructura de siempre (versión 2);
  - deja vacío el <title data-md="titulo">: el título lo pone metadata.js;
  - no toca nada más del fichero y solo lo guarda si algo ha cambiado.

No hace falta abrir y guardar el Excel en Excel después de crearlo: las
columnas con fórmula (carpeta, ruta, clave, nombre, id) se calculan aquí
igual que en Excel.

Uso (desde la carpeta del repositorio; el Excel puede estar abierto):
    python actualizar_metadata.py             -> actualiza las canciones
    python actualizar_metadata.py --simular   -> solo dice qué cambiaría
"""

import argparse
import html as html_lib
import json
import re
from copy import deepcopy
from pathlib import Path

from openpyxl import load_workbook

# ============================================================
# CONFIGURACIÓN
# ============================================================

BASE = Path(__file__).resolve().parent

EXCEL = BASE / "ignore" / "Acordes_metadatos.xlsx"
CARPETA_CANCIONES = BASE / "canciones"

ID_METADATA = "jml-metadata"
NOMBRE_SINGLE = "Single"   # lo que se muestra como álbum en las canciones sueltas

PLANTILLA = {
    "metadata_version": 2,
    "titulo": None,
    "musica": {
        "tono": None,
        "cejilla": None
    },
    "origen": [],
    "enlaces": {
        "youtube": []
    }
}

RE_BLOQUE = re.compile(
    r'(<script\b[^>]*\bid="' + ID_METADATA + r'"[^>]*>)(.*?)(</script>)', re.S)
RE_TITLE = re.compile(r'(<title\b[^>]*>)(.*?)(</title>)', re.S)


# ============================================================
# UTILIDADES
# ============================================================

def limpiar(valor):
    """Celdas vacías → None; quita espacios sobrantes."""
    if isinstance(valor, str):
        valor = valor.strip()
        return valor or None
    return valor


def es_formula(valor):
    return isinstance(valor, str) and valor.startswith("=")


def slug(texto):
    """Igual que las fórmulas de carpeta y ruta del Excel."""
    t = str(texto).lower()
    for a, b in (("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u"), (" ", "_"),
                 ("¿", ""), ("?", ""), ("¡", ""), ("!", ""), (",", "")):
        t = t.replace(a, b)
    return t


def autor_principal(autor):
    """'Conchita, Bebe' → 'Conchita' (como TEXTBEFORE en la fórmula)."""
    return str(autor or "").split(",")[0].strip()


def sincronizar_metadata(plantilla, metadata):
    """Añade campos nuevos, conserva valores y elimina campos que ya no existen."""
    if isinstance(plantilla, dict):
        if not isinstance(metadata, dict):
            metadata = {}
        return {clave: sincronizar_metadata(valor, metadata.get(clave))
                for clave, valor in plantilla.items()}
    if isinstance(plantilla, list):
        return deepcopy(metadata) if isinstance(metadata, list) else deepcopy(plantilla)
    return deepcopy(metadata) if metadata is not None else deepcopy(plantilla)


def tipo_enlace(url):
    return "Spotify" if "spotify" in str(url).lower() else "YouTube"


# ============================================================
# LEER EL EXCEL
# ============================================================

def leer_tabla(wb, hoja):
    """Filas de una hoja como diccionarios (fórmulas sin calcular: texto '=...')."""
    if hoja not in wb.sheetnames:
        raise SystemExit(f"No existe la hoja '{hoja}' en {EXCEL.name}")
    filas = list(wb[hoja].iter_rows(values_only=True))
    cabecera = [str(c).strip() if c is not None else None for c in filas[0]]
    return [dict(zip(cabecera, f)) for f in filas[1:] if any(v is not None for v in f)]


def leer_excel(avisos):
    wb = load_workbook(EXCEL, read_only=True)   # sin data_only: se leen las fórmulas

    # --- Canciones ---
    canciones = {}          # clave → datos
    por_nombre = {}         # "Título (Autor)" → clave
    for fila in leer_tabla(wb, "Canciones"):
        titulo, autor = limpiar(fila.get("Título")), limpiar(fila.get("Autor"))
        if titulo is None:
            continue
        carpeta, ruta = fila.get("carpeta"), fila.get("ruta")
        # Columnas con fórmula: se calculan aquí; si están escritas a mano, se respetan
        carpeta = (slug(autor_principal(autor)) if es_formula(carpeta) or carpeta is None
                   else limpiar(carpeta))
        ruta = slug(titulo) + ".html" if es_formula(ruta) or ruta is None else limpiar(ruta)
        clave = f"{carpeta}/{ruta}"
        if clave in canciones:
            avisos.append(f"Dos filas de Canciones con el mismo fichero: {clave}")
            continue
        canciones[clave] = {"titulo": titulo, "autor": autor,
                            "tono": limpiar(fila.get("Tono")),
                            "cejilla": limpiar(fila.get("Cejilla")),
                            "html": limpiar(fila.get("html")),
                            "pistas": []}
        por_nombre[f"{titulo} ({autor})"] = clave

    # --- Álbumes ---
    albumes = {}
    for fila in leer_tabla(wb, "Álbumes"):
        autor, album = limpiar(fila.get("Autor")), limpiar(fila.get("Álbum"))
        if album is not None:
            albumes[f"{autor} — {album}"] = {"autor": autor, "album": album,
                                             "año": limpiar(fila.get("Año"))}

    # --- Pistas ---
    for n, fila in enumerate(leer_tabla(wb, "Pistas"), start=2):
        nombre = limpiar(fila.get("canción"))
        if nombre is None:
            continue
        clave = por_nombre.get(nombre)
        if clave is None:
            avisos.append(f"Pistas fila {n}: no hay ninguna canción '{nombre}' en Canciones")
            continue
        id_album = limpiar(fila.get("álbum"))
        if id_album is not None and id_album not in albumes:
            avisos.append(f"Pistas fila {n}: no existe el álbum '{id_album}' en Álbumes")
            continue
        canciones[clave]["pistas"].append({
            "album": albumes.get(id_album),
            "con": limpiar(fila.get("con")),
            "num": limpiar(fila.get("Nº")),
            "año": limpiar(fila.get("Año")),
            "link": limpiar(fila.get("link")),
        })

    wb.close()
    return canciones


# ============================================================
# CONSTRUIR LOS METADATOS DE UNA CANCIÓN
# ============================================================

def construir_origen(cancion):
    """
    Una entrada por pista, ordenadas por año:
      autor: el del álbum (o el de la canción, en los singles), con los
             colaboradores detrás ("Revólver, Amaral"), como hasta ahora;
      album: el álbum, o "Single" en las canciones sueltas.
    Si la canción no tiene pistas, una entrada solo con su autor.
    """
    origen = []
    for p in cancion["pistas"]:
        album = p["album"]
        autor = album["autor"] if album else autor_principal(cancion["autor"])
        if p["con"]:
            autor = f"{autor}, {p['con']}"
        origen.append({
            "autor": autor,
            "album": album["album"] if album else NOMBRE_SINGLE,
            "num": p["num"],
            "año": p["año"] if p["año"] is not None else (album["año"] if album else None),
        })
    if not origen:
        origen.append({"autor": cancion["autor"], "album": None, "num": None, "año": None})
    origen.sort(key=lambda e: (e["año"] is None, e["año"] or 0))
    return origen


def construir_enlaces(cancion):
    enlaces, vistos = [], set()
    for p in cancion["pistas"]:
        if p["link"] and p["link"] not in vistos:
            vistos.add(p["link"])
            enlaces.append({"tipo": tipo_enlace(p["link"]), "url": p["link"]})
    return enlaces


def leer_json(texto):
    try:
        return json.loads(texto)
    except Exception:
        return None   # vacío, corrupto o con formato de Python (None): se rehace


def json_con_formato(metadata, salto):
    texto = "\n" + json.dumps(metadata, indent=4, ensure_ascii=False) + "\n"
    return texto.replace("\n", salto)


def actualizar_html(texto, cancion):
    """Devuelve el HTML con los metadatos al día (y el <title> vacío)."""
    salto = "\r\n" if "\r\n" in texto else "\n"
    bloque = RE_BLOQUE.search(texto)
    anterior = leer_json(bloque.group(2)) if bloque else None

    metadata = sincronizar_metadata(PLANTILLA, anterior)
    metadata["metadata_version"] = PLANTILLA["metadata_version"]
    metadata["titulo"] = cancion["titulo"]
    metadata["musica"]["tono"] = cancion["tono"]
    metadata["musica"]["cejilla"] = "" if cancion["cejilla"] is None else str(cancion["cejilla"])
    metadata["origen"] = construir_origen(cancion)
    metadata["enlaces"]["youtube"] = construir_enlaces(cancion)

    json_nuevo = json_con_formato(metadata, salto)
    if bloque:
        texto = texto[:bloque.start(2)] + json_nuevo + texto[bloque.end(2):]
    else:
        # Si no hay bloque de metadatos, se crea al final del <head>
        posicion = texto.lower().find("</head>")
        if posicion < 0:
            raise ValueError("el HTML no tiene </head>")
        inicio_linea = texto.rfind("\n", 0, posicion) + 1
        script = (f'        <script id="{ID_METADATA}" type="application/json">'
                  f"{json_nuevo}</script>{salto}")
        texto = texto[:inicio_linea] + script + texto[inicio_linea:]

    # El <title data-md="titulo"> va vacío: lo rellena metadata.js con el JSON
    texto = RE_TITLE.sub(lambda m: m.group(1) + m.group(3) if "data-md" in m.group(1) else m.group(0),
                         texto, count=1)
    return texto, metadata


# ============================================================
# PROCESO
# ============================================================

def main():
    parser = argparse.ArgumentParser(description="Mete los metadatos del Excel en las canciones.")
    parser.add_argument("--simular", action="store_true", help="No escribe nada, solo informa.")
    parser.add_argument("--detalle", action="store_true",
                        help="Muestra también las canciones sin cambios.")
    args = parser.parse_args()

    print("=" * 60)
    print("ACTUALIZAR METADATA" + ("  (SIMULACIÓN)" if args.simular else ""))
    print("=" * 60)
    print(f"Leyendo {EXCEL.relative_to(BASE)}...")

    avisos = []
    canciones = leer_excel(avisos)
    print(f"Canciones en el Excel: {len(canciones)}")
    print()

    cuentas = {"actualizadas": 0, "sin cambios": 0, "sin HTML": 0, "errores": 0}
    sin_html_ok = []

    for clave, cancion in canciones.items():
        ruta = CARPETA_CANCIONES / clave
        if not ruta.is_file():
            cuentas["sin HTML"] += 1
            if cancion["html"] == "OK":
                sin_html_ok.append(clave)
            continue
        try:
            with open(ruta, encoding="utf8", newline="") as f:
                original = f.read()
            nuevo, metadata = actualizar_html(original, cancion)
            if nuevo == original:
                cuentas["sin cambios"] += 1
                if args.detalle:
                    print(f"   · {clave}")
                continue
            if not args.simular:
                with open(ruta, "w", encoding="utf8", newline="") as f:
                    f.write(nuevo)
            cuentas["actualizadas"] += 1
            print(f"   ✓ {clave}  ({len(metadata['origen'])} ediciones, "
                  f"{len(metadata['enlaces']['youtube'])} enlaces)")
        except Exception as e:
            cuentas["errores"] += 1
            print(f"   ❌ {clave}: {e}")

    # HTML que no están en el Excel
    en_excel = {c.lower() for c in canciones}
    fuera = sorted(p.relative_to(CARPETA_CANCIONES).as_posix()
                   for p in CARPETA_CANCIONES.rglob("*.html")
                   if p.relative_to(CARPETA_CANCIONES).as_posix().lower() not in en_excel
                   and "plantilla" not in p.name)

    print()
    print("=" * 60)
    print("RESUMEN" + ("  (SIMULACIÓN: no se ha escrito nada)" if args.simular else ""))
    print("=" * 60)
    for clave, valor in cuentas.items():
        print(f"{clave[0].upper() + clave[1:]:<21}: {valor}")
    print(f"{'HTML fuera del Excel':<21}: {len(fuera)}")

    if sin_html_ok:
        print("\nMarcadas html=OK en el Excel pero sin fichero:")
        for clave in sin_html_ok:
            print(f"   · {clave}")
    if fuera:
        print("\nHTML que no están en el Excel (no se han tocado):")
        for ruta in fuera:
            print(f"   · {ruta}")
    if avisos:
        print("\nAvisos del Excel:")
        for aviso in avisos:
            print(f"   · {aviso}")


if __name__ == "__main__":
    main()
