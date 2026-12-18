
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
HOJA = "CancionesDB"

CARPETA_CANCIONES = BASE / "canciones"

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

    "origen": [],

    "enlaces": {
        "youtube": []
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
    - Gestiona diccionarios y listas.
    """

    if isinstance(plantilla, dict):

        if not isinstance(metadata, dict):
            metadata = {}

        resultado = {}

        for clave, valor_plantilla in plantilla.items():

            resultado[clave] = sincronizar_metadata(
                valor_plantilla,
                metadata.get(clave)
            )

        return resultado

    if isinstance(plantilla, list):

        if isinstance(metadata, list):
            return deepcopy(metadata)

        return deepcopy(plantilla)

    if metadata is not None:
        return deepcopy(metadata)

    return deepcopy(plantilla)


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

    wb = load_workbook(
        EXCEL,
        data_only=True
    )

    if HOJA not in wb.sheetnames:
        raise ValueError(
            f"No existe la hoja '{HOJA}' en el Excel."
        )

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


def agrupar_canciones(filas):
    """
    Agrupa las filas del Excel por carpeta y ruta.

    Cada grupo representa un único HTML.
    Cada fila del grupo representa una edición.
    """

    canciones = {}

    for fila in filas:

        carpeta = limpiar(
            fila[COLUMNAS["carpeta"]]
        )

        ruta = limpiar(
            fila[COLUMNAS["ruta"]]
        )

        if carpeta is None or ruta is None:
            continue

        clave = (str(carpeta), str(ruta))

        if clave not in canciones:
            canciones[clave] = []

        canciones[clave].append(fila)

    return canciones


def ruta_html(carpeta, ruta):
    ruta = Path(str(ruta))
    
    # Si la ruta ya comienza por "canciones/"
    if ruta.parts and ruta.parts[0] == "canciones":
        return BASE / ruta

    # Si la ruta ya es absoluta
    if ruta.is_absolute():
        return ruta

    # Si es relativa, construirla con carpeta y ruta
    return CARPETA_CANCIONES / str(carpeta) / ruta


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
            raise RuntimeError(
                "El HTML no tiene <head>."
            )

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
# CONSTRUCCIÓN DE EDICIONES
# ============================================================

def construir_ediciones(filas_cancion):
    """
    Genera una lista de ediciones a partir de las filas
    correspondientes a una misma canción.
    """

    ediciones = []

    for fila in filas_cancion:

        edicion = {
            "autor": limpiar(
                fila[COLUMNAS["Autor"]]
            ),

            "album": limpiar(
                fila[COLUMNAS["Álbum"]]
            ),

            "num": limpiar(
                fila[COLUMNAS["Nº"]]
            ),

            "año": limpiar(
                fila[COLUMNAS["Año"]]
            )
        }

        # Evitar ediciones completamente vacías
        if any(
            valor is not None
            for valor in edicion.values()
        ):

            ediciones.append(edicion)

    return ediciones


# ============================================================
# CONSTRUCCIÓN DE ENLACES YOUTUBE
# ============================================================

def construir_enlaces(filas_cancion, metadata):
    """
    Genera la lista de enlaces de YouTube.

    - Si no existe la columna 'link', conserva los enlaces actuales.
    - Si existe, recoge todos los enlaces no vacíos del Excel.
    - Evita duplicados.
    - Si existe la columna 'tipo', la utiliza.
    """

    if "link" not in COLUMNAS:

        return metadata["enlaces"]["youtube"]

    enlaces = []
    enlaces_vistos = set()

    for fila in filas_cancion:

        url = limpiar(
            fila[COLUMNAS["link"]]
        )

        if url is None:
            continue

        # Tipo de enlace opcional
        if "tipo" in COLUMNAS:

            tipo = limpiar(
                fila[COLUMNAS["tipo"]]
            )

        else:

            tipo = "YouTube"

        if tipo is None:
            tipo = "YouTube"

        clave = (str(tipo), str(url))

        if clave not in enlaces_vistos:

            enlaces.append({
                "tipo": tipo,
                "url": url
            })

            enlaces_vistos.add(clave)

    return enlaces


# ============================================================
# VERIFICACIÓN DE ESTRUCTURA
# ============================================================

def verificar_estructura(metadata):
    """
    Comprueba que el JSON tiene la estructura esperada.
    """

    if not isinstance(metadata, dict):
        raise ValueError(
            "El JSON no contiene un objeto."
        )

    # Campos principales
    for clave in PLANTILLA:

        if clave not in metadata:
            raise ValueError(
                f"Falta el campo: {clave}"
            )

    # Música
    if not isinstance(metadata["musica"], dict):
        raise ValueError(
            "'musica' no es un objeto."
        )

    for campo in ("tono", "cejilla"):

        if campo not in metadata["musica"]:
            raise ValueError(
                f"Falta el campo musica.{campo}"
            )

    # Origen
    if not isinstance(metadata["origen"], list):
        raise ValueError(
            "'origen' no es una lista."
        )

    for i, edicion in enumerate(metadata["origen"]):

        if not isinstance(edicion, dict):
            raise ValueError(
                f"Edición {i} no es un objeto."
            )

        for campo in ("autor", "album", "num", "año"):

            if campo not in edicion:
                raise ValueError(
                    f"Falta {campo} en la edición {i}."
                )

    # Enlaces
    if not isinstance(metadata["enlaces"], dict):
        raise ValueError(
            "'enlaces' no es un objeto."
        )

    if not isinstance(
        metadata["enlaces"].get("youtube"),
        list
    ):
        raise ValueError(
            "'enlaces.youtube' no es una lista."
        )

    for i, enlace in enumerate(metadata["enlaces"]["youtube"]):

        if not isinstance(enlace, dict):
            raise ValueError(
                f"Enlace {i} no es un objeto."
            )

        for campo in ("tipo", "url"):

            if campo not in enlace:
                raise ValueError(
                    f"Falta {campo} en el enlace {i}."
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


# Comprobar columnas obligatorias

COLUMNAS_OBLIGATORIAS = [
    "Título",
    "Tono",
    "Cejilla",
    "Autor",
    "Álbum",
    "Nº",
    "Año",
    "carpeta",
    "ruta"
]

faltan = [
    columna
    for columna in COLUMNAS_OBLIGATORIAS
    if columna not in COLUMNAS
]

if faltan:

    raise ValueError(
        "Faltan columnas obligatorias en Excel: "
        + ", ".join(faltan)
    )


CANCIONES = agrupar_canciones(FILAS)

TOTAL = len(CANCIONES)

FILAS_PROCESADAS = sum(
    len(filas)
    for filas in CANCIONES.values()
)

OMITIDAS = len(FILAS) - FILAS_PROCESADAS

print(f"Filas en Excel: {len(FILAS)}")
print(f"Canciones diferentes: {TOTAL}")
print(f"Filas omitidas: {OMITIDAS}")

print("\nColumnas detectadas:")

for columna in COLUMNAS:
    print("  •", columna)

print("\nPreparado para comenzar.")


# ============================================================
# SINCRONIZAR CANCIONES
# ============================================================

actualizadas = 0
sin_cambios = 0
errores = 0

print()
print("=" * 60)
print("SINCRONIZANDO CANCIONES...")
print()


for i, ((carpeta, ruta), filas_cancion) in enumerate(
    CANCIONES.items(),
    start=1
):

    html = ruta_html(carpeta, ruta)

    print(
        f"[{i}/{TOTAL}] {ruta} "
        f"({len(filas_cancion)} ediciones)"
    )

    if not html.exists():

        print("   ❌ No existe el HTML")

        errores += 1
        continue

    try:

        soup = cargar_html(html)

        html_original = str(soup)

        script, metadata = obtener_metadata(soup)

        # --------------------------------------
        # SINCRONIZAR ESTRUCTURA
        # --------------------------------------

        metadata = sincronizar_metadata(
            PLANTILLA,
            metadata
        )

        metadata["metadata_version"] = (
            PLANTILLA["metadata_version"]
        )

        # --------------------------------------
        # DATOS GENERALES DE LA CANCIÓN
        # --------------------------------------

        primera_fila = filas_cancion[0]

        metadata["titulo"] = limpiar(
            primera_fila[COLUMNAS["Título"]]
        )

        metadata["musica"]["tono"] = limpiar(
            primera_fila[COLUMNAS["Tono"]]
        )

        cejilla = limpiar(primera_fila[COLUMNAS["Cejilla"]])
        metadata["musica"]["cejilla"] = (
            "" if cejilla is None else str(cejilla)
        )

        # --------------------------------------
        # EDICIONES
        # --------------------------------------

        metadata["origen"] = construir_ediciones(
            filas_cancion
        )

        # --------------------------------------
        # ENLACES YOUTUBE
        # --------------------------------------

        metadata["enlaces"]["youtube"] = construir_enlaces(
            filas_cancion,
            metadata
        )

        # --------------------------------------
        # VERIFICAR ANTES DE GUARDAR
        # --------------------------------------

        verificar_estructura(metadata)

        # --------------------------------------
        # GUARDAR METADATA
        # --------------------------------------

        guardar_metadata(
            script,
            metadata
        )

        # --------------------------------------
        # GUARDAR HTML SOLO SI CAMBIÓ
        # --------------------------------------

        html_nuevo = str(soup)

        if html_original != html_nuevo:

            guardar_html(soup, html)

            actualizadas += 1

            print(
                f"   ✓ Actualizada "
                f"({len(metadata['origen'])} ediciones, "
                f"{len(metadata['enlaces']['youtube'])} enlaces)"
            )

        else:

            sin_cambios += 1

            print("   · Sin cambios")

    except Exception as e:

        errores += 1

        print(f"   ❌ {e}")


# ============================================================
# RESUMEN DE SINCRONIZACIÓN
# ============================================================

print()
print("=" * 60)
print("SINCRONIZACIÓN FINALIZADA")
print("=" * 60)

print(f"Actualizadas : {actualizadas}")
print(f"Sin cambios  : {sin_cambios}")
print(f"Omitidas     : {OMITIDAS}")
print(f"Errores      : {errores}")


# ============================================================
# VERIFICACIÓN DE TODOS LOS HTML
# ============================================================

print()
print("=" * 60)
print("VERIFICANDO HTML...")
print("=" * 60)

correctos = 0
sin_metadata = 0
json_invalidos = 0
errores_lectura = 0

for html in sorted(
    CARPETA_CANCIONES.rglob("*.html")
):

    try:

        soup = cargar_html(html)

        script = soup.find(
            "script",
            id="jml-metadata"
        )

        if script is None:

            print(
                f"❌ Sin metadata: "
                f"{html.relative_to(CARPETA_CANCIONES)}"
            )

            sin_metadata += 1
            continue

        try:

            contenido = script.string or script.get_text()

            metadata = json.loads(contenido)

            verificar_estructura(metadata)

        except Exception as e:

            print(
                f"❌ JSON o estructura inválida: "
                f"{html.relative_to(CARPETA_CANCIONES)}"
            )

            print(f"   {e}")

            json_invalidos += 1
            continue

        correctos += 1

    except Exception as e:

        print(
            f"❌ Error leyendo "
            f"{html.relative_to(CARPETA_CANCIONES)}"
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

print(f"HTML correctos ........... {correctos}")
print(f"Sin metadata ............. {sin_metadata}")
print(f"JSON inválidos ........... {json_invalidos}")
print(f"Errores de lectura ....... {errores_lectura}")

if (
    errores == 0
    and sin_metadata == 0
    and json_invalidos == 0
    and errores_lectura == 0
):

    print()
    print("✅ Todo correcto.")

else:

    print()
    print("⚠ Hay incidencias.")
