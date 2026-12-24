"""
revisar_excel.py
Revisa ignore/Acordes_metadatos.xlsx y rehace SOLO su pestaña "Revisar".
No toca ningún HTML ni ninguna otra pestaña.

Qué mira:
  Canciones  filas sin título o autor, dos filas con el mismo fichero o el
             mismo nombre, html=OK sin fichero, fichero sin html=OK, HTML de
             la carpeta canciones que no están en el Excel
  Álbumes    álbumes repetidos, sin año o sin ninguna pista
  Pistas     canción o álbum que no existen, singles sin año, misma canción
             dos veces en el mismo álbum
  Autores    carpetas de canciones sin fila en Autores, filas repetidas
  index.html canciones hechas cuyo <li> no está en el índice (o no igual), y
             <li> del índice que no salen del Excel; botones del menú

Las columnas con fórmula se calculan aquí igual que en Excel, así que no
hace falta haber abierto y guardado el Excel antes.

El Excel tiene que estar CERRADO (si no, Windows no deja guardarlo).

Uso (desde la carpeta del repositorio):
    python revisar_excel.py
"""

import re
import os
import sys
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_matrices import guardar
from actualizar_metadata import autor_principal, es_formula, limpiar, slug

BASE = Path(__file__).resolve().parent
EXCEL = BASE / "ignore" / "Acordes_metadatos.xlsx"
CARPETA_CANCIONES = BASE / "canciones"
INDICE = BASE / "index.html"

AVISO = PatternFill("solid", fgColor="FFF2CC")
NEGRITA = Font(bold=True)


def nfc(texto):
    return unicodedata.normalize("NFC", str(texto))


def acabada(c):
    """html = OK (el HTML existe) y nada en Estado (REVISAR, ACORDES...)."""
    return c["html"] == "OK" and not c["estado"]


def leer_tabla(wb, hoja):
    if hoja not in wb.sheetnames:
        return []
    filas = list(wb[hoja].iter_rows(values_only=True))
    if not filas:
        return []
    cabecera = [str(c).strip() if c is not None else None for c in filas[0]]
    return [(n, dict(zip(cabecera, f))) for n, f in enumerate(filas[1:], start=2)
            if any(v is not None for v in f)]


# ============================================================
# REVISIÓN
# ============================================================

