"""
migrar_excel.py
Pasa la hoja CancionesDB de ignore/Checklist.xlsx (una fila por canción y
álbum, con los datos repetidos) a un Excel nuevo con tres tablas, donde cada
dato se escribe una sola vez:

  Canciones  una fila por canción (por HTML): título, autor, tono, cejilla...
  Álbumes    una fila por disco: autor, álbum, año
  Pistas     una fila por cada aparición de una canción en un disco: nº, enlace
             (y año, solo si no es el del disco: p. ej. en "Singles")

y una hoja Revisar con lo que no cuadra (títulos o años distintos entre
filas repetidas, HTML que faltan, etc.).

No modifica Checklist.xlsx. Crea ignore/Acordes_metadatos.xlsx (si ya
existe, lo sobrescribe: se puede ejecutar tantas veces como haga falta).

Uso (desde la carpeta del repositorio, con el Excel cerrado o abierto):
    python migrar_excel.py
"""

import re
from collections import Counter, OrderedDict
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo

# ============================================================
# CONFIGURACIÓN
# ============================================================

BASE = Path(__file__).resolve().parent

ORIGEN = BASE / "ignore" / "Checklist.xlsx"
HOJA_ORIGEN = "CancionesDB"
TABLA_ORIGEN = "CancionesDB"

DESTINO = BASE / "ignore" / "Acordes_metadatos.xlsx"
CARPETA_CANCIONES = BASE / "canciones"
INDICE = BASE / "index.html"

# Columnas de la canción (se escriben una vez por canción, en este orden)
COLUMNAS_CANCION = ["Título", "Autor", "Tono", "Cejilla", "html"]
# Columnas calculadas con fórmula en el Excel actual: se copian como fórmula
COLUMNAS_FORMULA = ["carpeta", "ruta"]
# Columnas del disco
COLUMNAS_ALBUM = ["Autor", "Álbum", "Año"]
# Columnas de cada aparición en un disco
COLUMNAS_PISTA = ["Nº", "link"]

ESTILO_TABLA = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
CURSIVA = Font(italic=True)   # columnas calculadas con fórmula


def poner_cursiva(ws, columnas, nombres, ultima):
    """Pone en cursiva las columnas con fórmula, para distinguirlas de los datos."""
    for nombre in nombres:
        letra = get_column_letter(columnas.index(nombre) + 1)
        for fila in range(2, ultima + 1):
            celda = ws[f"{letra}{fila}"]
            celda.font = Font(italic=True, color=celda.font.color)
NEGRITA = Font(bold=True)
AVISO = PatternFill("solid", fgColor="FFF2CC")


# ============================================================
# LECTURA DEL EXCEL ACTUAL
# ============================================================

def limpiar(valor):
    if isinstance(valor, str):
        valor = valor.strip()
        return valor or None
    return valor


def leer_origen():
    """Devuelve (cabecera, filas con valores, fórmulas de la fila 2)."""
    # Valores calculados (lo último que guardó Excel)
    wb_valores = load_workbook(ORIGEN, data_only=True, read_only=True)
    filas = list(wb_valores[HOJA_ORIGEN].iter_rows(values_only=True))
    cabecera = [str(c).strip() if c is not None else None for c in filas[0]]
    datos = [dict(zip(cabecera, f)) for f in filas[1:]
             if any(v is not None for v in f)]
    wb_valores.close()

    # Fórmulas de las columnas calculadas (para copiarlas a la tabla nueva)
    wb_formulas = load_workbook(ORIGEN, read_only=False)
    ws = wb_formulas[HOJA_ORIGEN]
    formulas = {}
    for i, nombre in enumerate(cabecera):
        if nombre in COLUMNAS_FORMULA:
            valor = ws.cell(row=2, column=i + 1).value
            if isinstance(valor, str) and valor.startswith("="):
                formulas[nombre] = valor
    return cabecera, datos, formulas


def adaptar_formula(formula):
    """CancionesDB[[#This Row],[X]] → Canciones[[#This Row],[X]]"""
    return formula.replace(TABLA_ORIGEN + "[", "Canciones[")


# ============================================================
# NOMBRES DE CARPETA Y FICHERO (igual que las fórmulas del Excel)
# ============================================================

