from pathlib import Path
from copy import deepcopy
import json

from bs4 import BeautifulSoup
from openpyxl import load_workbook


# ============================================================
# CONFIGURACIÓN
# ============================================================

BASE = Path(__file__).resolve().parent

EXCEL = BASE / "ignore" / "Checklist.xlsx"
HOJA = "Canciones"

CARPETA_CANCIONES = BASE

VERBOSE = True

# ============================================================
# PLANTILLA DE METADATOS
# ============================================================

PLANTILLA = {
    "metadata_version": 2,

    "titulo": None,

    "musica": {
        "tono": None,
        "cejilla": None
    },

    "origen": [
       {
            "autor": None,
            "album": None,
            "num": None,
            "año": None
        }
    ],

    "enlaces": {
        "youtube": [
            {
                "tipo": None,
                "url": None
            }
        ]
    }
}

# ============================================================
# FUNCIONES AUXILIARES
# ============================================================

def sincronizar_metadata(plantilla, metadata):
    """
    Sincroniza un JSON con la plantilla.

    - Añade los campos nuevos.
    - Conserva los valores existentes.
    - Elimina los campos que ya no existen.
    """

    if not isinstance(plantilla, dict):
        return deepcopy(metadata)

    if not isinstance(metadata, dict):
        return deepcopy(plantilla)

    resultado = {}

    for clave, valor_plantilla in plantilla.items():

        if clave in metadata:

            if isinstance(valor_plantilla, dict):
                resultado[clave] = sincronizar_metadata(
                    valor_plantilla,
                    metadata[clave]
                )
            else:
                resultado[clave] = metadata[clave]

        else:
            resultado[clave] = deepcopy(valor_plantilla)

    return resultado


def limpiar(valor):
    """
    Convierte valores vacíos del Excel en None.
    """

    if valor is None:
        return None

    if isinstance(valor, str):
        valor = valor.strip()

        if valor == "":
            return None

    return valor


def cargar_excel():

    print("Abriendo Excel...")

    wb = load_workbook(EXCEL, data_only=True)
    ws = wb[HOJA]

    print(f"Hoja: {HOJA}")

    return ws


def obtener_columnas(ws):

    cabecera = next(
        ws.iter_rows(
            min_row=1,
            max_row=1,
            values_only=True
        )
    )

    columnas = {}

    for i, nombre in enumerate(cabecera):

        if nombre is not None:
            columnas[str(nombre).strip()] = i

    return columnas


def leer_filas(ws):

    return list(
        ws.iter_rows(
            min_row=2,
            values_only=True
        )
    )


def ruta_html(carpeta, ruta):
    """
    Construye la ruta:
    BASE / canciones / carpeta / ruta
    """

    return BASE / "canciones" / str(carpeta) / str(ruta)


def cargar_html(ruta):

    texto = ruta.read_text(
        encoding="utf8"
    )

    return BeautifulSoup(
        texto,
        "lxml"
    )


def guardar_html(soup, ruta):

    ruta.write_text(
        str(soup),
        encoding="utf8"
    )


# ============================================================
# GESTIÓN DE METADATOS
# ============================================================

def obtener_metadata(soup):
    """
    Devuelve:
        script,
        metadata

    Si no existe el bloque JSON, lo crea.
    """

    script = soup.find(
        "script",
        id="jml-metadata"
    )

    if script is None:

        metadata = deepcopy(PLANTILLA)

        script = soup.new_tag(
            "script",
            id="jml-metadata"
        )

        script["type"] = "application/json"

        head = soup.head

        if head is None:
            raise RuntimeError("El HTML no tiene <head>.")

        head.append(script)

    else:

        try:

            contenido = script.string or script.get_text()

            metadata = json.loads(contenido)

        except Exception:

            print("   ⚠ JSON corrupto. Se crea uno nuevo.")

            metadata = deepcopy(PLANTILLA)

    return script, metadata


def guardar_metadata(script, metadata):

    script.string = (
        "\n"
        + json.dumps(
            metadata,
            indent=4,
            ensure_ascii=False
        )
        + "\n"
    )


# ============================================================
# INICIO
# ============================================================

print("=" * 60)
print("ACTUALIZAR METADATA")
print("=" * 60)

ws = cargar_excel()

COLUMNAS = obtener_columnas(ws)

FILAS = leer_filas(ws)

TOTAL = len(FILAS)

print(f"Canciones en Excel: {TOTAL}")

print("\nColumnas detectadas:")

for c in COLUMNAS:
    print("  •", c)

print("\nPreparado para comenzar.")


# ============================================================
# SINCRONIZAR CANCIONES
# ============================================================

actualizadas = 0
sin_cambios = 0
errores = 0
omitidas = 0

