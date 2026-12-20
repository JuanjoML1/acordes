/* =====================================================
   transponer.js
   Transposición y cambio de cifrado para canciones en <pre>
   Requiere acordes.js cargado previamente
   ===================================================== */

/* =====================================================
   1. GUARDAR ORIGINALES Y DETECTAR CIFRADO
   ===================================================== */

const PRE_ORIGINALS = [];
const PRE_CIFRADOS = [];

document.querySelectorAll("pre").forEach(pre => {
    const original = pre.innerHTML;
    PRE_ORIGINALS.push(original);

    let latinas = 0;
    let inglesas = 0;
    original.split("\n").forEach(linea => {
        if (!isChordLine(linea)) return;
        recorrerAcordes(linea, raiz => {
            if (cifradoDeRaiz(raiz) === "latin") latinas++;
            else inglesas++;
        });
    });
    PRE_CIFRADOS.push(inglesas > latinas ? "english" : "latin");
});

let currentCifrado = PRE_CIFRADOS[0] || "latin";
let currentSemitones = 0;   // cambios hechos con los botones − / + en esta canción

/* Instrumento elegido en el índice (botón G/U):
   - guitarra: tono original
   - ukelele / guitarlele: −5 semitonos (como pulsar 5 veces "−")
   Los botones − / + y Reset trabajan a partir de esa posición. */
const DESPLAZAMIENTO_INSTRUMENTO = { guitarra: 0, ukelele: -5 };
let instrumento = "guitarra";

function semitonosTotales() {
    return ((DESPLAZAMIENTO_INSTRUMENTO[instrumento] || 0) + currentSemitones + 120) % 12;
}

/* =====================================================
   2. TONALIDAD ORIGINAL
   =====================================================
   Se toma de los metadatos (musica.tono) y, si no hay, del primer acorde.
   Sirve para decidir si al transportar se escribe con # o con b
   (p. ej. en Fa o en Sib se escribe Sib/Bb, no La#/A#). */

function leerTonalidad() {
    let encontrada = null;
    const guardar = (raiz, alt, tipo) => {
        if (encontrada) return;
        encontrada = {
            indice: noteIndex(raiz, alt),
            menor: /^(m(?!aj)|min)/.test(tipo || "")
        };
    };

    const script = document.querySelector('script[type="application/json"][id$="-metadata"]');
    if (script) {
        try {
            const tono = JSON.parse(script.textContent)?.musica?.tono;
            if (tono) recorrerAcordes(String(tono), guardar);
        } catch (e) { /* metadatos no válidos: se usa el primer acorde */ }
    }
    if (!encontrada) {
        // Sin tono en los metadatos: primer acorde de la canción, saltando
        // los bloques de solo/intro (<span class="solo">) y las líneas con
        // etiqueta ("Intro:", "Solo:"…), que a menudo no empiezan en la tónica.
        // Si así no hay ninguno, vale el primer acorde que aparezca.
        for (const estricto of [true, false]) {
            for (const html of PRE_ORIGINALS) {
                let enSolo = false;
                for (const linea of html.split("\n")) {
                    if (/<span[^>]*class="[^"]*\bsolo\b/.test(linea)) enSolo = true;
                    const saltar = estricto &&
                        (enSolo || /^\s*[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 .]{0,19}:/.test(textoPlano(linea)));
                    if (!saltar && isChordLine(linea)) recorrerAcordes(linea, guardar);
                    if (/<\/span>/.test(linea)) enSolo = false;
                    if (encontrada) return encontrada;
                }
            }
        }
    }
    return encontrada;
}

const TONALIDAD = leerTonalidad();

// Tonalidades que se escriben con bemoles (índice cromático de la tónica)
const BEMOLES_MAYOR = new Set([0, 1, 3, 5, 8, 10]); // Do, Reb, Mib, Fa, Lab, Sib
const BEMOLES_MENOR = new Set([0, 2, 3, 5, 7, 10]); // Dom, Rem, Mibm, Fam, Solm, Sibm

function usarBemoles(semitonos) {
    if (!TONALIDAD) return false;
    const destino = (TONALIDAD.indice + semitonos + 120) % 12;
    return TONALIDAD.menor ? BEMOLES_MENOR.has(destino) : BEMOLES_MAYOR.has(destino);
}

/* =====================================================
   3. REESCRIBIR UNA NOTA
   ===================================================== */

function nuevaNota(raiz, alteracion) {
    const origen = cifradoDeRaiz(raiz);
    const indice = noteIndex(raiz, alteracion);

    const semitonos = semitonosTotales();

    if (semitonos === 0) {
        // Sin transportar: se respeta la escritura original (# o b)
        if (origen === currentCifrado) return raiz + alteracion;
        const bemol = alteracion === "b" || alteracion === "♭";
        return nombreNota(indice, currentCifrado, bemol);
    }
    return nombreNota(indice + semitonos, currentCifrado, usarBemoles(semitonos));
}