def slug(texto):
    """Lo mismo que las fórmulas de carpeta y ruta: minúsculas, sin tildes,
    espacios → _, sin ¿?¡! ni comas."""
    t = str(texto).lower()
    for a, b in (("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u"), (" ", "_"),
                 ("¿", ""), ("?", ""), ("¡", ""), ("!", ""), (",", "")):
        t = t.replace(a, b)
    return t


def autores(autor):
    """'Revólver, Amaral' → ['Revólver', 'Amaral']"""
    return [a.strip() for a in str(autor or "").split(",") if a.strip()]


RE_OTROS = re.compile(r"^(.+?)\s+[–-]\s+(.+)$")
ALBUMES_SIN_DISCO = {"single", "singles"}   # canciones sueltas: no son un álbum


def ficheros_existentes():
    if not CARPETA_CANCIONES.is_dir():
        return None
    return {p.relative_to(CARPETA_CANCIONES).as_posix().lower(): p.relative_to(CARPETA_CANCIONES).as_posix()
            for p in CARPETA_CANCIONES.rglob("*.html")}


def resolver_fichero(fila, existentes):
    """
    Devuelve (clave del HTML que corresponde a la fila, cómo se encontró).
    Prueba, por orden: la ruta de la fórmula; la misma con '-' en vez de '–'
    (canciones de Otros); y la carpeta de cada coautor (p. ej. 'Cómo hablar'
    de 'Revólver, Amaral' está en amaral/).
    """
    lista = autores(fila.get("Autor"))
    ruta = slug(fila.get("Título")) + ".html"
    candidatos = [(f"{slug(lista[0])}/{ruta}", "fórmula")]
    candidatos.append((f"{slug(lista[0])}/{ruta.replace('–', '-')}", "guion"))
    for otro in lista[1:]:
        candidatos.append((f"{slug(otro)}/{ruta}", f"carpeta de {otro}"))
    if existentes is None:
        return candidatos[0]
    for clave, como in candidatos:
        if clave.lower() in existentes:
            return existentes[clave.lower()], como
    return candidatos[0][0], "no existe"


# ============================================================
# SEPARAR EN CANCIONES, ÁLBUMES Y PISTAS
# ============================================================

def orden_alfabetico(texto):
    """Para ordenar sin que las tildes y mayúsculas descoloquen."""
    t = str(texto).lower()
    for a, b in zip("áéíóúüàèìòù¿¡", "aeiouuaeiou  "):
        t = t.replace(a, b)
    return t.strip()


def mas_frecuente(valores):
    valores = [v for v in valores if v is not None]
    if not valores:
        return None
    return Counter(valores).most_common(1)[0][0]