def revisar(wb):
    r = []   # (qué pasa, canción / álbum, detalle)

    # ---------- Canciones ----------
    canciones, por_nombre, por_clave = [], {}, {}
    for n, f in leer_tabla(wb, "Canciones"):
        titulo, autor = limpiar(f.get("Título")), limpiar(f.get("Autor"))
        if titulo is None or autor is None:
            r.append(("Canción sin título o sin autor", f"Canciones fila {n}", titulo or autor or ""))
            if titulo is None:
                continue
        carpeta, ruta = f.get("carpeta"), f.get("ruta")
        carpeta = slug(autor_principal(autor)) if es_formula(carpeta) or carpeta is None else limpiar(carpeta)
        ruta = slug(titulo) + ".html" if es_formula(ruta) or ruta is None else limpiar(ruta)
        c = {"fila": n, "titulo": titulo, "autor": autor or "", "carpeta": carpeta, "ruta": ruta,
             "clave": nfc(f"{carpeta}/{ruta}"), "html": (limpiar(f.get("html")) or "").upper(),
             "estado": limpiar(f.get("Estado")),
             "tono": limpiar(f.get("Tono")), "nombre": f"{titulo} ({autor})"}
        if c["clave"].lower() in por_clave:
            r.append(("Dos filas de Canciones con el mismo fichero", c["clave"],
                      f"filas {por_clave[c['clave'].lower()]['fila']} y {n}"))
        else:
            por_clave[c["clave"].lower()] = c
        if c["nombre"] in por_nombre:
            r.append(("Dos canciones con el mismo nombre 'Título (Autor)': en Pistas no se pueden "
                      "distinguir", c["nombre"], f"filas {por_nombre[c['nombre']]['fila']} y {n}"))
        else:
            por_nombre[c["nombre"]] = c
        canciones.append(c)

    # ---------- Ficheros ----------
    if CARPETA_CANCIONES.is_dir():
        existentes = {nfc(p.relative_to(CARPETA_CANCIONES).as_posix()).lower(): p.relative_to(CARPETA_CANCIONES).as_posix()
                      for p in CARPETA_CANCIONES.rglob("*.html")}
        for c in canciones:
            existe = c["clave"].lower() in existentes
            if c["html"] == "OK" and not existe:
                r.append(("Marcada html=OK pero no existe el fichero", c["clave"], ""))
            elif c["html"] != "OK" and existe:
                r.append(("Existe el HTML pero no está marcada html=OK", c["clave"], c["html"]))
        for clave, ruta in sorted(existentes.items()):
            if clave not in por_clave and "plantilla" not in ruta:
                r.append(("HTML que no está en el Excel", ruta, ""))
    else:
        r.append(("No se han comprobado los ficheros (no está la carpeta canciones)", "", ""))

    # ---------- Álbumes ----------
    albumes, usados = {}, Counter()
    for n, f in leer_tabla(wb, "Álbumes"):
        autor, album = limpiar(f.get("Autor")), limpiar(f.get("Álbum"))
        if album is None:
            continue
        id_album = f"{autor} — {album}"
        if id_album in albumes:
            r.append(("Álbum repetido en Álbumes", id_album, f"filas {albumes[id_album]['fila']} y {n}"))
            continue
        albumes[id_album] = {"fila": n, "autor": autor, "año": limpiar(f.get("Año"))}
        if albumes[id_album]["año"] is None:
            r.append(("Álbum sin año", id_album, ""))

    # ---------- Pistas ----------
    pistas = []
    vistas = defaultdict(list)
    for n, f in leer_tabla(wb, "Pistas"):
        nombre, id_album = limpiar(f.get("canción")), limpiar(f.get("álbum"))
        if nombre is None:
            if any(limpiar(v) is not None for k, v in f.items() if k and "ayuda" not in k
                   and not es_formula(v)):
                r.append(("Pista sin canción", f"Pistas fila {n}", id_album or ""))
            continue
        c = por_nombre.get(nombre)
        if c is None:
            r.append(("Pista de una canción que no está en Canciones", f"Pistas fila {n}", nombre))
            continue
        if id_album is not None and id_album not in albumes:
            r.append(("Pista con un álbum que no está en Álbumes", f"Pistas fila {n}", id_album))
            continue
        if id_album is None and limpiar(f.get("link")) is None and limpiar(f.get("Año")) is None:
            r.append(("Single sin año ni enlace (pista sin álbum, año ni link)", f"Pistas fila {n}", nombre))
        if id_album:
            usados[id_album] += 1
            if vistas[(c["clave"], id_album)]:
                r.append(("Misma canción dos veces en el mismo álbum", nombre,
                          f"{id_album} (filas {vistas[(c['clave'], id_album)][0]} y {n})"))
            vistas[(c["clave"], id_album)].append(n)
        pistas.append((c, albumes.get(id_album)))
    for id_album in albumes:
        if not usados[id_album]:
            r.append(("Álbum sin ninguna pista", id_album, ""))

    # ---------- Autores ----------
    filas_autores = leer_tabla(wb, "Autores")
    carpetas_autores = Counter(limpiar(f.get("carpeta")) for _, f in filas_autores)
    for carpeta, veces in carpetas_autores.items():
        if carpeta and veces > 1:
            r.append(("Carpeta repetida en Autores", carpeta, f"{veces} filas"))
    if filas_autores:
        for carpeta in sorted({c["carpeta"] for c in canciones} - set(carpetas_autores)):
            r.append(("Carpeta de canciones sin fila en Autores (no tendrá botón)", carpeta, ""))

    # ---------- index.html ----------
    if INDICE.is_file():
        indice = nfc(INDICE.read_text(encoding="utf8"))
        en_indice = set(re.findall(r"<li\b[^>]*>.*?</li>", indice))
        generados = set()
        for c in canciones:
            otros = c["carpeta"] == "otros"
            linea = nfc(f'<li data-author="{"Otros" if otros else c["autor"]}">'
                        f'<a href="canciones/{c["clave"]}">'
                        f'{c["autor"] + " - " if otros else ""}{c["titulo"]}</a></li>')
            generados.add(linea)
            if acabada(c) and linea not in en_indice:
                r.append(("Acabada (html=OK, Estado vacío) pero su <li> no está así en index.html", c["clave"], linea))
        for c, album in pistas:   # discos de otro autor: el <li> en la sección de ese autor
            if album and album["autor"] != autor_principal(c["autor"]):
                linea = nfc(f'<li data-author="{album["autor"]}"><a href="canciones/{c["clave"]}">'
                            f'{c["titulo"]}</a></li>')
                generados.add(linea)
                if acabada(c) and linea not in en_indice:
                    r.append(("Acabada y en un disco de otro autor, pero falta su <li> en la sección "
                              "de ese autor", c["clave"], linea))
        for linea in sorted(en_indice - generados):
            r.append(("<li> de index.html que no sale del Excel", "", linea))

        # Botones del menú lateral
        bloque = re.search(r'id="secciones-lateral".*?</div>', indice, re.S)
        botones = set(re.findall(r'href="#([^"]+)"', bloque.group(0))) if bloque else set()
        anclas = set(re.findall(r'class="ancla-seccion" id="([^"]+)"', indice))
        for id_ in sorted(botones - anclas):
            r.append(("Botón del menú sin sección en index.html", f"#{id_}", ""))
        for _, f in filas_autores:
            id_ = limpiar(f.get("id"))
            if (limpiar(f.get("menú")) or "").lower() == "sí" and id_ and id_ not in botones:
                r.append(("Autor con menú = sí, pero su botón no está en index.html",
                          limpiar(f.get("Autor")) or "", f"#{id_}"))
    else:
        r.append(("No se ha comprobado index.html (no está)", "", ""))

    return r, len(canciones), len(albumes), len(pistas)


