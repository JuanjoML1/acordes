"""
xlsx_matrices.py
openpyxl no conoce las "matrices dinámicas" de Excel 365 (fórmulas que se
derraman, como las de la pestaña secciones): al guardar, las deja como
fórmulas de una sola celda. guardar() guarda con openpyxl y luego vuelve a
marcar como dinámicas las celdas que lo eran en el fichero original.

    from xlsx_matrices import guardar
    guardar(wb, ruta)          # en vez de wb.save(ruta)
"""

import os
import re
import shutil
import tempfile
import zipfile
from pathlib import Path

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
REL_METADATA = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata"


def _partes_hojas(z):
    """{nombre de hoja: ruta dentro del zip}"""
    wb = z.read("xl/workbook.xml").decode("utf8")
    rels = z.read("xl/_rels/workbook.xml.rels").decode("utf8")
    partes = {}
    for nombre, rid in re.findall(r'<sheet\b[^>]*name="([^"]+)"[^>]*r:id="(rId\d+)"', wb):
        rel = re.search(rf'<Relationship\b[^>]*Id="{rid}"[^>]*/>', rels).group(0)
        destino = re.search(r'Target="([^"]+)"', rel).group(1)
        partes[nombre] = destino.lstrip("/") if destino.startswith("/") else "xl/" + destino
    return partes


def celdas_dinamicas(ruta):
    """{hoja: {celdas con matriz dinámica}} del fichero tal como está."""
    if not Path(ruta).is_file():
        return {}
    with zipfile.ZipFile(ruta) as z:
        resultado = {}
        for hoja, parte in _partes_hojas(z).items():
            xml = z.read(parte).decode("utf8")
            celdas = {re.search(r'\br="([A-Z]+\d+)"', c).group(1)
                      for c in re.findall(r'<c\b[^>]*>', xml) if re.search(r'\bcm="\d+"', c)}
            if celdas:
                resultado[hoja] = celdas
    return resultado


def marcar_dinamicas(ruta, dinamicas):
    """Vuelve a poner cm="1" en esas celdas y el metadata.xml que lo define."""
    if not dinamicas:
        return
    tmp = Path(tempfile.mkdtemp())
    try:
        with zipfile.ZipFile(ruta) as z:
            z.extractall(tmp)
            orden = z.namelist()
            partes = _partes_hojas(z)
        for hoja, celdas in dinamicas.items():
            if hoja not in partes:
                continue
            p = tmp / partes[hoja]
            xml = p.read_text(encoding="utf8")
            for ref in celdas:
                xml = re.sub(rf'<c\b(?![^>]*\bcm=)([^>]*\br="{ref}")', r'<c cm="1"\1', xml, count=1)
            p.write_text(xml, encoding="utf8")
        # metadata.xml propio (openpyxl no lo escribe)
        (tmp / "xl/metadata.xml").write_text(METADATA, encoding="utf8")
        if "xl/metadata.xml" not in orden:
            orden.append("xl/metadata.xml")
        rels_p = tmp / "xl/_rels/workbook.xml.rels"
        rels = rels_p.read_text(encoding="utf8")
        if "metadata.xml" not in rels:
            ids = [int(i) for i in re.findall(r'Id="rId(\d+)"', rels)]
            rels = rels.replace("</Relationships>",
                                f'<Relationship Id="rId{max(ids) + 1}" Type="{REL_METADATA}" '
                                'Target="metadata.xml"/></Relationships>')
            rels_p.write_text(rels, encoding="utf8")
        tipos_p = tmp / "[Content_Types].xml"
        tipos = tipos_p.read_text(encoding="utf8")
        if "/xl/metadata.xml" not in tipos:
            tipos = tipos.replace("</Types>", f'<Override PartName="/xl/metadata.xml" '
                                              f'ContentType="{TIPO_METADATA}"/></Types>')
            tipos_p.write_text(tipos, encoding="utf8")
        nuevo = Path(str(ruta) + ".tmp")
        with zipfile.ZipFile(nuevo, "w", zipfile.ZIP_DEFLATED) as z:
            for nombre in dict.fromkeys(orden):
                if (tmp / nombre).is_file():
                    z.write(tmp / nombre, nombre)
        os.replace(nuevo, ruta)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def guardar(wb, ruta, origen=None):
    """wb.save(ruta) conservando las matrices dinámicas de 'origen' (por
    defecto, el propio fichero antes de sobrescribirlo)."""
    dinamicas = celdas_dinamicas(origen or ruta)
    wb.calculation.fullCalcOnLoad = True
    wb.save(ruta)
    marcar_dinamicas(ruta, dinamicas)