print()
print("=" * 60)
print("SINCRONIZANDO CANCIONES...")
print()


for i, fila in enumerate(FILAS, start=1):

    carpeta = limpiar(
        fila[COLUMNAS["carpeta"]]
    )

    ruta = limpiar(
        fila[COLUMNAS["ruta"]]
    )

    if carpeta is None or ruta is None:
        omitidas += 1
        continue

    html = ruta_html(carpeta, ruta)

    print(f"[{i}/{TOTAL}] {ruta}")

    if not html.exists():

        print("   ❌ No existe el HTML")

        errores += 1
        continue

    try:

        soup = cargar_html(html)

        html_original = str(soup)

        script, metadata = obtener_metadata(soup)

        # --------------------------------------
        # Sincronizar estructura con plantilla
        # --------------------------------------

        metadata = sincronizar_metadata(
            PLANTILLA,
            metadata
        )

        metadata["metadata_version"] = PLANTILLA["metadata_version"]

        # --------------------------------------
        # Actualizar datos del Excel
        # --------------------------------------

        metadata["titulo"] = limpiar(
            fila[COLUMNAS["Título"]]
        )

        metadata["musica"]["tono"] = limpiar(
            fila[COLUMNAS["Tono"]]
        )

        cejilla = limpiar(fila[COLUMNAS["Cejilla"]])
        metadata["musica"]["cejilla"] = (
            "" if cejilla is None else str(cejilla)
        )

        metadata["origen"]["autor"] = limpiar(
            fila[COLUMNAS["Autor"]]
        )

        metadata["origen"]["album"] = limpiar(
            fila[COLUMNAS["Álbum"]]
        )

        metadata["origen"]["num"] = limpiar(
            fila[COLUMNAS["Nº"]]
        )

        metadata["origen"]["año"] = limpiar(
            fila[COLUMNAS["Año"]]
        )

        metadata["enlaces"]["youtube"] = limpiar(
            fila[COLUMNAS["link"]]
        )

        guardar_metadata(script, metadata)

        # --------------------------------------
        # Guardar únicamente si cambió algo
        # --------------------------------------

        html_nuevo = str(soup)

        if html_original != html_nuevo:

            guardar_html(soup, html)

            actualizadas += 1

            print("   ✓ Actualizada")

        else:

            sin_cambios += 1

            print("   · Sin cambios")

    except Exception as e:

        errores += 1

        print(f"   ❌ {e}")


# ============================================================
# RESUMEN
# ============================================================

print()
print("=" * 60)
print("SINCRONIZACIÓN FINALIZADA")
print("=" * 60)

print(f"Actualizadas : {actualizadas}")
print(f"Sin cambios  : {sin_cambios}")
print(f"Omitidas     : {omitidas}")
print(f"Errores      : {errores}")


# ============================================================
# VERIFICACIÓN
# ============================================================

print()
print("=" * 60)
print("VERIFICANDO HTML...")
print("=" * 60)

correctos = 0
sin_metadata = 0
json_invalidos = 0
errores_lectura = 0

for html in sorted(CARPETA_CANCIONES.rglob("*.html")):

    try:

        soup = cargar_html(html)

        script = soup.find(
            "script",
            id="jml-metadata"
        )

        if script is None:

            print(
                f"❌ Sin metadata: {html.relative_to(CARPETA_CANCIONES)}"
            )

            sin_metadata += 1
            continue

        try:

            contenido = script.string or script.get_text()

            metadata = json.loads(contenido)

        except Exception:

            print(
                f"❌ JSON inválido: {html.relative_to(CARPETA_CANCIONES)}"
            )

            json_invalidos += 1
            continue

        # Comprobar estructura

        if not isinstance(metadata, dict):
            raise ValueError("El JSON no contiene un objeto.")

        for clave in PLANTILLA:

            if clave not in metadata:
                raise ValueError(f"Falta el campo: {clave}")

        correctos += 1

    except Exception as e:

        print(
            f"❌ Error leyendo {html.relative_to(CARPETA_CANCIONES)}"
        )

        print(e)

        errores_lectura += 1


# ============================================================
# RESUMEN FINAL
# ============================================================

print()
print("=" * 60)
print("RESUMEN FINAL")
print("=" * 60)

print(f"HTML revisados ............ {correctos}")
print(f"Sin metadata .............. {sin_metadata}")
print(f"JSON inválidos ............ {json_invalidos}")
print(f"Errores de lectura ........ {errores_lectura}")

if (
    sin_metadata == 0
    and json_invalidos == 0
    and errores_lectura == 0
):

    print()
    print("✅ Todo correcto.")

else:

    print()
    print("⚠ Hay incidencias.")
