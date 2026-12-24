"""
hoja_secciones.py
Añade (o rehace) la pestaña "secciones" en ignore/Acordes_metadatos.xlsx:
una columna por carpeta (sección del índice) con sus <li> ordenados por
título, listos para pegar en index.html. Como la del Cantoral:

  G2 "Todas?"  1 = todas las canciones, 0 = solo las acabadas (html OK y Estado vacío)
  G3 "html?"   1 = el <li>, 0 = solo el título
  Fila 1       cuántas hay en cada columna; H1, el total de canciones
  A3           autores con al menos "Mínimo" (C1) canciones, con cuántas
               tienen y cuántas están OK

En cada sección salen también los <li> de canciones que están en un disco
de ese autor aunque sean de otro (Cómo hablar en Revólver), sacados de la
columna 'index.html otro autor' de Pistas.

Las fórmulas son matrices dinámicas de Excel 365 (LET, FILTER, SORTBY,
XLOOKUP...): se calculan al abrir el Excel. openpyxl no sabe escribirlas,
así que la pestaña se mete directamente en el .xlsx.

Uso (con el Excel cerrado):
    python hoja_secciones.py
migrar_excel.py la añade también cada vez que crea el Excel.
"""

import os
import re
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

BASE = Path(__file__).resolve().parent
EXCEL = BASE / "ignore" / "Acordes_metadatos.xlsx"
HOJA = "secciones"
COLUMNAS = ("I", "AN")      # una columna por carpeta, de I a AN

NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
METADATA = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    f'<metadata xmlns="{NS_MAIN}" '
    'xmlns:xda="http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray">'
    '<metadataTypes count="1"><metadataType name="XLDAPR" minSupportedVersion="120000" copy="1" '
    'pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" '
    'clearComments="1" assign="1" coerce="1" cellMeta="1"/></metadataTypes>'
    '<futureMetadata name="XLDAPR" count="1"><bk><extLst><ext uri="{bdbb8cdc-fa1e-496e-a857-3c3f30c029c3}">'
    '<xda:dynamicArrayProperties fDynamic="1" fCollapsed="0"/></ext></extLst></bk></futureMetadata>'
    '<cellMetadata count="1"><bk><rc t="1" v="0"/></bk></cellMetadata></metadata>')
TIPO_METADATA = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml"
TIPO_HOJA = "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"
REL_HOJA = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet"
REL_METADATA = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata"


# ============================================================
# FÓRMULAS
# ============================================================

def col2n(c):
    n = 0
    for ch in c:
        n = n * 26 + ord(ch) - 64
    return n


def n2col(n):
    s = ""
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


def a_fichero(f):
    """Fórmula como se escribe en Excel → como se guarda en el .xlsx."""
    nombres = set(re.findall(r"(?:LET\(|,)\s*([a-z]{3,})\s*,", f))
    for fn in ("FILTER", "SORT"):
        f = re.sub(rf"(?<![\w.]){fn}\(", f"_xlfn._xlws.{fn}(", f)
    for fn in ("LET", "SORTBY", "UNIQUE", "VSTACK", "HSTACK", "TOCOL", "ANCHORARRAY", "XLOOKUP"):
        f = re.sub(rf"(?<![\w.]){fn}\(", f"_xlfn.{fn}(", f)
    partes = re.split(r'("[^"]*"|\[[^\]]*\])', f)     # sin tocar textos ni [columnas]
    for i in range(0, len(partes), 2):
        for nombre in nombres:
            partes[i] = re.sub(rf"(?<![\w.]){nombre}(?![\w(])", f"_xlpm.{nombre}", partes[i])
    return "".join(partes)


def slug_formula(x):
    t = x
    for a, b in ((".", ""), ("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u"), (" ", "_"),
                 ("¿", ""), ("?", ""), ("¡", ""), ("!", ""), (",", "")):
        t = f'SUBSTITUTE({t},"{a}","{b}")'
    return f"LOWER({t})"


