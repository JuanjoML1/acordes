const buscador = document.getElementById("buscador");
const filtro = document.getElementById("filtro");
const items = document.querySelectorAll("li");

// Función para normalizar texto (quita tildes)
function normalizar(texto) {
    return texto
        .toLowerCase()                        // todo en minúsculas
        .normalize("NFD")                     // separa letras y acentos
        .replace(/[\u0300-\u036f]/g, "")      // elimina los acentos
        .replace(/[^\w\s]/g, "")              // elimina toda la puntuación
        //.replace(/\s+/g, "")                  // elimina todos los espacios
        .trim();                              // elimina espacios al inicio y final
}

function filtrar() {
    const texto = normalizar(buscador.value);
    const tipo = filtro.value;

    items.forEach(li => {
        const titulo = normalizar(li.querySelector("a").textContent);
        const autor = normalizar(li.dataset.author || "");
        const momentos = (li.dataset.momento || "").split(",").map(normalizar);
        const bib = normalizar(li.dataset.bib || "");
        const nold = normalizar(li.dataset.nold || "");
        const nrcc = normalizar(li.dataset.nrcc || "");
        const album = normalizar(li.dataset.album || "");
        const nnew = normalizar(li.dataset.nnew || "");

        let mostrar = false;

        if (tipo === "titulo") {
            mostrar = titulo.includes(texto);
        } else if (tipo === "autor") {
            mostrar = autor.includes(texto);
        } else if (tipo === "momento") {
            mostrar = momentos.some(m => m.includes(texto));
        } else if (tipo === "bib") {
            mostrar = bib.includes(texto);
        } else if (tipo === "nold") {
            mostrar = nold.includes(texto);
        } else if (tipo === "nnew") {
            mostrar = nnew.includes(texto);
        } else if (tipo === "nrcc") {
            mostrar = nrcc.includes(texto);
        } else if (tipo === "album") {
            mostrar = album.includes(texto);
        } else if (tipo === "todos") {
            mostrar = titulo.includes(texto) ||
                autor.includes(texto) ||
                momentos.some(m => m.includes(texto)) ||
                bib.includes(texto) ||
                nold.includes(texto) ||
                nnew.includes(texto) ||
                nrcc.includes(texto) ||
                album.includes(texto);
        } else {
            mostrar = true;
        }

        li.style.display = mostrar ? "" : "none";
    });

    document.querySelectorAll("ul.lista").forEach(ul => {
        const visibles = ul.querySelectorAll("li:not([style*='display: none'])").length;

        // Cabecera visual: el H2/H3 previo (ahora hay un span.ancla en medio)
        let header = ul.previousElementSibling;
        while (header && !["H2", "H3"].includes(header.tagName)) {
            header = header.previousElementSibling;
        }
        // Ancla no-sticky asociada (span.ancla-seccion justo delante del header)
        let ancla = header ? header.previousElementSibling : null;
        if (ancla && !(ancla.classList && ancla.classList.contains("ancla-seccion"))) {
            ancla = null;
        }

        // Ocultar o mostrar la lista y su cabecera (H2/H3 normalmente)
        if (visibles === 0) {
            ul.style.display = "none";
            if (header) header.style.display = "none";
            if (ancla) ancla.style.display = "none";
        } else {
            ul.style.display = "";
            if (header) header.style.display = "";
            if (ancla) ancla.style.display = "";
        }
    });

    // Luego, ocultar H2 si todos sus H3/UL asociados están ocultos
    // (saltando los span.ancla-seccion, que no cuentan como contenido)
    document.querySelectorAll("h2").forEach(h2 => {
        let next = h2.nextElementSibling;
        let algunVisible = false;

        while (next && next.tagName !== "H2") {
            const esAncla = next.classList && next.classList.contains("ancla-seccion");
            if (!esAncla && next.style.display !== "none") {
                algunVisible = true;
                break;
            }
            next = next.nextElementSibling;
        }

        h2.style.display = algunVisible ? "" : "none";
    });
}