def separar(datos):
    revisar = []
    existentes = ficheros_existentes()

    # --- Cada fila del Excel actual, con su HTML y su autor real ---
    filas = []
    for fila in datos:
        titulo = limpiar(fila.get("Título"))
        autor = limpiar(fila.get("Autor"))
        if titulo is None:
            continue
        lista = autores(autor)
        clave, como = resolver_fichero(fila, existentes)
        if como == "no existe" and fila.get("html") == "OK":
            revisar.append(("Marcada html=OK pero no se encuentra el fichero", clave, ""))

        # Otros: "Artista – Canción" → autor y título por separado
        principal, con = (lista[0] if lista else None), lista[1:]
        titulo_real = titulo
        if slug(principal or "") == "otros":
            m = RE_OTROS.match(str(titulo))
            if m:
                principal, titulo_real = m.group(1).strip(), m.group(2).strip()
        filas.append({**fila, "_clave": clave, "_como": como, "_titulo": titulo_real,
                      "_autor": principal, "_con": ", ".join(con) or None,
                      "_otros": slug(lista[0] if lista else "") == "otros"})

    # --- Canciones: una por HTML ---
    canciones = OrderedDict()
    for f in filas:
        canciones.setdefault(f["_clave"], []).append(f)

    filas_canciones = []
    for clave, grupo in canciones.items():
        # La fila "de casa" es la que está en la carpeta de su autor principal
        casa = next((f for f in grupo if f["_como"] in ("fórmula", "guion")), grupo[0])
        carpeta, ruta = clave.split("/", 1)
        cancion = {"clave": clave, "carpeta": carpeta, "ruta": ruta,
                   "Título": casa["_titulo"],
                   "Autor": casa["_autor"] if casa["_otros"] else limpiar(casa.get("Autor"))}
        for col in ("Tono", "Cejilla", "html"):
            valores = {limpiar(f.get(col)) for f in grupo} - {None}
            cancion[col] = limpiar(casa.get(col)) or next(iter(valores), None)
            if len(valores) > 1:
                revisar.append((f"{col} distinto entre filas de la misma canción", clave,
                                " | ".join(map(str, valores))))
        titulos = {f["_titulo"] for f in grupo}
        if len(titulos) > 1:
            revisar.append(("Título distinto entre filas de la misma canción", clave,
                            " | ".join(map(str, titulos))))
        otras_carpetas = {f["_autor"] for f in grupo if f["_como"].startswith("carpeta de")}
        if otras_carpetas:
            revisar.append(("Misma canción en álbumes de otro autor: una sola canción con "
                            "varias pistas (información, no hay que hacer nada)",
                            clave, ", ".join(sorted(map(str, otras_carpetas)))))
        # ¿Sale igual con las fórmulas de carpeta y ruta?
        formula = f"{slug(autores(cancion['Autor'])[0] if cancion['Autor'] else '')}/{slug(cancion['Título'])}.html"
        cancion["_fija"] = formula != clave
        filas_canciones.append(cancion)

    filas_canciones.sort(key=lambda c: (c["carpeta"], orden_alfabetico(c["Título"])))

    # --- Álbumes: del autor principal (sin colaboradores), salvo los "Singles" ---
    albumes = OrderedDict()
    for f in filas:
        album = limpiar(f.get("Álbum"))
        if not album or album.lower() in ALBUMES_SIN_DISCO:
            continue
        albumes.setdefault((f["_autor"], album), []).append(limpiar(f.get("Año")))

    filas_albumes, año_album = [], {}
    for (autor, album), años in albumes.items():
        id_album = f"{autor} — {album}"
        distintos = {a for a in años if a is not None}
        año = mas_frecuente(años)
        if len(distintos) > 1:
            revisar.append(("Años distintos en un mismo álbum: el más repetido va en Álbumes "
                            "y los demás en la columna Año de esas pistas",
                            id_album, " | ".join(map(str, sorted(distintos)))))
        año_album[id_album] = año
        filas_albumes.append({"id": id_album, "Autor": autor, "Álbum": album, "Año": año})
    filas_albumes.sort(key=lambda a: (str(a["Autor"]).lower(), a["Año"] or 9999,
                                      str(a["Álbum"]).lower()))

    # --- Pistas ---
    filas_pistas, vistas = [], set()
    for clave, grupo in canciones.items():
        for f in grupo:
            album = limpiar(f.get("Álbum"))
            num, año, link = limpiar(f.get("Nº")), limpiar(f.get("Año")), limpiar(f.get("link"))
            single = bool(album) and album.lower() in ALBUMES_SIN_DISCO
            if not album and not link and num is None and año is None:
                continue
            id_album = None if (single or not album) else f"{f['_autor']} — {album}"
            if (clave, id_album, num) in vistas and id_album:
                revisar.append(("Fila repetida: misma canción, álbum y nº (se deja una)",
                                clave, f"{id_album} nº {num}"))
                continue
            if id_album and any(v[0] == clave and v[1] == id_album for v in vistas):
                revisar.append(("Canción dos veces en el mismo álbum con nº distinto "
                                "(se dejan las dos)", clave, f"{id_album} nº {num}"))
            vistas.add((clave, id_album, num))
            filas_pistas.append({
                "canción": clave, "álbum": id_album, "con": f["_con"], "Nº": num,
                # En los álbumes, el año solo si no es el del disco; en los singles, siempre
                "Año": año if (id_album is None or año != año_album.get(id_album)) else None,
                "link": link})

    return filas_canciones, filas_albumes, filas_pistas, revisar, existentes