def lista_seccion(c):
    return (
        f'IF({c}$2="","",LET(carp,{c}$2,conli,$G$3=1,'
        # acabada: html = OK y Estado vacío
        'okf,IF($G$2=1,1,(Canciones[html]="OK")*(Canciones[Estado]="")),'
        'mprin,(Canciones[carpeta]=carp)*okf,'
        'kprin,IF(Canciones[carpeta]="otros",Canciones[Autor]&" - "&Canciones[Título],Canciones[Título]),'
        'vprin,IF(conli,Canciones[index.html],kprin),'
        'autalb,XLOOKUP(Pistas[álbum],Albumes[id],Albumes[Autor],""),'
        'carpalb,XLOOKUP(autalb,Autores[Autor],Autores[carpeta],""),'
        'htmlp,XLOOKUP(Pistas[canción],Canciones[nombre],Canciones[html],""),'
        'titp,XLOOKUP(Pistas[canción],Canciones[nombre],Canciones[Título],""),'
        # LEN: un Estado vacío da 0 (XLOOKUP de una celda vacía daría 0, no "")
        'estp,XLOOKUP(Pistas[canción],Canciones[nombre],LEN(Canciones[Estado]),0),'
        'motro,(Pistas[index.html otro autor]<>"")*(carpalb=carp)*IF($G$2=1,1,(htmlp="OK")*(estp=0)),'
        'votro,IF(conli,Pistas[index.html otro autor],titp),'
        'res,TOCOL(SORTBY(VSTACK(IF(mprin,vprin,NA()),IF(motro,votro,NA())),VSTACK(kprin,titp),1),2),'
        'IFERROR(res,"")))')


def celdas():
    """{celda: (contenido, es_fórmula, es_matriz)}"""
    primera, ultima = (col2n(c) for c in COLUMNAS)
    columnas = [n2col(i) for i in range(primera, ultima + 1)]
    rango1 = f"{columnas[0]}1:{columnas[-1]}1"
    c = {
        "A1": ("SECCIONES", False, False), "B1": ("Mínimo", False, False), "C1": (6, False, False),
        "A2": ("Autor", False, False), "B2": ("minusc", False, False), "C2": ("Cuántas", False, False),
        "D2": ("OK", False, False), "F2": ("Todas?", False, False), "G2": (0, False, False),
        "H2": ("SECCIONES", False, False), "F3": ("html?", False, False), "G3": (1, False, False),
        # Total de canciones (sin contar dos veces las que salen también en otra sección)
        "H1": (f'SUM({rango1})-IF($G$2=1,COUNTIF(Pistas[index.html otro autor],"?*"),'
               'SUM((Pistas[index.html otro autor]<>"")*(XLOOKUP(Pistas[canción],Canciones[nombre],'
               'Canciones[html],"")="OK")*(XLOOKUP(Pistas[canción],Canciones[nombre],LEN(Canciones[Estado]),0)=0)))', True, False),
        columnas[0] + "2": ("TRANSPOSE(SORT(UNIQUE(Canciones[carpeta])))", True, True),
        "A3": ('LET(aut,SORT(UNIQUE(FILTER(Canciones[Autor],Canciones[Autor]<>""))),'
               'cnt,COUNTIF(Canciones[Autor],aut),oks,COUNTIFS(Canciones[Autor],aut,Canciones[html],"OK"),'
               f'slg,{slug_formula("aut")},FILTER(HSTACK(aut,slg,cnt,oks),cnt>=C1))', True, True),
    }
    for col in columnas:
        c[f"{col}1"] = (f'IF({col}$2="","",COUNTIF(ANCHORARRAY({col}3),"?*"))', True, False)
        c[f"{col}3"] = (lista_seccion(col), True, True)
    return c


def xml_hoja():
    filas = {}
    for ref, (valor, formula, matriz) in celdas().items():
        col, fila = re.match(r"([A-Z]+)(\d+)", ref).groups()
        if formula:
            fx = escape(a_fichero(valor))
            xml = (f'<c r="{ref}" t="str" cm="1"><f t="array" ref="{ref}">{fx}</f><v></v></c>' if matriz
                   else f'<c r="{ref}"><f>{fx}</f></c>')
        elif isinstance(valor, (int, float)):
            xml = f'<c r="{ref}"><v>{valor}</v></c>'
        else:
            xml = f'<c r="{ref}" t="inlineStr"><is><t>{escape(valor)}</t></is></c>'
        filas.setdefault(int(fila), []).append((col2n(col), xml))
    datos = "".join(f'<row r="{f}">' + "".join(x for _, x in sorted(filas[f])) + "</row>"
                    for f in sorted(filas))
    return ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<worksheet xmlns="{NS_MAIN}">'
            '<sheetViews><sheetView workbookViewId="0"><pane ySplit="2" topLeftCell="A3" '
            'activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
            '<sheetFormatPr defaultRowHeight="15"/>'
            f'<cols><col min="1" max="1" width="22" customWidth="1"/>'
            f'<col min="2" max="2" width="20" customWidth="1"/>'
            f'<col min="{col2n(COLUMNAS[0])}" max="{col2n(COLUMNAS[1])}" width="28" customWidth="1"/></cols>'
            f"<sheetData>{datos}</sheetData>"
            '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>'
            "</worksheet>")


# ============================================================
# METER LA PESTAÑA EN EL .xlsx
# ============================================================

