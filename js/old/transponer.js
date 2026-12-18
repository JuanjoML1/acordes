
/* =====================================================
   transponer.js
   Transposición robusta para cantoral HTML en <pre>
   ===================================================== */


/* =====================================================
   1. DICCIONARIOS MUSICALES
   ===================================================== */

/* Índice cromático */

const NOTES_LATIN = [
    "Do", "Do#", "Re", "Mib", "Mi", "Fa",
    "Fa#", "Sol", "Sol#", "La", "Sib", "Si"
];

const NOTES_EN = [
    "C", "C#", "D", "D#", "E", "F",
    "F#", "G", "G#", "A", "A#", "B"
];


/* Mapa nota → índice cromático */

const NOTE_INDEX = {
    // Notación latina
    "Do": 0, "Do#": 1, "Reb": 1,
    "Re": 2, "Re#": 3, "Mib": 3,
    "Mi": 4,
    "Fa": 5, "Fa#": 6, "Solb": 6,
    "Sol": 7, "Sol#": 8, "Lab": 8,
    "La": 9, "La#": 10, "Sib": 10,
    "Si": 11,

    // Notación inglesa
    "C": 0, "C#": 1, "Db": 1,
    "D": 2, "D#": 3, "Eb": 3,
    "E": 4,
    "F": 5, "F#": 6, "Gb": 6,
    "G": 7, "G#": 8, "Ab": 8,
    "A": 9, "A#": 10, "Bb": 10,
    "B": 11
};


/* Tipos de acorde */

const CHORD_TYPES = [
    "m7b5",
    "maj7",
    "maj9",
    "m9",
    "sus4",
    "sus2",
    "add9",
    "dim7",
    "º7",
    "m7",
    "m",
    "7",
    "º",
    "+"
];


/* =====================================================
   2. CONSTRUCCIÓN AUTOMÁTICA DE REGEX
   ===================================================== */

/* Escapar caracteres especiales de regex */

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


/* Construir alternativas ordenadas por longitud */

function buildAlternatives(items) {
    return [...items]
        .sort((a, b) => b.length - a.length)
        .map(escapeRegex)
        .join("|");
}


/* Expresión regular de notas */

const NOTES_REGEX = buildAlternatives(
    Object.keys(NOTE_INDEX)
);


/* Expresión regular de tipos de acorde */

const CHORD_TYPES_REGEX = buildAlternatives(
    CHORD_TYPES
);


/* Expresión regular completa */

const CHORD_REGEX = new RegExp(
    `(${NOTES_REGEX})(${CHORD_TYPES_REGEX})?`,
    "g"
);


/* =====================================================
   3. GUARDAR ORIGINALES Y DETECTAR CIFRADO
   ===================================================== */

const PRE_ORIGINALS = [];
const PRE_CIFRADOS = [];