def preparar_autores(filas_canciones):
    """
    Una fila por carpeta (sección del índice). Del index.html actual se sacan
    el id del ancla, el texto del botón y el orden del menú lateral.
    """
    botones, seccion_de_carpeta = [], {}
    if INDICE.is_file():
        texto = INDICE.read_text(encoding="utf8")
        bloque = re.search(r'id="secciones-lateral".*?</div>', texto, re.S)
        if bloque:
            botones = re.findall(r'<a href="#([^"]+)"[^>]*>(.*?)</a>', bloque.group(0))
        # Cada sección: <span ... id="xxx"> ... hasta la siguiente; su carpeta, la de sus <li>
        partes = re.split(r'<span class="ancla-seccion" id="([^"]+)"', texto)
        for id_, cuerpo in zip(partes[1::2], partes[2::2]):
            carpetas = Counter(re.findall(r'href="canciones/([^/"]+)/', cuerpo))
            if carpetas:
                seccion_de_carpeta.setdefault(carpetas.most_common(1)[0][0], id_)
    texto_boton = dict(botones)
    orden_menu = [id_ for id_, _ in botones]

    filas = []
    for carpeta, grupo in groupby_carpeta(filas_canciones).items():
        nombres = Counter(autores(c["Autor"])[0] if c["Autor"] else "" for c in grupo)
        autor = "Otros" if carpeta == "otros" else nombres.most_common(1)[0][0]
        id_ = seccion_de_carpeta.get(carpeta)
        filas.append({"Autor": autor, "Texto del botón": texto_boton.get(id_, autor), "id": id_,
                      "carpeta": carpeta, "menú": "sí" if id_ in orden_menu else None})
    # Secciones del índice cuyas canciones no están en el Excel (p. ej. MClan)
    for carpeta, id_ in seccion_de_carpeta.items():
        if not any(f["carpeta"] == carpeta for f in filas):
            filas.append({"Autor": texto_boton.get(id_, carpeta), "Texto del botón": texto_boton.get(id_, carpeta),
                          "id": id_, "carpeta": carpeta, "menú": "sí" if id_ in orden_menu else None})
    # Botones del menú sin sección en el índice todavía (MClan, José Luis Perales)
    for id_, texto in botones:
        if not any(f["id"] == id_ for f in filas):
            filas.append({"Autor": texto, "Texto del botón": texto, "id": id_,
                          "carpeta": slug(texto), "menú": "sí"})
    filas.sort(key=lambda f: (orden_menu.index(f["id"]) if f["id"] in orden_menu else 999,
                              orden_alfabetico(f["Autor"])))
    return filas


def groupby_carpeta(filas_canciones):
    grupos = OrderedDict()
    for c in filas_canciones:
        grupos.setdefault(c["carpeta"], []).append(c)
    return grupos


def comprobar_html(filas_canciones, existentes, revisar):
    """HTML que no están en el Excel."""
    if existentes is None:
        revisar.append(("No se ha comprobado qué HTML existen (no está la carpeta canciones)", "", ""))
        return
    en_excel = {c["clave"].lower() for c in filas_canciones}
    for clave_min, ruta in sorted(existentes.items()):
        if clave_min not in en_excel and "plantilla" not in ruta:
            revisar.append(("HTML que no está en el Excel", ruta, ""))


# ============================================================
# ESCRITURA DEL EXCEL NUEVO
# ============================================================

def escribir_tabla(ws, nombre_tabla, columnas, filas, anchos=None):
    ws.append(columnas)
    for fila in filas:
        ws.append([fila.get(c) for c in columnas])
    ultima = max(2, len(filas) + 1)
    ref = f"A1:{get_column_letter(len(columnas))}{ultima}"
    tabla = Table(displayName=nombre_tabla, ref=ref)
    tabla.tableStyleInfo = ESTILO_TABLA
    ws.add_table(tabla)
    ws.freeze_panes = "A2"
    for i, col in enumerate(columnas, start=1):
        ws.column_dimensions[get_column_letter(i)].width = (anchos or {}).get(col, max(10, len(col) + 4))
    return ultima