def anadir_hoja_secciones(ruta):
    ruta = Path(ruta)
    tmp = Path(tempfile.mkdtemp())
    try:
        with zipfile.ZipFile(ruta) as z:
            z.extractall(tmp)
            orden = z.namelist()

        wb = (tmp / "xl/workbook.xml").read_text(encoding="utf8")
        rels = (tmp / "xl/_rels/workbook.xml.rels").read_text(encoding="utf8")
        tipos = (tmp / "[Content_Types].xml").read_text(encoding="utf8")

        m = re.search(rf'<sheet\b[^>]*name="{HOJA}"[^>]*r:id="(rId\d+)"[^>]*/>', wb)
        if m:   # ya existe: se reescribe su fichero
            destino = re.search(rf'<Relationship\b[^>]*Id="{m.group(1)}"[^>]*/>', rels)
            destino = re.search(r'Target="([^"]+)"', destino.group(0)).group(1)
            parte = destino.lstrip("/") if destino.startswith("/") else "xl/" + destino
        else:
            n = 1
            while (tmp / f"xl/worksheets/sheet{n}.xml").exists():
                n += 1
            parte = f"xl/worksheets/sheet{n}.xml"
            ids = [int(i) for i in re.findall(r'Id="rId(\d+)"', rels)]
            rid = f"rId{max(ids) + 1}"
            rels = rels.replace("</Relationships>",
                                f'<Relationship Id="{rid}" Type="{REL_HOJA}" '
                                f'Target="/{parte}"/></Relationships>')
            hoja_id = max(int(i) for i in re.findall(r'sheetId="(\d+)"', wb)) + 1
            wb = wb.replace("</sheets>",
                            f'<sheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/'
                            f'relationships" name="{HOJA}" sheetId="{hoja_id}" r:id="{rid}"/></sheets>')
            tipos = tipos.replace("</Types>",
                                  f'<Override PartName="/{parte}" ContentType="{TIPO_HOJA}"/></Types>')
            orden.append(parte)

        # Metadatos de matrices dinámicas (sin ellos, Excel no "derrama" las fórmulas)
        if not (tmp / "xl/metadata.xml").exists():
            (tmp / "xl/metadata.xml").write_text(METADATA, encoding="utf8")
            orden.append("xl/metadata.xml")
            ids = [int(i) for i in re.findall(r'Id="rId(\d+)"', rels)]
            rels = rels.replace("</Relationships>",
                                f'<Relationship Id="rId{max(ids) + 1}" Type="{REL_METADATA}" '
                                'Target="metadata.xml"/></Relationships>')
            tipos = tipos.replace("</Types>", f'<Override PartName="/xl/metadata.xml" '
                                              f'ContentType="{TIPO_METADATA}"/></Types>')

        # Que Excel lo calcule todo al abrir
        if "fullCalcOnLoad" not in wb:
            wb = re.sub(r"<calcPr\b", '<calcPr fullCalcOnLoad="1"', wb) if "<calcPr" in wb else \
                wb.replace("</workbook>", '<calcPr fullCalcOnLoad="1"/></workbook>')
        for f in ("xl/calcChain.xml",):
            if (tmp / f).exists():
                (tmp / f).unlink()
                rels = re.sub(r'<Relationship\b[^>]*Target="/?(xl/)?calcChain.xml"[^>]*/>', "", rels)
                tipos = re.sub(r'<Override PartName="/xl/calcChain.xml"[^>]*/>', "", tipos)

        (tmp / parte).write_text(xml_hoja(), encoding="utf8")
        (tmp / "xl/workbook.xml").write_text(wb, encoding="utf8")
        (tmp / "xl/_rels/workbook.xml.rels").write_text(rels, encoding="utf8")
        (tmp / "[Content_Types].xml").write_text(tipos, encoding="utf8")

        nuevo = ruta.with_suffix(".tmp.xlsx")
        with zipfile.ZipFile(nuevo, "w", zipfile.ZIP_DEFLATED) as z:
            for nombre in dict.fromkeys(orden):
                if (tmp / nombre).is_file():
                    z.write(tmp / nombre, nombre)
        os.replace(nuevo, ruta)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    if not EXCEL.is_file():
        raise SystemExit(f"No existe {EXCEL.relative_to(BASE)}")
    try:
        anadir_hoja_secciones(EXCEL)
    except PermissionError:
        raise SystemExit("❌ No se puede guardar: cierra el Excel y vuelve a ejecutarlo.")
    print(f"Pestaña '{HOJA}' lista en {EXCEL.relative_to(BASE)}. Ábrelo en Excel para que se calcule.")


if __name__ == "__main__":
    main()
