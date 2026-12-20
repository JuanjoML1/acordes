// =====================================================
// cambiar_tema.js
// Gestión del tema y visibilidad de acordes
// Requiere acordes.js cargado previamente
// =====================================================

/* =====================================================
   0. PREFERENCIAS PROPIAS DE CADA SITIO
   =====================================================
   Los dos cancioneros se publican en el mismo dominio
   (juanjoml1.github.io/acordes y juanjoml1.github.io/cantoralNSB) y por
   tanto comparten localStorage. Para que el tema o los acordes de uno no
   cambien el otro, cada clave lleva la carpeta raíz del sitio, que se
   deduce de la dirección de la página (sirve igual en index, en
   crear_hoja.html o dentro de canciones/...). */

const RAIZ_SITIO = location.pathname
    .replace(/\/canciones\/.*$/, "/")
    .replace(/[^/]*$/, "");

function clavePreferencia(nombre) {
    return nombre + "@" + RAIZ_SITIO;
}

function leerPreferencia(nombre) {
    try {
        const propia = localStorage.getItem(clavePreferencia(nombre));
        // Compatibilidad: si aún no hay valor propio, se usa el antiguo compartido
        return propia !== null ? propia : localStorage.getItem(nombre);
    } catch (e) {
        return null;
    }
}

function guardarPreferencia(nombre, valor) {
    try {
        localStorage.setItem(clavePreferencia(nombre), valor);
    } catch (e) {
        /* Sin localStorage, no persiste */
    }
}

/* =====================================================
   1. CAMBIAR TEMA CLARO / OSCURO
   ===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    // El tema se aplica siempre (index y canciones), aunque la página no tenga botón #btn-theme.
    const savedTheme = leerPreferencia("theme");
    const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches;

    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
        document.body.classList.add("dark");
    } else {
        document.body.classList.remove("dark");
    }

    // El botón solo existe en index/acerca/crear_hoja.
    const toggleBtn = document.getElementById("btn-theme");
    if (!toggleBtn) return;

    // Actualizar icono
    function updateIcon() {
        toggleBtn.textContent =
            document.body.classList.contains("dark")
                ? "☀️"
                : "🌙";
    }

    // Inicializar icono
    updateIcon();

    // Cambiar tema al pulsar
    toggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        const current = document.body.classList.contains("dark")
            ? "dark"
            : "light";
        guardarPreferencia("theme", current);
        updateIcon();
    });
});

/* =====================================================
   2. MOSTRAR / OCULTAR ACORDES
   ===================================================== */

// El botón #btn-acordes solo existe en index.html
// Las canciones leen la preferencia de localStorage y ocultan las líneas que contienen exclusivamente acordes.
// Por defecto: acordes ocultos (modo gente).
// La detección se realiza mediante isChordLine() definida en acordes.js.

document.addEventListener("DOMContentLoaded", () => {
    const KEY = "mostrarAcordes";
    const btnAcordes = document.getElementById("btn-acordes");

    /* Obtener preferencia */
    function getMostrarAcordes() {
        return leerPreferencia(KEY) === "1";
    }

    /* Actualizar botón */
    function updateAcordesBtn() {
        if (!btnAcordes) return;
        const mostrar = getMostrarAcordes();
        // El icono muestra el modo actual: 🎤 cantar (solo letra), 🎸 tocar (con acordes)
        btnAcordes.textContent = mostrar ? "🎸" : "🎤";
        btnAcordes.title = mostrar
            ? "Modo tocar: con acordes (pulsa para cantar, solo letra)"
            : "Modo cantar: solo letra (pulsa para tocar, con acordes)";
        btnAcordes.setAttribute("aria-label", btnAcordes.title);
        btnAcordes.setAttribute(
            "aria-pressed",
            mostrar ? "true" : "false"
        );
    }

    /* Ocultar líneas de acordes */
    function ocultarAcordesEnPres() {
        document.querySelectorAll("pre").forEach(pre => {
            const html = pre.innerHTML;
            const lineas = html.split("\n");
            const filtradas = lineas.filter(linea => {
                // Conservar líneas vacías o con espacios.
                if (linea.trim() === "") return true;
                // Utilizar el detector común de acordes.
                return !isChordLine(linea);
            });

            if (filtradas.length !== lineas.length) {
                pre.innerHTML = filtradas.join("\n");
            }
        });
    }

    /* =================================================
       3. BOTÓN DE VISIBILIDAD EN EL ÍNDICE
       ================================================= */

    if (btnAcordes) {
        updateAcordesBtn();
        btnAcordes.addEventListener("click", () => {
            const nuevo = !getMostrarAcordes();
            guardarPreferencia(KEY, nuevo ? "1" : "0");
            updateAcordesBtn();
        });
    }

    /* =================================================
       4. APLICAR PREFERENCIA EN CANCIONES
       ================================================= */

    // Clase en <body> para que el CSS sepa si se ven los acordes
    document.body.classList.toggle("con-acordes", getMostrarAcordes());

    if (
        document.querySelector("pre") &&
        !getMostrarAcordes()
    ) {
        ocultarAcordesEnPres();
    }

    /* =================================================
       5. REAPLICAR TRAS TRANSPONER
       ================================================= */

    // Envolvemos las funciones globales para volver a ocultar las líneas de acordes después de ejecutarlas.

    [
        "subirTono",
        "bajarTono",
        "resetTono",
        "toggleCifrado"
    ].forEach(nombre => {
        const original = window[nombre];
        if (
            typeof original === "function" &&
            !original._conAcordesEnvuelto
        ) {
            const envuelta = function () {
                const r = original.apply(this, arguments);
                if (!getMostrarAcordes()) {
                    ocultarAcordesEnPres();
                }
                return r;
            };
            envuelta._conAcordesEnvuelto = true;
            window[nombre] = envuelta;
        }
    });
});

/* =====================================================
   6. INSTRUMENTO: GUITARRA / UKELELE
   =====================================================
   El botón G/U del índice abre un menú lateral (#instrumento-lateral,
   lo abre y cierra barra_lateral.js) con las dos opciones.
   Al elegir una se guarda la preferencia "instrumento" (guitarra /
   ukelele); transponer.js la lee al abrir cada canción y, en ukelele,
   la transporta −5 semitonos. El botón muestra la letra del
   instrumento elegido: G guitarra, U ukelele/guitarlele. */

document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("btn-instrumento");
    if (!btn) return;
    const opciones = document.querySelectorAll(".opcion-instrumento");

    const actual = () => leerPreferencia("instrumento") === "ukelele" ? "ukelele" : "guitarra";

    function actualizar() {
        const instrumento = actual();
        const uke = instrumento === "ukelele";
        btn.textContent = uke ? "U" : "G";
        btn.title = (uke ? "Instrumento: ukelele/guitarlele (−5)" : "Instrumento: guitarra") +
            ". Pulsa para elegir";
        btn.setAttribute("aria-label", btn.title);
        btn.removeAttribute("aria-pressed");
        opciones.forEach(o =>
            o.setAttribute("aria-pressed", o.dataset.instrumento === instrumento ? "true" : "false")
        );
    }

    actualizar();
    opciones.forEach(o => o.addEventListener("click", () => {
        guardarPreferencia("instrumento", o.dataset.instrumento);
        actualizar();
    }));
});