# ============================================================
# ESCRIBIR LA PESTAÑA
# ============================================================

def escribir_revisar(wb, filas):
    posicion = wb.sheetnames.index("Revisar") if "Revisar" in wb.sheetnames else len(wb.sheetnames)
    if "Revisar" in wb.sheetnames:
        del wb["Revisar"]
    ws = wb.create_sheet("Revisar", posicion)
    ws.append(["Qué pasa", "Canción / álbum", "Detalle"])
    for celda in ws[1]:
        celda.font = NEGRITA
    ws["E1"] = f"Revisado el {datetime.now():%d/%m/%Y %H:%M} con revisar_excel.py"
    ws["E1"].font = Font(italic=True, color="808080")
    for fila in filas:
        ws.append(list(fila))
        for celda in ws[ws.max_row][:3]:
            celda.fill = AVISO
    if not filas:
        ws.append(["Todo cuadra", "", ""])
    for letra, ancho in zip("ABC", (60, 55, 80)):
        ws.column_dimensions[letra].width = ancho
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:C{max(2, ws.max_row)}"


def main():
    if not EXCEL.is_file():
        raise SystemExit(f"No existe {EXCEL.relative_to(BASE)}")
    print(f"Revisando {EXCEL.relative_to(BASE)}...")
    wb = load_workbook(EXCEL)
    filas, n_canciones, n_albumes, n_pistas = revisar(wb)
    print(f"Canciones: {n_canciones}   Álbumes: {n_albumes}   Pistas: {n_pistas}")
    print(f"Para revisar: {len(filas)}")
    for tipo, n in Counter(f[0] for f in filas).most_common():
        print(f"   {n:4}  {tipo}")

    escribir_revisar(wb, filas)
    # Se guarda primero en un fichero temporal y luego sustituye al Excel: si
    # algo falla a medias, el Excel queda como estaba (sin dejar copias).
    temporal = EXCEL.with_name(EXCEL.stem + ".tmp.xlsx")
    try:
        # Como wb.save, pero sin estropear las fórmulas que se derraman (pestaña secciones)
        guardar(wb, temporal, origen=EXCEL)
        os.replace(temporal, EXCEL)
    except PermissionError:
        temporal.unlink(missing_ok=True)
        raise SystemExit("\n❌ No se puede guardar: cierra el Excel y vuelve a ejecutarlo.")
    print(f"\nPestaña Revisar actualizada en {EXCEL.relative_to(BASE)}")


if __name__ == "__main__":
    main()
