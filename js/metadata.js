/* =====================================================
   metadata.js
   Rellena la página de la canción con sus metadatos
   (<script id="xxx-metadata" type="application/json">):
   título, números, tono, ficha y enlaces de YouTube.
   Común a los dos cancioneros.
   ===================================================== */

function obtenerValor(objeto, ruta) {
    return ruta.split(".").reduce(
        (valor, clave) => valor?.[clave],
        objeto
    );
}

// ============================================================
// CARGAR CAMPOS INDIVIDUALES
// ============================================================

function cargarCampos(elemento, datos) {
    // Textos
    elemento.querySelectorAll("[data-md]").forEach(el => {
        const valor = obtenerValor(datos, el.dataset.md);
        el.textContent = valor ?? "-";
    });
    // Enlaces
    const enlaces = [];
    if (elemento.matches("[data-md-href]")) {
        enlaces.push(elemento);
    }
    enlaces.push(...elemento.querySelectorAll("[data-md-href]"));
    enlaces.forEach(el => {
        const valor = obtenerValor(datos, el.dataset.mdHref);
        if (valor) {
            el.href = valor;
            el.style.removeProperty("display");
        } else {
            el.removeAttribute("href");
            el.style.display = "none";
        }
    });
}

// ============================================================
// CARGAR LISTAS DINÁMICAS
// ============================================================

function cargarListas(metadata) {
    document.querySelectorAll("[data-md-list]").forEach(lista => {
        const ruta = lista.dataset.mdList;
        const datos = obtenerValor(metadata, ruta);
        // Guardar todas las filas originales como plantilla
        const plantilla = Array.from(lista.children).map(
            elemento => elemento.cloneNode(true)
        );

        if (!Array.isArray(datos) || datos.length === 0) {
            lista.replaceChildren();
            lista.style.display = "none";
            return;
        }

        lista.style.removeProperty("display");
        lista.replaceChildren();
        // Crear un bloque completo de filas por cada edición
        datos.forEach((item, indice) => {
            plantilla.forEach((fila, posicion) => {
                const elemento = fila.cloneNode(true);
                if (indice > 0 && posicion === 0) {
                    elemento.classList.add("inicio-edicion");
                }
                cargarCampos(elemento, item);
                lista.appendChild(elemento);
            });
        });
    });
}

// ============================================================
// LEER LOS METADATOS
// ============================================================

/* Lee el JSON de metadatos. Si viene con formato de Python
   (None, True, False: plantillas sin rellenar), se corrige al vuelo
   para que la página se vea igual, y se avisa en la consola. */
function leerMetadata(script) {
    const texto = script.textContent;
    try {
        return JSON.parse(texto);
    } catch (e) {
        try {
            const corregido = texto
                .replace(/([:\[,]\s*)None\b/g, "$1null")
                .replace(/([:\[,]\s*)True\b/g, "$1true")
                .replace(/([:\[,]\s*)False\b/g, "$1false");
            const metadata = JSON.parse(corregido);
            console.warn("Metadatos con formato de Python (None/True/False) en " +
                location.pathname + ": revisa esta canción con actualizar_metadata.py");
            return metadata;
        } catch (e2) {
            console.error("Metadatos no válidos en " + location.pathname, e2);
            return {};
        }
    }
}

/* Título a partir del nombre del fichero ("eres_funky.html" → "Eres funky"),
   para canciones cuyos metadatos aún no tienen título */
function tituloDesdeArchivo() {
    const nombre = decodeURIComponent(location.pathname.split("/").pop() || "")
        .replace(/\.html?$/i, "")
        .replace(/_/g, " ")
        .trim();
    return nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : null;
}

// ============================================================
// CARGAR METADATA
// ============================================================

function cargarMetadata() {
    // Vale para cualquier cancionero: <script id="xxx-metadata" type="application/json">
    const script = document.querySelector('script[type="application/json"][id$="-metadata"]');

    if (!script) {
        console.error("No se encuentran los metadatos (script id=\"...-metadata\")");
        return;
    }

    const metadata = leerMetadata(script);
    if (!metadata.titulo) metadata.titulo = tituloDesdeArchivo();

    // Primero las listas
    cargarListas(metadata);

    // Después los campos individuales
    document.querySelectorAll("[data-md]").forEach(el => {
        if (el.closest("[data-md-list]")) return;
        const valor = obtenerValor(metadata, el.dataset.md);
        el.textContent = valor ?? "-";
    });

    // Enlaces individuales
    document.querySelectorAll("[data-md-href]").forEach(el => {
        if (el.closest("[data-md-list]")) return;
        const valor = obtenerValor(metadata, el.dataset.mdHref);
        if (valor) {
            el.href = valor;
            el.style.removeProperty("display");
        } else {
            el.removeAttribute("href");
            el.style.display = "none";
        }
    });
}

document.addEventListener("DOMContentLoaded", cargarMetadata);