/* =====================================================
   4. PINTAR TODOS LOS <pre>
   ===================================================== */

function pintar() {
    document.querySelectorAll("pre").forEach((pre, i) => {
        const original = PRE_ORIGINALS[i];
        if (original === undefined) return;
        pre.innerHTML = original
            .split("\n")
            .map(linea => isChordLine(linea) ? reescribirAcordes(linea, nuevaNota) : linea)
            .join("\n");
    });
    actualizarBotonCifrado();
    actualizarAvisoInstrumento();
}

/* =====================================================
   5. API (usada por los botones de cada canción)
   ===================================================== */

function subirTono() {
    currentSemitones = (currentSemitones + 1) % 12;
    pintar();
}

function bajarTono() {
    currentSemitones = (currentSemitones + 11) % 12;
    pintar();
}

function resetTono() {
    currentSemitones = 0;
    pintar();
}

function toggleCifrado() {
    currentCifrado = currentCifrado === "latin" ? "english" : "latin";
    pintar();
}

// Compatibilidad con el nombre antiguo
function transposeAll(semitonos) {
    currentSemitones = (currentSemitones + semitonos + 12) % 12;
    pintar();
}

/* =====================================================
   6. BOTONES: TEXTO, ACCESIBILIDAD Y "VOLVER"
   ===================================================== */

function botonCon(funcion) {
    return document.querySelector(`#controls-container button[onclick^="${funcion}"]`);
}

function actualizarBotonCifrado() {
    const boton = botonCon("toggleCifrado");
    if (!boton) return;
    const texto = currentCifrado === "latin" ? "Do → C" : "C → Do";
    boton.textContent = texto;
    boton.title = currentCifrado === "latin"
        ? "Pasar a cifrado americano (C, D, E…)"
        : "Pasar a cifrado latino (Do, Re, Mi…)";
    boton.setAttribute("aria-label", boton.title);
}

function prepararBotones() {
    const etiquetas = {
        bajarTono: "Bajar medio tono",
        subirTono: "Subir medio tono",
        resetTono: "Volver al tono inicial (el original, o −5 en ukelele)"
    };
    Object.entries(etiquetas).forEach(([funcion, texto]) => {
        const boton = botonCon(funcion);
        if (boton) {
            boton.title = texto;
            boton.setAttribute("aria-label", texto);
        }
    });
    actualizarBotonCifrado();

    // "Volver": si se llegó desde el índice, volver atrás conserva la búsqueda
    // y la posición; si no (enlace directo), se abre el índice.
    const volver = document.getElementById("back-button");
    if (volver) {
        volver.setAttribute("aria-label", "Volver al índice");
        volver.onclick = () => {
            let desdeIndice = false;
            try {
                const ref = new URL(document.referrer);
                const indice = new URL("../../index.html", location.href);
                const base = indice.pathname.replace(/index\.html$/, "");
                desdeIndice = ref.origin === indice.origin &&
                    (ref.pathname === indice.pathname || ref.pathname === base);
            } catch (e) { /* sin referrer */ }

            if (desdeIndice && history.length > 1) {
                history.back();
            } else {
                window.location.href = "../../index.html";
            }
        };
    }
}

prepararBotones();

/* =====================================================
   7. INSTRUMENTO (guitarra / ukelele)
   ===================================================== */

// Aviso junto al tono: "Ukelele (−5): La" (tono original para ukelele, fijo)
function actualizarAvisoInstrumento() {
    const tono = document.querySelector(".cancion-header .tono");
    if (!tono) return;

    let aviso = tono.querySelector(".aviso-instrumento");
    if (instrumento !== "ukelele") {
        if (aviso) aviso.remove();
        return;
    }
    if (!aviso) {
        aviso = document.createElement("span");
        aviso.className = "aviso-instrumento";
        tono.appendChild(aviso);
    }

    // Referencia fija: tono de la canción para ukelele (original −5), en el
    // cifrado original. No cambia al pulsar − / + ni al cambiar de cifrado.
    const desplazamiento = DESPLAZAMIENTO_INSTRUMENTO[instrumento];
    let texto = "Ukelele (−5)";
    if (TONALIDAD) {
        texto += ": " + nombreNota(TONALIDAD.indice + desplazamiento, PRE_CIFRADOS[0] || "latin",
            usarBemoles(desplazamiento)) + (TONALIDAD.menor ? "m" : "");
    }
    aviso.textContent = texto;
    aviso.title = "Transportado para ukelele/guitarlele. Se cambia con el botón G/U del índice.";
}

// La preferencia se lee al cargar la página (leerPreferencia está en cambiar_tema.js,
// que se carga después; este listener se ejecuta antes que el de cambiar_tema.js,
// así que los acordes se transportan antes de ocultarlos en modo gente).
document.addEventListener("DOMContentLoaded", () => {
    const preferido = typeof leerPreferencia === "function" ? leerPreferencia("instrumento") : null;
    instrumento = preferido === "ukelele" ? "ukelele" : "guitarra";
    if (instrumento !== "guitarra") {
        pintar();
    } else {
        actualizarAvisoInstrumento();
    }
});