def escribir(filas_canciones, filas_albumes, filas_pistas, revisar, formulas, filas_autores):
    wb = Workbook()

    # ---------- Canciones ----------
    ws = wb.active
    ws.title = "Canciones"
    columnas = COLUMNAS_CANCION + ["carpeta", "ruta", "clave", "nombre", "pistas", "index.html"]
    ultima = escribir_tabla(ws, "Canciones", columnas, filas_canciones,
                            {"Título": 40, "Autor": 22, "carpeta": 18, "ruta": 40,
                             "clave": 45, "nombre": 50, "pistas": 9, "index.html": 90})
    col = {c: get_column_letter(i + 1) for i, c in enumerate(columnas)}
    fija = PatternFill("solid", fgColor="FCE4D6")
    for fila, cancion in enumerate(filas_canciones, start=2):
        for nombre in ("carpeta", "ruta"):
            celda = ws[f"{col[nombre]}{fila}"]
            if cancion["_fija"] or nombre not in formulas:
                # El fichero no se llama como diría la fórmula: se deja el nombre real
                celda.fill = fija
            else:
                celda.value = adaptar_formula(formulas[nombre])
    for fila in range(2, ultima + 1):
        ws[f"{col['clave']}{fila}"] = ('=Canciones[[#This Row],[carpeta]]&"/"&'
                                       'Canciones[[#This Row],[ruta]]')
        # "Cómo hablar (Amaral)": lo que se elige en Pistas
        ws[f"{col['nombre']}{fila}"] = ('=Canciones[[#This Row],[Título]]&" ("&'
                                        'Canciones[[#This Row],[Autor]]&")"')
        ws[f"{col['pistas']}{fila}"] = '=COUNTIF(Pistas[canción],Canciones[[#This Row],[nombre]])'
        # <li> para pegar en index.html: data-author con el autor completo (colaboradores
        # incluidos, para encontrarlas al buscar por autor); Otros: "Otros" y "Autor - Título"
        ws[f"{col['index.html']}{fila}"] = (
            '="<li data-author="""&IF(Canciones[[#This Row],[carpeta]]="otros","Otros",'
            'Canciones[[#This Row],[Autor]])'
            '&"""><a href=""canciones/"&Canciones[[#This Row],[carpeta]]&"/"&Canciones[[#This Row],[ruta]]'
            '&""">"&IF(Canciones[[#This Row],[carpeta]]="otros",Canciones[[#This Row],[Autor]]&" - ","")'
            '&Canciones[[#This Row],[Título]]&"</a></li>"')
    poner_cursiva(ws, columnas, ["carpeta", "ruta", "clave", "nombre", "pistas", "index.html"], ultima)

    # ---------- Álbumes ----------
    ws = wb.create_sheet("Álbumes")
    columnas = ["id", "Autor", "Álbum", "Año", "pistas"]
    ultima = escribir_tabla(ws, "Albumes", columnas, filas_albumes,
                            {"id": 50, "Autor": 22, "Álbum": 40, "Año": 8, "pistas": 9})
    for fila in range(2, ultima + 1):
        ws[f"A{fila}"] = '=Albumes[[#This Row],[Autor]]&" — "&Albumes[[#This Row],[Álbum]]'
        ws[f"E{fila}"] = '=COUNTIF(Pistas[álbum],Albumes[[#This Row],[id]])'
    poner_cursiva(ws, columnas, ["id", "pistas"], ultima)

    # ---------- Pistas ----------
    ws = wb.create_sheet("Pistas")
    # La canción se elige por su nombre ("Cómo hablar (Amaral)"); el fichero sale solo
    nombre_de = {c["clave"]: f"{c['Título']} ({c['Autor']})" for c in filas_canciones}
    for pista in filas_pistas:
        pista["canción"] = nombre_de.get(pista["canción"], pista["canción"])
    columnas = ["canción", "fichero (ayuda)", "álbum", "con", "Nº", "Año", "año final (ayuda)", "link",
                "index.html otro autor"]
    ultima = escribir_tabla(ws, "Pistas", columnas, filas_pistas,
                            {"canción": 50, "fichero (ayuda)": 45, "álbum": 50, "con": 22, "Nº": 6,
                             "Año": 8, "año final (ayuda)": 11, "link": 45,
                             "index.html otro autor": 80})
    for fila in range(2, ultima + 1):
        ws[f"B{fila}"] = ('=IFERROR(INDEX(Canciones[clave],MATCH(Pistas[[#This Row],[canción]],'
                          'Canciones[nombre],0)),"¿canción?")')
        # Año de la pista si lo tiene; si no, el del álbum
        ws[f"G{fila}"] = ('=IF(Pistas[[#This Row],[Año]]<>"",Pistas[[#This Row],[Año]],'
                          'IF(Pistas[[#This Row],[álbum]]="","",IFERROR(INDEX(Albumes[Año],'
                          'MATCH(Pistas[[#This Row],[álbum]],Albumes[id],0)),"¿álbum?")))')
        # Si el disco es de otro autor (Cómo hablar en Playlist de Revólver), el <li>
        # para la sección de ese autor; vacío en las demás pistas
        ws[f"I{fila}"] = (
            '=IFERROR(IF(INDEX(Albumes[Autor],MATCH(Pistas[[#This Row],[álbum]],Albumes[id],0))='
            # autor principal de la canción (sin colaboradores), como en carpeta
            'IFERROR(_xlfn.TEXTBEFORE(INDEX(Canciones[Autor],MATCH(Pistas[[#This Row],[canción]],'
            'Canciones[nombre],0)),","),INDEX(Canciones[Autor],MATCH(Pistas[[#This Row],[canción]],'
            'Canciones[nombre],0))),"",'
            '"<li data-author="""&INDEX(Albumes[Autor],MATCH(Pistas[[#This Row],[álbum]],Albumes[id],0))'
            '&"""><a href=""canciones/"&Pistas[[#This Row],[fichero (ayuda)]]&""">"'
            '&INDEX(Canciones[Título],MATCH(Pistas[[#This Row],[canción]],Canciones[nombre],0))'
            '&"</a></li>"),"")')
        for letra in "BG":
            ws[f"{letra}{fila}"].font = Font(italic=True, color="808080")
        ws[f"I{fila}"].font = Font(italic=True)

    # Listas desplegables para elegir canción y álbum (se amplían solas con las tablas)
    for formula, rango in [('INDIRECT("Canciones[nombre]")', "A2:A20000"),
                           ('INDIRECT("Albumes[id]")', "C2:C20000")]:
        dv = DataValidation(type="list", formula1=formula, allow_blank=True,
                            showErrorMessage=True, errorStyle="warning",
                            errorTitle="No está en la lista",
                            error="Ese valor no está en la otra tabla. ¿Seguro?")
        ws.add_data_validation(dv)
        dv.add(rango)

    # ---------- Autores ----------
    ws = wb.create_sheet("Autores")
    columnas = ["Autor", "Texto del botón", "id", "carpeta", "menú", "canciones", "hechas",
                "botón (index.html)"]
    ultima = escribir_tabla(ws, "Autores", columnas, filas_autores,
                            {"Autor": 26, "Texto del botón": 26, "id": 9, "carpeta": 26, "menú": 7,
                             "canciones": 10, "hechas": 9, "botón (index.html)": 65})
    A = lambda campo: f"Autores[[#This Row],[{campo}]]"
    for fila in range(2, ultima + 1):
        ws[f"F{fila}"] = f'=COUNTIF(Canciones[carpeta],{A("carpeta")})'
        ws[f"G{fila}"] = f'=COUNTIFS(Canciones[carpeta],{A("carpeta")},Canciones[html],"OK")'
        ws[f"H{fila}"] = (f'=IF({A("id")}="","","<a href=""#"&{A("id")}&""" class=""btn-indice"">"'
                          f'&{A("Texto del botón")}&"</a>")')
    poner_cursiva(ws, columnas, ["canciones", "hechas", "botón (index.html)"], ultima)

    # ---------- Revisar ----------
    ws = wb.create_sheet("Revisar")
    ws.append(["Qué pasa", "Canción / álbum", "Detalle"])
    for c in ws[1]:
        c.font = NEGRITA
    for fila in revisar:
        ws.append(list(fila))
        for c in ws[ws.max_row]:
            c.fill = AVISO
    if not revisar:
        ws.append(["Todo cuadra", "", ""])
    for letra, ancho in zip("ABC", (50, 55, 60)):
        ws.column_dimensions[letra].width = ancho
    ws.freeze_panes = "A2"

    # ---------- Léeme ----------
    ws = wb.create_sheet("Léeme", 0)
    texto = [
        "Metadatos de Acordes JML",
        "",
        "Canciones: una fila por canción (por cada HTML). Título, tono, cejilla... se escriben una sola vez.",
        "   carpeta y ruta se calculan con las mismas fórmulas que en Checklist.xlsx. En las celdas en",
        "   naranja el fichero no se llama como diría la fórmula (p. ej. las de Otros) y el nombre va escrito.",
        "   Otros: el autor y el título van por separado (Extremoduro / Golfa); carpeta 'otros' escrita a mano.",
        "   'nombre' (Título (Autor)) se calcula solo: es lo que se elige en Pistas.",
        "   'pistas' cuenta en cuántas pistas aparece (0 = sin álbum ni single).",
        "   index.html: el <li> de la canción para pegar en el índice. Filtra con los botones de la",
        "   cabecera: carpeta (sección) y html = OK (solo las hechas), y copia la columna.",
        "Álbumes: una fila por disco (autor, álbum, año). El id se calcula solo.",
        "Pistas: una fila por cada canción en cada disco. Elige la canción por su nombre, 'Título (Autor)',",
        "   y el álbum en los desplegables (se puede escribir para buscar). No hay que escribir rutas:",
        "   la columna gris 'fichero' muestra el HTML que le corresponde, y 'año final' el año que se usará.",
        "   Single (canción suelta, sin disco): álbum vacío y su año en la columna Año.",
        "   Año: en un álbum, déjalo vacío si es el del disco; rellénalo solo si es otro.",
        "   con: colaboradores en esa pista (Conchita + 'Bebe'). El álbum es siempre del autor principal.",
        "   Una misma canción en discos de autores distintos (Cómo hablar: Amaral y Revólver) es una sola",
        "   canción con una pista en cada disco; saldrá en la sección de los dos autores.",
        "   Para añadir un recopilatorio: una fila en Álbumes y una fila en Pistas por canción.",
        "   index.html otro autor: si el disco es de otro autor, el <li> para la sección de ese autor",
        "   (Cómo hablar en la sección de Revólver). Vacío en las demás pistas.",
        "Autores: una fila por carpeta (sección del índice), en el orden del menú lateral.",
        "   id: el ancla de la sección en index.html. menú = sí: tiene botón en el menú lateral.",
        "   Filtra por menú y copia 'botón (index.html)'. Para una sección nueva, pon su id y 'sí'.",
        "   'canciones' y 'hechas' cuentan las de cada carpeta.",
        "Revisar: cosas que no cuadraban al crear este Excel. Se puede borrar cuando estén resueltas.",
        "",
        "En cursiva: columnas calculadas con fórmula (no hace falta escribir en ellas).",
        "",
        "Creado con migrar_excel.py a partir de Checklist.xlsx (que no se ha modificado).",
    ]
    for linea in texto:
        ws.append([linea])
    ws["A1"].font = Font(bold=True, size=14)
    ws.column_dimensions["A"].width = 110
    for fila in ws.iter_rows():
        fila[0].alignment = Alignment(wrap_text=False)

    wb.calculation.fullCalcOnLoad = True
    wb.save(DESTINO)
    # Pestaña "secciones" (fórmulas de Excel 365 que openpyxl no sabe escribir)
    import sys
    sys.path.insert(0, str(BASE))
    from hoja_secciones import anadir_hoja_secciones
    anadir_hoja_secciones(DESTINO)


