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
let currentSemitones = 0;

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
        for (const html of PRE_ORIGINALS) {
            for (const linea of html.split("\n")) {
                if (isChordLine(linea)) recorrerAcordes(linea, guardar);
                if (encontrada) return encontrada;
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

    if (currentSemitones === 0) {
        // Sin transportar: se respeta la escritura original (# o b)
        if (origen === currentCifrado) return raiz + alteracion;
        const bemol = alteracion === "b" || alteracion === "♭";
        return nombreNota(indice, currentCifrado, bemol);
    }
    return nombreNota(indice + currentSemitones, currentCifrado, usarBemoles(currentSemitones));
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
        resetTono: "Volver al tono original"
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