document.querySelectorAll("pre").forEach(pre => {

    const original = pre.innerHTML;

    PRE_ORIGINALS.push(original);

    // Detectar cifrado inglés
    const texto = original.replace(/<[^>]*>/g, "");

    const esIngles =
        /\b(C|D|E|F|G|A|B)(#|b)?(m|maj7|7|sus4|sus2)?\b/.test(texto);

    PRE_CIFRADOS.push(
        esIngles ? "english" : "latin"
    );
});


let currentCifrado = null;
let currentSemitones = 0;


/* =====================================================
   4. DETECTAR LÍNEAS DE ACORDES
   ===================================================== */

function isChordLine(line) {

    const stripped = line
        // Eliminar acordes reconocidos
        .replace(CHORD_REGEX, "")

        // Eliminar paréntesis y corchetes
        .replace(/[()[\]]/g, "")

        // Eliminar indicaciones de repetición
        .replace(/\bx\d+\b/gi, "")
        .replace(/\bbis\b/gi, "")

        // Eliminar espacios
        .replace(/\s+/g, "");

    return stripped.length === 0;
}

/* =====================================================
   5. TRANSPONER ACORDES
   ===================================================== */

function transposeLine(line, semitones, notesArray) {

    return line.replace(
        CHORD_REGEX,
        (match, root, quality) => {

            const index = NOTE_INDEX[root];

            if (index === undefined) return match;

            const newIndex =
                (index + semitones + 12) % 12;

            return notesArray[newIndex] + (quality || "");
        }
    );
}


/* =====================================================
   6. TRANSPONER UN <pre> COMPLETO
   ===================================================== */

function transposePre(pre, semitones, notesArray) {

    let html = pre.innerHTML;

    /* 1. Guardar spans ag / gr */

    const spanMap = [];

    html = html.replace(
        /<span class="(ag|gr)">.*?<\/span>/g,
        match => {

            const key = `@@SPAN${spanMap.length}@@`;

            spanMap.push(match);

            return key;
        }
    );


    /* 2. Procesar por líneas */

    const lines = html.split("\n").map(line =>
        isChordLine(line)
            ? transposeLine(line, semitones, notesArray)
            : line
    );

    html = lines.join("\n");


    /* 3. Restaurar spans */

    spanMap.forEach((span, i) => {

        html = html.replace(`@@SPAN${i}@@`, span);

    });


    pre.innerHTML = html;
}


/* =====================================================
   7. TRANSPONER TODAS LAS CANCIONES
   ===================================================== */

function transposeAll(semitones) {

    currentSemitones += semitones;

    document.querySelectorAll("pre").forEach((pre, i) => {

        const cifrado = currentCifrado || PRE_CIFRADOS[i];

        const notesArray = cifrado === "latin"
            ? NOTES_LATIN
            : NOTES_EN;

        pre.innerHTML = PRE_ORIGINALS[i];

        transposePre(
            pre,
            currentSemitones,
            notesArray
        );

    });
}


/* =====================================================
   8. CAMBIAR CIFRADO LATINO / INGLÉS
   ===================================================== */

function toggleCifrado() {

    if (currentCifrado === null) {
        currentCifrado = PRE_CIFRADOS[0] || "latin";
    }

    currentCifrado = currentCifrado === "latin"
        ? "english"
        : "latin";


    document.querySelectorAll("pre").forEach((pre, i) => {

        const notesArray = currentCifrado === "latin"
            ? NOTES_LATIN
            : NOTES_EN;

        pre.innerHTML = PRE_ORIGINALS[i];

        transposePre(
            pre,
            currentSemitones,
            notesArray
        );

    });
}


/* =====================================================
   9. RESTABLECER TONO ORIGINAL
   ===================================================== */

function resetTono() {

    currentSemitones = 0;
    currentCifrado = null;

    document.querySelectorAll("pre").forEach((pre, i) => {

        pre.innerHTML = PRE_ORIGINALS[i];

    });
}


/* =====================================================
   10. API DE TRANSPOSICIÓN
   ===================================================== */

function subirTono() {
    transposeAll(1);
}

function bajarTono() {
    transposeAll(-1);
}


/* =====================================================
   11. AJUSTAR TAMAÑO DE LETRA (SHRINK-TO-FIT)
   ===================================================== */

const FONT_MIN_PX = 11;

function ajustarPre(pre) {

    // Volver al tamaño definido por CSS
    pre.style.fontSize = "";

    const disponible = pre.clientWidth;

    if (disponible <= 0) return;

    let size = parseFloat(
        getComputedStyle(pre).fontSize
    );

    if (isNaN(size)) return;

    let guard = 40;

    while (
        guard-- > 0 &&
        size > FONT_MIN_PX &&
        pre.scrollWidth > disponible
    ) {

        size -= 0.5;

        pre.style.fontSize = size + "px";

    }
}


function ajustarTodasLasCanciones() {

    document.querySelectorAll("pre").forEach(ajustarPre);

}


/* =====================================================
   12. CARGA INICIAL
   ===================================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        ajustarTodasLasCanciones
    );

} else {

    ajustarTodasLasCanciones();

}


/* =====================================================
   13. RESIZE GLOBAL CON DEBOUNCE
   ===================================================== */

let _ajusteT = null;

window.addEventListener("resize", () => {

    clearTimeout(_ajusteT);

    _ajusteT = setTimeout(
        ajustarTodasLasCanciones,
        150
    );

});