# ============================================================
# PROCESO
# ============================================================

def main():
    print(f"Leyendo {ORIGEN.name} (hoja {HOJA_ORIGEN})...")
    cabecera, datos, formulas = leer_origen()
    faltan = [c for c in COLUMNAS_CANCION + COLUMNAS_ALBUM + COLUMNAS_PISTA if c not in cabecera]
    if faltan:
        raise SystemExit(f"Faltan columnas en {HOJA_ORIGEN}: {faltan}")

    canciones, albumes, pistas, revisar, existentes = separar(datos)
    comprobar_html(canciones, existentes, revisar)
    filas_autores = preparar_autores(canciones)
    # Canciones en el orden de las secciones del índice, y por título dentro de cada una
    orden = {f["carpeta"]: n for n, f in enumerate(filas_autores)}
    canciones.sort(key=lambda c: (orden.get(c["carpeta"], 999), orden_alfabetico(c["Título"])))
    escribir(canciones, albumes, pistas, revisar, formulas, filas_autores)
    print(f"Autores / secciones:  {len(filas_autores)} "
          f"({sum(1 for f in filas_autores if f['menú'])} con botón en el menú)")

    multi = Counter(p["canción"] for p in pistas)
    print(f"Filas en {HOJA_ORIGEN}:   {len(datos)}")
    print(f"Canciones:            {len(canciones)}")
    print(f"   en más de una pista: {sum(1 for n in multi.values() if n > 1)}")
    print(f"   con carpeta/ruta escrita (no sale de la fórmula): {sum(1 for c in canciones if c['_fija'])}")
    print(f"Álbumes:              {len(albumes)}")
    print(f"Pistas:               {len(pistas)}")
    print(f"Para revisar:         {len(revisar)}")
    for tipo, n in Counter(r[0] for r in revisar).most_common():
        print(f"   {n:4}  {tipo}")
    print(f"\nCreado: {DESTINO.relative_to(BASE)}")


if __name__ == "__main__":
    main()
