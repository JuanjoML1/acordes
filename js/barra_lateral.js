/* =====================================================
   barra_lateral.js
   Menús laterales que se abren desde la botonera:
     ☰  secciones del índice      (#secciones-lateral)
     ⚙️  herramientas              (#tools-lateral)
     G/U instrumento               (#instrumento-lateral)
   Solo puede haber uno abierto. Se cierran al elegir una opción,
   al pulsar fuera o al volver a pulsar su botón.
   ===================================================== */

const MENUS = [
    ["btn-menu", "secciones-lateral"],
    ["btn-tools", "tools-lateral"],
    ["btn-instrumento", "instrumento-lateral"]
]
    .map(([boton, menu]) => ({
        boton: document.getElementById(boton),
        menu: document.getElementById(menu)
    }))
    .filter(m => m.boton && m.menu);   // solo los que existen en esta página

function cerrarMenus(excepto) {
    MENUS.forEach(m => {
        if (m === excepto) return;
        m.menu.classList.remove("abierto");
        m.boton.setAttribute("aria-expanded", "false");
    });
}

MENUS.forEach(m => {
    m.boton.setAttribute("aria-haspopup", "true");
    m.boton.setAttribute("aria-controls", m.menu.id);
    m.boton.setAttribute("aria-expanded", "false");

    m.boton.addEventListener("click", (e) => {
        const abierto = m.menu.classList.toggle("abierto");
        m.boton.setAttribute("aria-expanded", abierto ? "true" : "false");
        cerrarMenus(m);
        e.stopPropagation(); // evita que el clic llegue al document y lo cierre
    });

    // Cerrar al elegir una opción (enlace a una sección, herramienta o instrumento)
    m.menu.querySelectorAll("a, button").forEach(el => {
        el.addEventListener("click", () => cerrarMenus(null));
    });
});

// Cerrar al pinchar fuera de los menús y de sus botones
document.addEventListener("click", (e) => {
    const dentro = MENUS.some(m => m.menu.contains(e.target) || m.boton.contains(e.target));
    if (!dentro) cerrarMenus(null);
});

//Botón "home"
document.getElementById("btn-home")?.addEventListener("click", () => {
    window.location.href = "index.html";
});

//Botón "acerca de"
document.getElementById("btn-acerca")?.addEventListener("click", () => {
    window.location.href = "acerca.html";
});

// Ajustar la altura fija superior y exponerla como --barra-h.
// - PC: la botonera es lateral (no ocupa alto) -> solo se mide #barra-fija.
// - Móvil: header fijo arriba + #barra-fija sticky debajo -> se suman.
function actualizarAlturaBarra() {
    const header = document.getElementById("barra-superior");
    const barra = document.getElementById("barra-fija");

    const movil = window.matchMedia("(max-width: 768px)").matches;
    const altoHeader = (movil && header) ? Math.ceil(header.getBoundingClientRect().height) : 0;

    if (!barra) {
        document.documentElement.style.setProperty("--barra-h", altoHeader + "px");
        return;
    }

    const hBarra = Math.ceil(barra.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--barra-h", (altoHeader + hBarra) + "px");
}

window.addEventListener("load", actualizarAlturaBarra);
window.addEventListener("resize", actualizarAlturaBarra);
window.addEventListener("orientationchange", () => {
    // la rotación cambia la altura: medir dos veces (antes y tras el reflow)
    actualizarAlturaBarra();
    setTimeout(actualizarAlturaBarra, 300);
});
if (document.fonts && document.fonts.ready) {
    // en móvil real la fuente carga tarde y agranda la barra:
    // volver a medir cuando esté lista + margen de seguridad
    document.fonts.ready.then(() => {
        actualizarAlturaBarra();
        setTimeout(actualizarAlturaBarra, 300);
    });
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", actualizarAlturaBarra);
} else {
    actualizarAlturaBarra();
}
// red de seguridad: por si algo (fuente, zoom, teclado) cambia la altura tarde
setTimeout(actualizarAlturaBarra, 1000);