/* =====================================================
   diagramas.js
   Ventanita con el diagrama de un acorde de la canción:
     - Ordenador: al pasar el ratón por un acorde aparece; clic = se
       queda fija (se cierra con ✕, Esc o pinchando fuera).
     - Móvil: un toque en el acorde la abre; un toque fuera la cierra.
   Muestra hasta 3 posiciones (‹ ›) y un enlace (📖)
   al diccionario de acordes del portal de teoría.
   Sigue al transporte (dibuja el acorde que se ve) y al botón G/U: en
   ukelele, las posiciones del ukelele transpositor (los acordes se leen
   como en la guitarra, que es como los escribe el cancionero en U).

   Necesita acordes.js (isChordLine, CHORD_TOKEN_REGEX) y, para dibujar,
   js/teoria-acordes.js, que se carga solo la primera vez que hace falta
   (lo genera sincronizar_teoria.py a partir de teoria_musical).
   Va el último en la página.
   ===================================================== */

(function () {
    "use strict";

    const DICCIONARIO = "https://juanjoml1.github.io/teoria_musical/acordes.html";
    const MAX_POSICIONES = 3;
    const ESPERA_MOSTRAR = 250;   // ms con el ratón encima antes de abrir
    const ESPERA_OCULTAR = 250;   // ms para poder pasar del acorde a la ventanita

    // Carpeta js/ de este script (para cargar teoria-acordes.js y el CSS)
    const BASE_JS = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");

    // CSS propio
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = BASE_JS + "../css/diagramas.css";
    document.head.appendChild(css);

    /* -----------------------------------------------------
       1. MARCAR LOS ACORDES DE LA CANCIÓN
       Cada acorde de las líneas de acordes va en un <span class="acorde-dic">.
       transponer.js y cambiar_tema.js reescriben los <pre>: al hacerlo se
       pierden los <span>, así que se vuelven a poner cada vez.
       ----------------------------------------------------- */
    const ANOTACION = /^\([^()\s]{1,10}\)/;   // F(b5), F#(2B)...

    function marcarTexto(texto) {
        const re = new RegExp(CHORD_TOKEN_REGEX.source, "g");
        let salida = "", ultimo = 0, m;
        while ((m = re.exec(texto)) !== null) {
            const inicio = m.index + m[1].length;
            const fin = m.index + m[0].length;
            const anot = (ANOTACION.exec(texto.slice(fin)) || [""])[0];
            // La anotación entre paréntesis va dentro (se pinta junta), y aparte en data-anot
            salida += texto.slice(ultimo, inicio) +
                `<span class="acorde-dic"${anot ? ` data-anot="${anot}"` : ""}>${texto.slice(inicio, fin + anot.length)}</span>`;
            ultimo = fin + anot.length;
            re.lastIndex = ultimo;
        }
        return salida + texto.slice(ultimo);
    }

    function marcarLinea(linea) {
        if (linea.includes("acorde-dic") || !isChordLine(linea)) return linea;
        return linea.split(/(<[^>]*>)/)
            .map(t => t.startsWith("<") ? t : marcarTexto(t))
            .join("");
    }

    function marcarTodo() {
        document.querySelectorAll("pre").forEach(pre => {
            const antes = pre.innerHTML;
            const despues = antes.split("\n").map(marcarLinea).join("\n");
            if (despues !== antes) pre.innerHTML = despues;
        });
        observador.takeRecords();   // los cambios propios no cuentan
        cerrar();
    }

    let pendiente = false;
    const observador = new MutationObserver(() => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => { pendiente = false; marcarTodo(); });
    });

    /* -----------------------------------------------------
       2. CARGAR EL MOTOR DE ACORDES (la primera vez)
       ----------------------------------------------------- */
    let cargando = null;
    function motor() {
        if (window.TeoriaAcordes) return Promise.resolve(window.TeoriaAcordes);
        if (!cargando) cargando = new Promise((ok, mal) => {
            const s = document.createElement("script");
            s.src = BASE_JS + "teoria-acordes.js";
            s.onload = () => ok(window.TeoriaAcordes);
            s.onerror = () => { cargando = null; mal(new Error("No se pudo cargar teoria-acordes.js")); };
            document.head.appendChild(s);
        });
        return cargando;
    }

    /* -----------------------------------------------------
       3. DE TEXTO A POSICIONES
       ----------------------------------------------------- */
    // Instrumento elegido con el botón G/U (variable de transponer.js)
    function instrumentoTeoria() {
        const actual = typeof instrumento !== "undefined" ? instrumento : "guitarra";
        return actual === "ukelele" ? "ukelelet" : "guitarra";
    }

    function doble(T, acorde, sufijo = "") {
        const lat = T.escribirCifrado(acorde, "latino") + sufijo;
        const en = T.escribirCifrado(acorde, "ingles") + sufijo;
        return { lat, en };
    }

    function transportar(acorde, k) {
        const m = n => (n === null || n === undefined) ? n : (n + k) % 12;
        return { ...acorde, raiz: m(acorde.raiz), bajo: m(acorde.bajo), bemol: null, bajoBemol: null };
    }

    // La forma abierta subida con cejilla: "Dcej2" = forma de Re, cejilla en el 2
    function formaConCejilla(T, forma, k, inst) {
        const abierta = T.posiciones(forma, inst).find(p => p.trastes.some(t => t === 0));
        if (!abierta) return null;
        const trastes = abierta.trastes.map(t => (t === null || t < 0) ? -1 : t + k);
        const { dedos, cejilla, imposible } = T.asignarDedos(trastes);
        if (imposible) return null;
        return { trastes, dedos, cejilla, titulo: null };
    }

    /* Digitaciones escritas en la propia canción, como «F(b5): 13320x»
       (de la 6ª a la 1ª cuerda). Solo valen para la guitarra y el tono original. */
    function digitacionesDeLaCancion() {
        const propias = {};
        document.querySelectorAll("pre").forEach(pre => {
            pre.textContent.split("\n").forEach(l => {
                const m = /^\s*(\S+?)\s*:\s*([0-9xX]{6})\s*$/.exec(l);
                if (m) propias[m[1]] = m[2].split("").map(c => /x/i.test(c) ? -1 : Number(c));
            });
        });
        return propias;
    }

    function semitonosTranspuestos() {
        return typeof semitonosTotales === "function" ? semitonosTotales() : 0;
    }

    /* Devuelve { nombre, suena, acorde (el que suena), lista, error } */
    function analizar(T, texto, anot, inst) {
        const escrita = inst === "guitarra" && semitonosTranspuestos() === 0
            ? digitacionesDeLaCancion()[texto + anot] : null;
        const resultado = analizarNombre(T, texto, anot, inst);
        if (escrita && !resultado.error) {
            const { dedos, cejilla } = T.asignarDedos(escrita);
            resultado.lista = [{ trastes: escrita, dedos, cejilla, titulo: "como en la canción" }, ...resultado.lista]
                .slice(0, MAX_POSICIONES);
        }
        return resultado;
    }

    function analizarNombre(T, texto, anot, inst) {
        const cej = /^(.*?)cej(\d{1,2})(?:\/(.+))?$/.exec(texto);
        if (cej) {
            // "Dcej2/G#": forma de Re con cejilla en el 2 (suena Mi) y Sol# en el bajo (Mi/Sol#)
            const forma = T.leerCifrado(cej[1]);
            const bajo = cej[3] ? T.leerCifrado(cej[3]) : null;
            if (!forma || (cej[3] && !bajo)) return { error: texto };
            const k = Number(cej[2]);
            const conBajo = b => b ? { bajo: b.raiz, bajoBemol: b.bemol } : { bajo: null };
            const acorde = { ...transportar({ ...forma, bajo: null }, k), ...conBajo(bajo) };
            // La forma abierta que se sube: con el bajo que, subido k trastes, da el escrito
            const formaAbierta = { ...forma, bajo: bajo ? (bajo.raiz - k + 12) % 12 : null };
            const propia = formaConCejilla(T, formaAbierta, k, inst);
            const otras = T.posiciones(acorde, inst);
            const lista = (propia ? [propia, ...otras] : otras).slice(0, MAX_POSICIONES);
            const nombreBajo = notacion => bajo ? "/" + T.nombreNota(bajo.raiz, notacion, bajo.bemol) : "";
            const base = doble(T, { ...forma, bajo: null }, "cej" + k);
            return {
                nombre: { lat: base.lat + nombreBajo("latino"), en: base.en + nombreBajo("ingles") },
                suena: doble(T, acorde), acorde, lista,
                nota: `Forma de ${T.escribirCifrado({ ...forma, bajo: null }, "latino")} con cejilla en el ${k}`
            };
        }
        const acorde = (anot && T.leerCifrado(texto + anot)) || T.leerCifrado(texto);
        if (!acorde) return { error: texto };
        return { nombre: doble(T, acorde), acorde, lista: T.posiciones(acorde, inst).slice(0, MAX_POSICIONES) };
    }

    /* -----------------------------------------------------
       4. LA VENTANITA
       ----------------------------------------------------- */
    const pop = document.createElement("div");
    pop.id = "popup-acorde";
    pop.setAttribute("role", "dialog");
    pop.hidden = true;
    document.body.appendChild(pop);

    let actual = null;        // { span, datos, indice, inst }
    let fija = false;
    let tMostrar = null, tOcultar = null;

    const escapar = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const textoDoble = d => `<b>${escapar(d.lat)}</b>` + (d.lat === d.en ? "" : ` <span class="en">${escapar(d.en)}</span>`);

    function enlaceDiccionario(T, acorde, inst) {
        const nombre = T.escribirCifrado({ ...acorde, bemol: acorde.bemol }, "ingles");
        return DICCIONARIO + "#" + encodeURIComponent(nombre) +
            (inst === "ukelelet" ? "&instrumento=ukelele&transpositor=si" : "&instrumento=guitarra");
    }

    function pintarVentana(T) {
        const { datos, indice, inst } = actual;
        let html = `<button type="button" class="cerrar" aria-label="Cerrar" title="Cerrar">✕</button>`;
        if (datos.error) {
            html += `<p class="titulo"><b>${escapar(datos.error)}</b></p><p class="nota">No lo encuentro en el diccionario.</p>`;
            pop.innerHTML = html;
            return;
        }
        html += `<p class="titulo">${textoDoble(datos.nombre)}</p>`;
        if (datos.suena) html += `<p class="nota">${escapar(datos.nota)} · suena ${textoDoble(datos.suena)}</p>`;
        if (inst === "ukelelet") html += `<p class="nota">Ukelele (transpositor)</p>`;
        html += `<div class="hueco-diagrama"></div>`;
        const p = datos.lista[indice];
        const pie = p && p.titulo ? (typeof p.titulo === "string" ? escapar(p.titulo) : textoDoble(p.titulo)) : "";
        if (pie) html += `<p class="pie">${pie}</p>`;
        html += `<div class="controles">`;
        if (datos.lista.length > 1) {
            html += `<button type="button" class="ant" aria-label="Posición anterior" ${indice === 0 ? "disabled" : ""}>‹</button>` +
                `<span class="cuenta">${indice + 1}/${datos.lista.length}</span>` +
                `<button type="button" class="sig" aria-label="Posición siguiente" ${indice === datos.lista.length - 1 ? "disabled" : ""}>›</button>`;
        }
        html += `<a class="ir" href="${escapar(enlaceDiccionario(T, datos.acorde, inst))}" target="_blank" rel="noopener" title="Ver en el diccionario de acordes" aria-label="Ver en el diccionario de acordes">📖</a></div>`;
        pop.innerHTML = html;
        if (p) {
            pop.querySelector(".hueco-diagrama").appendChild(
                T.dibujarDiagrama(p, { instrumento: inst, raiz: datos.acorde.raiz, tipo: datos.acorde.tipo, modo: "dedos" }));
        } else {
            pop.querySelector(".hueco-diagrama").innerHTML = `<p class="nota">No hay posiciones para este acorde en este instrumento.</p>`;
        }
    }

    function colocar() {
        if (!actual) return;
        const r = actual.span.getBoundingClientRect();
        const w = pop.offsetWidth, h = pop.offsetHeight, m = 8;
        let x = r.left + r.width / 2 - w / 2;
        x = Math.max(m, Math.min(x, document.documentElement.clientWidth - w - m));
        // Debajo del acorde si cabe; si no, encima
        let y = r.bottom + 6;
        if (y + h > window.innerHeight - m && r.top - 6 - h > m) y = r.top - 6 - h;
        pop.style.left = (x + window.scrollX) + "px";
        pop.style.top = (y + window.scrollY) + "px";
    }

    async function abrir(span, fijar) {
        clearTimeout(tOcultar);
        let T;
        try { T = await motor(); } catch (e) { return; }
        if (actual && actual.span === span) {
            if (fijar) fijarVentana(true);
            return;
        }
        if (actual) actual.span.classList.remove("activo");
        const inst = instrumentoTeoria();
        const anot = span.dataset.anot || "";
        const texto = span.textContent.trim();
        const base = anot && texto.endsWith(anot) ? texto.slice(0, -anot.length) : texto;
        actual = { span, inst, indice: 0, datos: analizar(T, base, anot, inst) };
        span.classList.add("activo");
        pintarVentana(T);
        pop.hidden = false;
        fijarVentana(fijar);
        colocar();
    }

    function fijarVentana(si) {
        fija = si;
        pop.classList.toggle("fija", si);
    }

    function cerrar() {
        clearTimeout(tMostrar);
        clearTimeout(tOcultar);
        if (actual) actual.span.classList.remove("activo");
        actual = null;
        fijarVentana(false);
        pop.hidden = true;
    }

    /* -----------------------------------------------------
       5. EVENTOS
       ----------------------------------------------------- */
    // Ratón: pasar por encima
    document.addEventListener("pointerover", e => {
        if (e.pointerType !== "mouse") return;
        const span = e.target.closest && e.target.closest(".acorde-dic");
        if (span) {
            clearTimeout(tOcultar);
            if (fija) return;
            clearTimeout(tMostrar);
            tMostrar = setTimeout(() => abrir(span, false), actual ? 60 : ESPERA_MOSTRAR);
        } else if (e.target.closest && e.target.closest("#popup-acorde")) {
            clearTimeout(tOcultar);
        }
    });
    document.addEventListener("pointerout", e => {
        if (e.pointerType !== "mouse" || fija) return;
        const desde = e.target.closest && e.target.closest(".acorde-dic, #popup-acorde");
        const hacia = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".acorde-dic, #popup-acorde");
        if (!desde || desde === hacia) return;
        clearTimeout(tMostrar);
        if (!hacia) tOcultar = setTimeout(cerrar, ESPERA_OCULTAR);
    });

    // Clic / toque
    document.addEventListener("click", async e => {
        const span = e.target.closest(".acorde-dic");
        if (span) {
            e.preventDefault();
            if (actual && actual.span === span && fija) { cerrar(); return; }
            abrir(span, true);
            return;
        }
        if (!actual) return;
        if (!e.target.closest("#popup-acorde")) { cerrar(); return; }
        // Botones de la ventanita
        const T = window.TeoriaAcordes;
        if (e.target.closest(".cerrar")) cerrar();
        else if (e.target.closest(".ant") && actual.indice > 0) { actual.indice--; pintarVentana(T); colocar(); }
        else if (e.target.closest(".sig") && actual.indice < actual.datos.lista.length - 1) { actual.indice++; pintarVentana(T); colocar(); }
        else if (!e.target.closest("a")) fijarVentana(true);   // tocar la ventanita la deja fija
    });

    document.addEventListener("keydown", e => { if (e.key === "Escape") cerrar(); });
    window.addEventListener("resize", colocar);

    /* -----------------------------------------------------
       6. ARRANQUE
       ----------------------------------------------------- */
    function arrancar() {
        if (typeof isChordLine !== "function" || typeof CHORD_TOKEN_REGEX === "undefined") return;
        document.querySelectorAll("pre").forEach(pre => observador.observe(pre, { childList: true, subtree: true, characterData: true }));
        marcarTodo();
    }
    // Después de transponer.js y cambiar_tema.js, que también arrancan con DOMContentLoaded
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(arrancar, 0));
    } else {
        setTimeout(arrancar, 0);
    }
})();
