from pathlib import Path
from bs4 import BeautifulSoup

BASE = Path(__file__).resolve().parent
CARPETA = BASE / "canciones"

eliminados = 0
archivos = 0

for html in CARPETA.rglob("*.html"):

    soup = BeautifulSoup(
        html.read_text(encoding="utf8"),
        "lxml"
    )

    scripts = soup.find_all(
        "script",
        id="jml-metadata"
    )

    if not scripts:
        continue

    for script in scripts:
        script.decompose()
        eliminados += 1

    html.write_text(
        str(soup),
        encoding="utf8"
    )

    archivos += 1

print("LIMPIEZA FINALIZADA")
print(f"Archivos modificados: {archivos}")
print(f"Bloques eliminados: {eliminados}")