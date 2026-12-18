/* =====================================================
   acordes.js
   Detección, reconocimiento y escritura de acordes
   Compartido por transponer.js, cambiar_tema.js y crear_hoja.js
   ===================================================== */

/* =====================================================
   1. NOMBRES DE NOTAS
   ===================================================== */
// Índice cromático de cada nota natural (latina e inglesa)
const BASE_INDEX = {
    "Do": 0, "Re": 2, "Mi": 4, "Fa": 5, "Sol": 7, "La": 9, "Si": 11,
    "C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11
};

// Nombres para escribir notas, con sostenidos o con bemoles
const NOTE_NAMES = {
    latin: {
        sharp: ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"],
        flat: ["Do", "Reb", "Re", "Mib", "Mi", "Fa", "Solb", "Sol", "Lab", "La", "Sib", "Si"]
    },
    english: {
        sharp: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
        flat: ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
    }
};

// Se mantienen por compatibilidad con código antiguo
const NOTES_LATIN = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"];
const NOTES_EN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/* =====================================================
   2. EXPRESIÓN REGULAR DE UN ACORDE
   =====================================================
   Raíz + alteración + tipo/extensiones + bajo opcional:
     La, Sol#m, Sib7, Mim7b5, Dosus4, Re/Fa#, Cadd9, Bbmaj7, Fa#º7, Lab6 ...
   El acorde debe ir separado: no puede estar pegado a una letra o a un
   número (así "Solo:", "Final:" o "Dame" no se confunden con acordes).
   No se usa "lookbehind" para que funcione también en iPhone antiguos:
   el carácter anterior se captura en el grupo 1 y se conserva. */

const RAIZ = "(Do|Re|Mi|Fa|Sol|La|Si|[A-G])";
const ALTERACION = "([#b♯♭]?)";
// "cejN" = forma con cejilla (p. ej. Dcej2/G#)
const TIPO = "((?:maj|min|dim|aug|sus|add|cej\\d{1,2}|m|M|º|°|ø|\\+|[b#♭♯](?=\\d)|\\d{1,2})*)";
const BAJO = "(?:\\/(Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b♯♭]?))?";
const LETRA = "A-Za-zÀ-ÖØ-öø-ÿ0-9#♯♭";

const CHORD_TOKEN_REGEX = new RegExp(
    `(^|[^${LETRA}/])${RAIZ}${ALTERACION}${TIPO}${BAJO}(?![${LETRA}])`,
    "g"
);
// Alias con el nombre antiguo
const CHORD_REGEX = CHORD_TOKEN_REGEX;

/* =====================================================
   3. UTILIDADES DE NOTAS
   ===================================================== */

function noteIndex(raiz, alteracion) {
    let i = BASE_INDEX[raiz];
    if (alteracion === "#" || alteracion === "♯") i++;
    if (alteracion === "b" || alteracion === "♭") i--;
    return (i + 12) % 12;
}

function cifradoDeRaiz(raiz) {
    return raiz.length > 1 ? "latin" : "english";
}

function nombreNota(indice, cifrado, bemoles) {
    return NOTE_NAMES[cifrado][bemoles ? "flat" : "sharp"][(indice + 12) % 12];
}

// Compatibilidad: mapa nota → índice
const NOTE_INDEX = {};
["latin", "english"].forEach(c => ["sharp", "flat"].forEach(t =>
    NOTE_NAMES[c][t].forEach((n, i) => { NOTE_INDEX[n] = i; })
));

/* =====================================================
   4. DETECCIÓN DE LÍNEAS DE ACORDES
   =====================================================
   Una línea es de acordes si, quitando acordes y "adornos", no queda nada.
   Adornos admitidos: una etiqueta inicial ("Intro:", "Solo 2:", "Final:"),
   repeticiones (x2, (x2), bis), anotaciones entre paréntesis pegadas al
   acorde como F(b5) o F#(2B), separadores ( - / // | , . : * ) y paréntesis. */

function textoPlano(linea) {
    return linea
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&");
}

function isChordLine(linea) {
    let texto = textoPlano(linea);
    if (texto.trim() === "") return false;

    // Etiqueta inicial tipo "Intro:" (máx. 20 caracteres antes de los dos puntos)
    texto = texto.replace(/^\s*[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 .]{0,19}:/, " ");

    let acordes = 0;
    texto = texto.replace(CHORD_TOKEN_REGEX, (m, previo) => {
        acordes++;
        return previo + " ";
    });
    if (acordes === 0) return false;

    const resto = texto
        .replace(/\(?\s*[x×]\s*\d+\s*\)?/gi, "")
        .replace(/\([b#♭♯+\-]?\d+[A-Za-z]*\)/g, "")
        .replace(/\bbis\b/gi, "")
        .replace(/[()[\]{}|\-–\/\\,.;:*%~…_>]/g, "")
        .replace(/\s+/g, "");
    return resto.length === 0;
}

/* =====================================================
   5. REESCRIBIR LOS ACORDES DE UNA LÍNEA
   =====================================================
   fn(raiz, alteracion) devuelve el nuevo nombre de la nota.
   Solo toca el texto (nunca las etiquetas HTML) y compensa los espacios
   cuando un acorde cambia de longitud, para que los siguientes sigan
   encima de la misma sílaba siempre que haya hueco. */

function ajustarEspacios(tramo, deuda) {
    if (deuda > 0) {
        // Quitar hasta "deuda" espacios del final del tramo, dejando al menos uno
        const m = tramo.match(/ +$/);
        if (!m) return [tramo, deuda];
        const quitables = Math.max(0, m[0].length - 1);
        const q = Math.min(quitables, deuda);
        return [tramo.slice(0, tramo.length - q), deuda - q];
    }
    if (deuda < 0 && / $/.test(tramo)) {
        return [tramo + " ".repeat(-deuda), 0];
    }
    return [tramo, deuda];
}

function reescribirTexto(texto, fn) {
    const re = new RegExp(CHORD_TOKEN_REGEX.source, "g");
    let salida = "";
    let ultimo = 0;
    let deuda = 0;
    let m;
    while ((m = re.exec(texto)) !== null) {
        const [completo, previo, raiz, alt, tipo, bajoRaiz, bajoAlt] = m;
        const inicio = m.index + previo.length;
        let tramo;
        [tramo, deuda] = ajustarEspacios(texto.slice(ultimo, inicio), deuda);
        salida += tramo;

        const original = completo.slice(previo.length);
        let nuevo = fn(raiz, alt) + tipo;
        if (bajoRaiz) nuevo += "/" + fn(bajoRaiz, bajoAlt || "");
        salida += nuevo;
        deuda += nuevo.length - original.length;
        ultimo = m.index + completo.length;
    }
    const [final] = ajustarEspacios(texto.slice(ultimo), deuda);
    return salida + final;
}

function reescribirAcordes(linea, fn) {
    return linea
        .split(/(<[^>]*>)/)
        .map(trozo => trozo.startsWith("<") ? trozo : reescribirTexto(trozo, fn))
        .join("");
}

/* Recorre los acordes de una línea sin modificarla: fn(raiz, alteracion, tipo) */
function recorrerAcordes(linea, fn) {
    const re = new RegExp(CHORD_TOKEN_REGEX.source, "g");
    const texto = textoPlano(linea);
    let m;
    while ((m = re.exec(texto)) !== null) {
        fn(m[2], m[3], m[4]);
    }
}