/* =====================================================
   8. TAMAÑO DE LETRA AJUSTADO AL ANCHO
   =====================================================
   La letra de cada <pre> se calcula para que su línea más larga ocupe
   justo el ancho disponible (o el de cada columna, en PC con dos
   columnas). Así nunca hay barra de desplazamiento lateral ni se solapan
   las columnas: poco texto por línea → letra grande, mucho → pequeña.
   Se recalcula al transportar, al ocultar/mostrar acordes, al cambiar el
   tamaño de la ventana o girar el móvil. */

const LETRA_MIN = 9;           // px (igual en modo cantar y tocar): por debajo,
                               //     las líneas que no caben se parten
const LETRA_MIN_COLUMNAS = 14; // px: si en dos columnas la letra quedaría más
                               //     pequeña, se usa una sola columna
const LETRA_MAX_PC = 28;       // px
const LETRA_MAX_MOVIL = 22;    // px

document.body.classList.add("pagina-cancion");

let anchoCaracter = null;      // ancho de un carácter con letra de 100 px

function medirAnchoCaracter(pre) {
    if (anchoCaracter) return anchoCaracter;
    const lienzo = document.createElement("canvas").getContext("2d");
    lienzo.font = "100px " + getComputedStyle(pre).fontFamily;
    anchoCaracter = lienzo.measureText("MMMMMMMMMM").width / 10;
    return anchoCaracter;
}

// Tamaño (px) con el que "caracteres" ocupan justo "ancho" px
function tamañoParaAncho(ancho, caracteres, pre) {
    // 0.985: pequeño margen para redondeos de cada navegador
    return Math.floor((ancho * 0.985) / (caracteres * medirAnchoCaracter(pre) / 100) * 10) / 10;
}

function ajustarLetra() {
    const movil = window.matchMedia("(max-width: 768px)").matches;
    const maximo = movil ? LETRA_MAX_MOVIL : LETRA_MAX_PC;
    const minimo = LETRA_MIN;

    document.querySelectorAll("pre").forEach(pre => {
        const lineas = pre.textContent.split("\n").map(l => l.replace(/\s+$/, ""));
        const caracteres = Math.max(1, ...lineas.map(l => l.length));

        // Ancho disponible: el del contenedor, sin su relleno
        const padre = pre.parentElement;
        const estiloPadre = getComputedStyle(padre);
        const disponible = padre.clientWidth -
            parseFloat(estiloPadre.paddingLeft) - parseFloat(estiloPadre.paddingRight);

        // Columnas según el CSS (2 en PC, 1 en móvil)
        pre.style.columnCount = "";
        const estilo = getComputedStyle(pre);
        let columnas = parseInt(estilo.columnCount, 10) || 1;
        let hueco = columnas > 1 ? (parseFloat(estilo.columnGap) || 0) : 0;
        let tamaño = tamañoParaAncho((disponible - hueco * (columnas - 1)) / columnas, caracteres, pre);

        // Si en dos columnas la letra queda pequeña, mejor una sola columna
        if (columnas > 1 && tamaño < Math.max(minimo, LETRA_MIN_COLUMNAS)) {
            pre.style.columnCount = "1";
            columnas = 1;
            hueco = 0;
            tamaño = tamañoParaAncho(disponible, caracteres, pre);
        }

        tamaño = Math.min(tamaño, maximo);

        // Si ni así cabe, letra mínima y las líneas largas bajan a la siguiente
        const partir = tamaño < minimo;
        if (partir) tamaño = minimo;
        pre.classList.toggle("pre-partir", partir);
        pre.style.fontSize = tamaño + "px";

        // Con columnas, el <pre> mide lo justo para sus columnas y queda centrado
        if (columnas > 1) {
            const anchoLinea = caracteres * medirAnchoCaracter(pre) * tamaño / 100;
            pre.style.width = Math.min(disponible, columnas * anchoLinea + hueco * (columnas - 1) + 4) + "px";
        } else {
            pre.style.width = "";
        }
    });
}

// Recalcular cuando cambia el contenido de algún <pre> (transponer,
// ocultar acordes, cambiar de cifrado…), agrupando cambios seguidos
let ajustePendiente = false;
function programarAjuste() {
    if (ajustePendiente) return;
    ajustePendiente = true;
    requestAnimationFrame(() => {
        ajustePendiente = false;
        ajustarLetra();
    });
}

const observador = new MutationObserver(programarAjuste);
document.querySelectorAll("pre").forEach(pre =>
    observador.observe(pre, { childList: true, characterData: true, subtree: true })
);
window.addEventListener("resize", programarAjuste);
window.addEventListener("load", programarAjuste);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(programarAjuste);
programarAjuste();