// "input" detecta también pegar texto, borrar con el ratón o el autocorrector del móvil
buscador.addEventListener("input", filtrar);

// Ocultar las opciones del filtro para las que el índice aún no tiene datos
// (p. ej. "Álbum" mientras los <li> no lleven data-album)
const CAMPO_FILTRO = { autor: "author", momento: "momento", album: "album", nold: "nold", nnew: "nnew", nrcc: "nrcc" };
Array.from(filtro.options).forEach(opcion => {
    const campo = CAMPO_FILTRO[opcion.value];
    if (campo && !Array.from(items).some(li => li.dataset[campo])) {
        opcion.hidden = true;
        opcion.disabled = true;
    }
});
filtro.addEventListener("change", filtrar);

/* =====================================================
   RECORDAR LA POSICIÓN DEL ÍNDICE
   =====================================================
   Al abrir una canción se guarda (solo para esta pestaña) en qué canción
   se pinchó y a qué altura de la pantalla estaba. Al volver al índice
   (botón "Volver", "atrás" del navegador o recargando):
     - el buscador se vacía y se ve la lista completa;
     - la página se coloca con esa canción a la misma altura que tenía.
   Las casillas (NSB, Nuevo, RCCE, Autor) se mantienen como estaban. */

const CLAVE_INDICE = "indice@" + location.pathname.replace(/[^/]*$/, "");

// Nos encargamos nosotros de la posición, para que el navegador no la mueva
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

let ultimaCancion = null;   // { href, top } del último enlace pulsado

document.addEventListener("click", e => {
    const enlace = e.target.closest(".lista a");
    if (enlace) {
        ultimaCancion = {
            href: enlace.getAttribute("href"),
            top: enlace.getBoundingClientRect().top
        };
    }
});

function guardarEstadoIndice() {
    const estado = { y: window.scrollY, cancion: ultimaCancion, casillas: {} };
    document.querySelectorAll('#barra-fija input[type="checkbox"]').forEach(el => {
        if (el.id) estado.casillas[el.id] = el.checked;
    });
    try {
        sessionStorage.setItem(CLAVE_INDICE, JSON.stringify(estado));
    } catch (e) { /* sin sessionStorage no se recuerda */ }
}

function vaciarBuscador() {
    if (buscador.value !== "") {
        buscador.value = "";
        filtrar();
    }
}

function restaurarEstadoIndice() {
    let estado = null;
    try {
        estado = JSON.parse(sessionStorage.getItem(CLAVE_INDICE));
    } catch (e) { /* nada guardado */ }

    vaciarBuscador();
    if (!estado) return;

    Object.entries(estado.casillas || {}).forEach(([id, marcada]) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.checked = Boolean(marcada);
        el.dispatchEvent(new Event("change"));
    });

    // Con la lista completa, se busca la canción pulsada y se deja a la
    // misma altura de pantalla; si no aparece, se usa la posición guardada
    const irAPosicion = () => {
        const c = estado.cancion;
        const enlace = c && Array.from(document.querySelectorAll(".lista a"))
            .find(a => a.getAttribute("href") === c.href && a.offsetParent);
        if (enlace) {
            window.scrollTo(0, window.scrollY + enlace.getBoundingClientRect().top - c.top);
        } else {
            window.scrollTo(0, estado.y || 0);
        }
    };
    requestAnimationFrame(irAPosicion);
    setTimeout(irAPosicion, 350);
}

window.addEventListener("pagehide", guardarEstadoIndice);
window.addEventListener("load", restaurarEstadoIndice);

// Si el navegador devuelve la página tal cual estaba (caché de "atrás"),
// también se vacía el buscador y se recoloca
window.addEventListener("pageshow", e => {
    if (e.persisted) restaurarEstadoIndice();
});
