/* =====================================================
   teoria-acordes.js  —  NO EDITAR A MANO
   Generado por sincronizar_teoria.py a partir de teoria_musical:
     datos/acordes-guitarra.js
     js/motor-acordes.js
     js/diagrama.js
     js/sonido.js
   Todo va dentro de una función: fuera solo se ve window.TeoriaAcordes.
   ===================================================== */
window.TeoriaAcordes = (function () {
"use strict";

/* ----- datos/acordes-guitarra.js ----- */
/* =====================================================
   datos/acordes-guitarra.js
   Acordes de guitarra del portal. Sale de los diagramas de
   «Guitarra Rítmica I» y «Guitarra Rítmica II»; a partir de
   ahora se edita a mano aquí.

   CÓMO SE ESCRIBE UN ACORDE (una línea por posición)
   - trastes: de la 6ª cuerda (Mi grave) a la 1ª (Mi agudo),
              separados por espacios. x = no suena, 0 = al aire.
              Ej.: "x 3 2 0 1 0" es el Do de siempre.
   - dedos:   igual, con 1-4 (índice a meñique) y - si no hay dedo.
   - cejilla: "traste: cuerda-cuerda". Ej.: "1: 6-1" = cejilla
              entera en el traste 1.

   fijos  → acordes con nombre propio.
     acorde: el cifrado ("C", "Am7", "D/F#"...), en inglés o latino.
     nota:   texto que sale debajo del diagrama (opcional).

   formas → posiciones móviles: valen para cualquier tónica.
     tipo:      "m7", "maj7", "7(b9)"... ("" = mayor, "m" = menor)
     tonica:    cuerda (6 a 1) donde está la tónica en esa forma.
     esLa:      si en esa cuerda no está la tónica sino otra nota
                del acorde ("9" en las formas sin tónica).
     forma:     letra CAGED (opcional).
     inversion: true si va en el apartado de inversiones.

   Si escribes algo que no cuadra con la teoría, el diccionario
   lo marcará con «⚠ revisar».
   ===================================================== */

const ACORDES_GUITARRA = {

fijos: [

// ===== Acordes abiertos I: lo más básico · Acordes mayores: C, D, E, G y A (Do, Re, Mi, Sol y La) =====
{ acorde: "C", trastes: "x 3 2 0 1 0", dedos: "- 3 2 - 1 -" },
{ acorde: "D", trastes: "x x 0 2 3 2", dedos: "- - - 1 3 2" },
{ acorde: "E", trastes: "0 2 2 1 0 0", dedos: "- 2 3 1 - -" },
{ acorde: "G", nota: "un dedo", trastes: "3 2 0 0 0 3", dedos: "2 1 - - - 3" },
{ acorde: "G", nota: "dos dedos", trastes: "3 2 0 0 3 3", dedos: "2 1 - - 3 4" },
{ acorde: "A", trastes: "x 0 2 2 2 0", dedos: "- - 1 2 3 -" },

// ===== Acordes abiertos I: lo más básico · Acordes menores: Dm, Em y Am (Rem, Mim y Lam) =====
{ acorde: "Dm", trastes: "x x 0 2 3 1", dedos: "- - - 2 3 1" },
{ acorde: "Em", trastes: "0 2 2 0 0 0", dedos: "- 2 3 - - -" },
{ acorde: "Am", trastes: "x 0 2 2 1 0", dedos: "- - 2 3 1 -" },

// ===== Acordes con cejilla I: lo más básico =====
{ acorde: "F", trastes: "1 3 3 2 1 1", dedos: "1 3 4 2 1 1", cejilla: "1: 6-1" },
{ acorde: "B", trastes: "x 2 4 4 4 2", dedos: "- 1 2 3 4 1" },
{ acorde: "Fm", trastes: "1 3 3 1 1 1", dedos: "1 3 4 1 1 1", cejilla: "1: 6-1" },
{ acorde: "Bm", trastes: "x 2 4 4 3 2", dedos: "- 1 3 4 2 1" },

// ===== Acordes de dominante =====
{ acorde: "C7", trastes: "x 3 2 3 1 0", dedos: "- 3 2 4 1 -" },
{ acorde: "D7", trastes: "x x 0 2 1 2", dedos: "- - - 2 1 3" },
{ acorde: "E7", nota: "versión 1", trastes: "0 2 0 1 0 0", dedos: "- 2 - 1 - -" },
{ acorde: "E7", nota: "versión 2", trastes: "0 2 2 1 3 0", dedos: "- 2 3 1 4 -" },
{ acorde: "E7", nota: "versión 3", trastes: "0 2 0 1 3 0", dedos: "- 2 - 1 4 -" },
{ acorde: "F7", nota: "*", trastes: "1 3 1 2 1 1", dedos: "1 3 1 2 1 1", cejilla: "1: 6-1" },
{ acorde: "G7", trastes: "3 2 0 0 0 1", dedos: "3 2 - - - 1" },
{ acorde: "A7", nota: "versión 1", trastes: "x 0 2 0 2 0", dedos: "- - 1 - 3 -" },
{ acorde: "A7", nota: "versión 2", trastes: "x 0 2 2 2 3", dedos: "- - 1 2 3 4" },
{ acorde: "A7", nota: "versión 3", trastes: "x 0 2 0 2 3", dedos: "- - 1 - 3 4" },
{ acorde: "B7", nota: "versión 1", trastes: "x 2 4 2 4 2", dedos: "- 1 3 1 4 1" },
{ acorde: "B7", nota: "versión 2", trastes: "x 2 1 2 0 2", dedos: "- 2 1 3 - 4" },

// ===== Acordes menores de séptima =====
{ acorde: "Dm7", trastes: "x x 0 2 1 1", dedos: "- - - 3 1 2" },
{ acorde: "Em7", nota: "versión 1", trastes: "0 2 0 0 0 0", dedos: "- 2 - - - -" },
{ acorde: "Em7", nota: "versión 2", trastes: "0 2 2 0 3 0", dedos: "- 1 2 - 3 -" },
{ acorde: "Em7", nota: "versión 3", trastes: "0 2 0 0 3 0", dedos: "- 1 - - 3 -" },
{ acorde: "Am7", nota: "versión 1", trastes: "x 0 2 0 1 0", dedos: "- - 2 - 1 -" },
{ acorde: "Am7", nota: "versión 2", trastes: "x 0 2 2 1 3", dedos: "- - 2 3 1 4" },
{ acorde: "Am7", nota: "versión 3", trastes: "x 0 2 0 1 3", dedos: "- - 2 - 1 4" },

// ===== Acordes con cejilla II: La y Mi =====
{ acorde: "C", nota: "Acej3", trastes: "x 3 5 5 5 3", dedos: "- 1 2 3 4 1" },
{ acorde: "C", nota: "Ecej8", trastes: "8 10 10 9 8 8", dedos: "1 3 4 2 1 1", cejilla: "8: 6-1" },

// ===== Acordes suspendidos, add9 y add11 · Acordes suspendidos de segunda (sus2) y con novena (add9) =====
{ acorde: "Csus2", nota: "versión 1", trastes: "x 3 0 0 1 3", dedos: "- 3 - - 1 4" },
{ acorde: "Csus2", nota: "versión 2", trastes: "x 3 0 0 3 3", dedos: "- 1 - - 3 4" },
{ acorde: "Cadd9", nota: "versión 1", trastes: "x 3 2 0 3 0", dedos: "- 1 2 - 3 -" },
{ acorde: "Cadd9", nota: "versión 2", trastes: "x 3 2 0 3 3", dedos: "- 1 2 - 3 4" },
{ acorde: "Dsus2", trastes: "x x 0 2 3 0", dedos: "- - - 1 3 -" },
{ acorde: "Dadd9", trastes: "x x 0 2 5 2", dedos: "- - - 1 4 2" },
{ acorde: "Esus2", trastes: "0 2 4 4 0 0", dedos: "- 1 3 4 - -" },
{ acorde: "Eadd9", trastes: "0 2 4 1 0 0", dedos: "- 2 4 1 - -" },
{ acorde: "Emadd9", trastes: "0 2 4 0 0 0", dedos: "- 1 3 - - -" },
{ acorde: "Fadd9", trastes: "x x 3 2 1 3", dedos: "- - 3 2 1 4" },
{ acorde: "Gsus2", nota: "versión 1", trastes: "3 0 0 0 3 3", dedos: "1 - - - 3 4" },
{ acorde: "Gsus2", nota: "versión 2", trastes: "3 0 0 2 3 3", dedos: "1 - - 2 3 4" },
{ acorde: "Gadd9", nota: "versión 1", trastes: "3 0 0 0 0 3", dedos: "1 - - - - 4" },
{ acorde: "Gadd9", nota: "versión 2", trastes: "3 0 0 2 0 3", dedos: "1 - - 2 - 4" },
{ acorde: "Asus2", trastes: "x 0 2 2 0 0", dedos: "- - 1 2 - -" },
{ acorde: "Aadd9", trastes: "x 0 2 4 2 0", dedos: "- - 1 4 2 -" },
{ acorde: "Amadd9", trastes: "x 0 2 4 1 0", dedos: "- - 1 4 2 -" },

// ===== Acordes suspendidos, add9 y add11 · Acordes suspendidos de cuarta (sus4) y con oncena (add11) =====
{ acorde: "Cadd11", trastes: "x 3 3 0 1 0", dedos: "- 3 4 - 1 -" },
{ acorde: "Csus4", trastes: "x 3 3 0 1 3", dedos: "- 2 3 - 1 4" },
{ acorde: "Dsus4", trastes: "x x 0 2 3 3", dedos: "- - - 1 3 4" },
{ acorde: "Esus4", trastes: "0 2 2 2 0 0", dedos: "- 2 3 4 - -" },
{ acorde: "Gsus4", nota: "versión 1", trastes: "3 x 0 0 1 3", dedos: "2 3 - - 1 4" },
{ acorde: "Gsus4", nota: "versión 2", trastes: "3 3 0 0 3 3", dedos: "1 2 - - 3 4" },
{ acorde: "Gsus4", nota: "versión 3", trastes: "3 3 0 0 1 3", dedos: "2 3 - - 1 4" },
{ acorde: "Asus4", trastes: "x 0 2 2 3 0", dedos: "- - 1 2 3 -" },

// ===== Acordes de dominante suspendidos · Acordes de dominante de cuarta suspendida (7sus4) =====
{ acorde: "C7sus4", trastes: "x 3 3 3 1 x", dedos: "- 2 3 4 1 -" },
{ acorde: "D7sus4", trastes: "x x 0 2 1 3", dedos: "- - - 2 1 3" },
{ acorde: "E7sus4", nota: "versión 1", trastes: "0 2 2 2 3 0", dedos: "- 1 2 3 4 -" },
{ acorde: "E7sus4", nota: "versión 2", trastes: "0 2 0 2 0 0", dedos: "- 2 - 3 - -" },
{ acorde: "E7sus4", nota: "versión 3", trastes: "0 2 0 2 3 0", dedos: "- 1 - 2 3 -" },
{ acorde: "G7sus4", nota: "versión 1", trastes: "3 3 3 0 x 3", dedos: "1 2 3 - - 4" },
{ acorde: "G7sus4", nota: "versión 2", trastes: "3 3 0 0 1 1", dedos: "3 4 - - 1 1" },
{ acorde: "A7sus4", nota: "versión 1", trastes: "x 0 2 0 3 0", dedos: "- - 1 - 3 -" },
{ acorde: "A7sus4", nota: "versión 2", trastes: "x 0 2 2 3 3", dedos: "- - 1 2 3 4" },
{ acorde: "A7sus4", nota: "versión 3", trastes: "x 0 2 0 3 3", dedos: "- - 1 - 3 4" },
{ acorde: "B7sus4", trastes: "x 2 2 2 0 2", dedos: "- 2 1 3 - 4" },

// ===== Acordes de dominante suspendidos · Acordes de dominante de segunda suspendida (7sus2) =====
{ acorde: "C7sus2", trastes: "x 3 0 3 3 3", dedos: "- 1 - 2 3 4" },
{ acorde: "D7sus2", trastes: "x x 0 2 1 0", dedos: "- - - 2 1 -" },
{ acorde: "E7sus2", nota: "versión 1", trastes: "0 2 4 x 3 0", dedos: "- 1 3 - 4 -" },
{ acorde: "G7sus2", nota: "versión 1", trastes: "3 0 3 0 3 3", dedos: "1 - 2 - 3 4" },
{ acorde: "G7sus2", nota: "versión 2", trastes: "3 0 0 0 3 1", dedos: "3 - - - 4 1" },
{ acorde: "A7sus2", nota: "versión 1", trastes: "0 0 2 0 0 0", dedos: "- - 2 - - -" },
{ acorde: "A7sus2", nota: "versión 2", trastes: "0 0 2 2 0 3", dedos: "- - 1 2 - 4" },

// ===== Acordes abiertos II: alternativas =====
{ acorde: "C", trastes: "x 3 2 0 1 3", dedos: "- 3 2 - 1 4" },
{ acorde: "C#7", trastes: "x 4 3 4 0 4", dedos: "- 2 1 3 - 4" },
{ acorde: "C#m7", nota: "versión 1", trastes: "0 4 2 4 0 4", dedos: "- 2 1 3 - 4" },
{ acorde: "C#m7", nota: "versión 2", trastes: "x 4 2 4 2 4", dedos: "- 2 1 3 1 4" },
{ acorde: "Dsus4", trastes: "x 5 5 0 3 5", dedos: "- 2 3 - 1 4" },
{ acorde: "Em", trastes: "0 2 2 0 0 3", dedos: "- 1 2 - - 4" },
{ acorde: "Em7", trastes: "0 2 2 0 3 3", dedos: "- 1 2 - 3 4" },
{ acorde: "G7", trastes: "3 2 3 0 0 3", dedos: "2 1 3 - - 4" },
{ acorde: "G7", trastes: "3 2 3 0 0 1", dedos: "3 2 4 - - 1" },
{ acorde: "Gm", trastes: "3 1 0 0 3 3", dedos: "1 2 - - 3 4" },

// ===== Acordes con bajo · Inversiones =====
{ acorde: "C/E", trastes: "0 3 2 0 1 0", dedos: "- 3 2 - 1 -" },
{ acorde: "C/G", trastes: "3 3 2 0 1 0", dedos: "3 4 2 - 1 -" },
{ acorde: "Dsus4/A", trastes: "5 5 5 0 3 x", dedos: "2 3 4 - 1 -" },
{ acorde: "D/F#", trastes: "2 0 0 2 3 x", dedos: "1 - - 2 3 -" },
{ acorde: "D/F#", trastes: "x x 4 2 3 2", dedos: "- - 4 1 3 2" },
{ acorde: "Dsus4/F#", trastes: "2 0 0 0 3 3", dedos: "1 - - - 3 4" },
{ acorde: "E/G#", trastes: "4 2 2 1 0 0", dedos: "4 2 3 1 - -" },
{ acorde: "G/B", trastes: "x 2 0 0 3 3", dedos: "- 1 - - 3 4" },
{ acorde: "A/C#", trastes: "x 4 2 2 2 0", dedos: "- 3 1 1 1 -" },
{ acorde: "Dm/F", trastes: "1 0 0 2 3 x", dedos: "1 - - 2 3 -" },
{ acorde: "Em/G", trastes: "3 2 2 0 0 0", dedos: "4 2 3 - - -" },
{ acorde: "Gm/Bb", trastes: "x 1 0 0 3 3", dedos: "- 1 - - 3 4" },
{ acorde: "Am/C", trastes: "x 3 2 2 1 0", dedos: "- 4 2 3 1 -" },
{ acorde: "C/B", nota: "= Cmaj7/B", trastes: "x 2 2 0 1 0", dedos: "- 2 3 - 1 -" },
{ acorde: "C/Bb", nota: "= C7/Bb", trastes: "x 1 2 0 1 0", dedos: "- 2 3 - 1 -" },
{ acorde: "D/C#", nota: "= Dmaj7/C#", trastes: "x 4 0 2 3 2", dedos: "- 4 - 1 3 2" },
{ acorde: "D/C", nota: "= D7/C", trastes: "x 3 0 2 3 2", dedos: "- 3 - 1 4 2" },
{ acorde: "G/F#", nota: "= Gmaj7/F#", trastes: "2 2 0 0 3 3", dedos: "1 2 - - 3 4" },
{ acorde: "G/F", nota: "= G7/F", trastes: "1 2 0 0 3 3", dedos: "1 2 - - 3 4" },
{ acorde: "A/G#", nota: "= Amaj7/G#", trastes: "4 0 2 2 2 0", dedos: "3 - 1 1 1 -" },
{ acorde: "A/G", nota: "= A7/G", trastes: "3 0 2 2 2 0", dedos: "3 - 1 1 1 -" },
{ acorde: "Dm/C", nota: "Dm7/C", trastes: "x 3 0 2 3 1", dedos: "- 3 - 2 4 1" },
{ acorde: "Am/G", nota: "Am7/G", trastes: "3 0 2 2 1 0", dedos: "4 - 2 3 1 -" },

// ===== Acordes con bajo · Acordes con bajo alterado =====
{ acorde: "D/B", nota: "= Bm7", trastes: "x 2 0 2 3 2", dedos: "- 1 - 2 4 3" },
{ acorde: "Dm/B", nota: "Bø", trastes: "x 2 0 2 3 1", dedos: "- 2 - 3 4 1" },

// ===== Acordes con cejilla III: Re =====
{ acorde: "Eb", nota: "Dcej1", trastes: "x 1 1 3 4 3", dedos: "- 1 1 2 4 3", cejilla: "1: 5-4" },
{ acorde: "F/A", nota: "D/F#cej3", trastes: "5 3 3 5 6 x", dedos: "2 1 1 3 4 -", cejilla: "3: 5-4" },
{ acorde: "Fm/Ab", nota: "D/Fcej3", trastes: "4 3 3 5 6 x", dedos: "2 1 1 3 4 -", cejilla: "3: 5-4" },
{ acorde: "G7", nota: "D7cej5", trastes: "x 5 5 7 6 7", dedos: "- 1 1 3 2 4", cejilla: "5: 5-4" },

// ===== Acordes con cejilla IV: Sol y Do =====
{ acorde: "A", trastes: "x x 2 2 2 5", dedos: "- - 1 1 1 3" },
{ acorde: "A", trastes: "5 4 2 2 2 x", dedos: "4 3 1 1 1 -" },
{ acorde: "A6", nota: "F#/A", trastes: "5 4 4 2 2 x", dedos: "4 2 3 1 1 -" },
{ acorde: "D", trastes: "x 5 4 2 3 2", dedos: "- 4 3 1 2 1" },
{ acorde: "D/A", trastes: "x 0 4 2 3 5", dedos: "- - 3 1 2 4" },
{ acorde: "Dadd9", trastes: "x 5 4 2 5 2", dedos: "- 3 2 1 4 1" },

// ===== Acordes de séptima mayor · Acordes mayores de séptima mayor =====
{ acorde: "Cmaj7", trastes: "x 3 2 0 0 0", dedos: "- 3 2 - - -" },
{ acorde: "Dmaj7", trastes: "x x 0 2 2 2", dedos: "- - - 1 2 3" },
{ acorde: "Emaj7", trastes: "0 2 1 1 0 0", dedos: "- 3 1 2 - -" },
{ acorde: "Gmaj7", trastes: "3 2 0 0 0 2", dedos: "3 1 - - - 2" },
{ acorde: "Amaj7", trastes: "x 0 2 1 2 0", dedos: "- - 2 1 3 -" },

// ===== Acordes de séptima mayor · Acordes menores de séptima mayor =====
{ acorde: "Dmmaj7", trastes: "x x 0 2 2 1", dedos: "- - - 2 3 1" },
{ acorde: "Emmaj7", trastes: "0 2 1 0 0 0", dedos: "- 2 1 - - -" },
{ acorde: "Ammaj7", trastes: "x 0 2 1 1 0", dedos: "- - 3 1 2 -" },
],

formas: [

// ===== Power chords I: Quintas =====
{ tipo: "5", tonica: 6, trastes: "5 7 x x x x", dedos: "1 3 - - - -", nota: "Power chord" },
{ tipo: "5", tonica: 6, trastes: "5 7 7 x x x", dedos: "1 3 4 - - -", nota: "Power chord" },
{ tipo: "5", tonica: 5, trastes: "x 5 7 x x x", dedos: "- 1 3 - - -", nota: "Power chord" },
{ tipo: "5", tonica: 5, trastes: "x 5 7 7 x x", dedos: "- 1 3 4 - -", nota: "Power chord" },

// ===== Acordes menores de séptima extendidos =====
{ tipo: "m7", tonica: 6, trastes: "3 x 3 3 3 x", forma: "E" },
{ tipo: "m9", tonica: 6, trastes: "3 x 3 3 3 5", forma: "E" },
{ tipo: "mmaj7", tonica: 6, trastes: "3 x 4 3 3 x", forma: "E" },
{ tipo: "mmaj9", tonica: 6, trastes: "3 x 4 3 3 5", forma: "E" },
{ tipo: "m9", tonica: 5, trastes: "x 4 2 4 4 4", forma: "C" },
{ tipo: "mmaj9", tonica: 5, trastes: "x 3 1 4 3 3", forma: "C" },
{ tipo: "m7", tonica: 5, trastes: "x 2 4 2 3 2", forma: "A" },
{ tipo: "mmaj7", tonica: 5, trastes: "x 2 4 3 3 2", forma: "A" },
{ tipo: "m7", tonica: 4, trastes: "x x 2 4 3 3", forma: "D" },
{ tipo: "mmaj7", tonica: 4, trastes: "x x 2 4 4 3", forma: "D" },

// ===== Acordes mayores extendidos =====
{ tipo: "add9", tonica: 6, trastes: "4 x 1 3 1 4", forma: "G" },
{ tipo: "6add9", tonica: 6, trastes: "4 x 1 3 1 1", forma: "G" },
{ tipo: "maj7", tonica: 6, trastes: "4 x 1 1 1 3", forma: "G" },
{ tipo: "maj9", tonica: 6, trastes: "4 x 1 3 1 3", forma: "G" },
{ tipo: "maj13", tonica: 6, trastes: "4 x 3 3 1 3", forma: "G" },
{ tipo: "add9", tonica: 6, trastes: "2 x 4 3 2 4", forma: "E" },
{ tipo: "6", tonica: 6, trastes: "2 x 4 3 4 2", forma: "E" },
{ tipo: "6add9", tonica: 6, trastes: "2 x 4 3 4 4", forma: "E" },
{ tipo: "maj7", tonica: 6, trastes: "2 x 3 3 2 2", forma: "E" },
{ tipo: "maj7", tonica: 6, trastes: "2 x 4 3 2 1", forma: "E" },
{ tipo: "maj7(#11)", tonica: 6, trastes: "2 x 4 3 1 1", forma: "E" },
{ tipo: "maj9", tonica: 6, trastes: "3 x 4 4 3 5", forma: "E" },
{ tipo: "maj13", tonica: 6, trastes: "3 x 4 4 5 5", forma: "E" },
{ tipo: "add9", tonica: 5, trastes: "x 4 3 1 4 1", forma: "C" },
{ tipo: "add9(#11)", tonica: 5, trastes: "x 4 3 1 4 3", forma: "C" },
{ tipo: "6", tonica: 5, trastes: "x 4 3 3 2 4", forma: "C" },
{ tipo: "maj7", tonica: 5, trastes: "x 4 3 1 1 1", forma: "C" },
{ tipo: "maj13", tonica: 5, trastes: "x 4 3 3 1 4", forma: "C" },
{ tipo: "maj7(#11)", tonica: 5, trastes: "x 4 3 1 1 3", forma: "C" },
{ tipo: "6", tonica: 5, trastes: "x 2 4 1 4 2", forma: "A" },
{ tipo: "6", tonica: 5, trastes: "x 2 4 4 4 4", forma: "A" },
{ tipo: "maj7", tonica: 5, trastes: "x 2 4 3 4 2", forma: "A" },
{ tipo: "maj7(#11)", tonica: 5, trastes: "x 2 4 3 4 1", forma: "A" },
{ tipo: "maj9", tonica: 5, trastes: "x 3 2 4 3 3", forma: "A" },
{ tipo: "maj13", tonica: 5, trastes: "x 2 4 3 4 4", forma: "A" },
{ tipo: "maj13", tonica: 5, trastes: "x 2 1 3 2 4", forma: "A" },
{ tipo: "maj13", tonica: 5, trastes: "x 3 2 2 3 5", forma: "A" },
{ tipo: "6", tonica: 4, trastes: "x x 2 4 2 4", forma: "D" },
{ tipo: "6add9", tonica: 4, esLa: "9", trastes: "x x 4 4 2 4", forma: "D" },
{ tipo: "add9(#11)", tonica: 2, trastes: "x x 3 2 4 3", forma: "D" },
{ tipo: "maj7", tonica: 4, trastes: "x x 2 4 4 4", forma: "D" },
{ tipo: "maj9", tonica: 4, esLa: "9", trastes: "x x 4 4 4 4", forma: "D" },

// ===== Acordes suspendidos · Acordes de segunda suspendida (sus2) =====
{ tipo: "sus2", tonica: 6, trastes: "3 x 5 2 3 x" },
{ tipo: "maj7sus2", tonica: 6, trastes: "3 x 4 2 3 x" },
{ tipo: "7sus2", tonica: 6, trastes: "3 x 3 2 3 x" },
{ tipo: "6sus2", tonica: 6, trastes: "3 x 2 2 3 x" },
{ tipo: "(b6)sus2", tonica: 6, trastes: "3 x 1 2 3 x" },
{ tipo: "sus2", tonica: 5, trastes: "x 2 4 4 2 2" },
{ tipo: "maj7sus2", tonica: 5, trastes: "x 2 4 3 2 2" },
{ tipo: "7sus2", tonica: 5, trastes: "x 2 4 2 2 2" },
{ tipo: "6sus2", tonica: 5, trastes: "x 1 5 3 1 1" },
{ tipo: "(b6)sus2", tonica: 5, trastes: "x 1 4 3 1 1" },

// ===== Acordes suspendidos · Acordes de cuarta suspendida (sus4) =====
{ tipo: "sus4", tonica: 6, trastes: "2 4 4 4 2 2" },
{ tipo: "7sus4", tonica: 6, trastes: "2 4 2 4 2 2" },
{ tipo: "11", tonica: 6, trastes: "4 x 4 3 2 4" },
{ tipo: "11", tonica: 6, trastes: "2 4 2 4 2 4" },
{ tipo: "13sus4", tonica: 6, trastes: "2 4 2 4 4 2" },
{ tipo: "13sus4(9)", tonica: 6, trastes: "2 4 2 4 4 4" },
{ tipo: "(6/9)sus4", tonica: 6, trastes: "2 4 4 4 4 4" },
{ tipo: "(6/9)sus4", tonica: 6, trastes: "4 x 3 3 2 x" },
{ tipo: "add9(sus4)", tonica: 6, trastes: "1 3 5 3 1 1" },
{ tipo: "addb9(sus4)", tonica: 6, trastes: "1 3 4 3 1 1" },
{ tipo: "6(sus4)", tonica: 6, trastes: "1 5 3 3 1 1" },
{ tipo: "b6(sus4)", tonica: 6, trastes: "1 4 3 3 1 1" },
{ tipo: "(b6/9)sus4", tonica: 6, trastes: "1 4 5 3 x x" },
{ tipo: "(b6/9)sus4", tonica: 6, trastes: "4 x 2 3 2 x" },
{ tipo: "(b6/b9)sus4", tonica: 6, trastes: "1 4 4 3 x x" },
{ tipo: "(b6/b9)sus4", tonica: 6, trastes: "4 x 2 2 2 x" },
{ tipo: "maj7sus4", tonica: 6, trastes: "2 4 3 4 2 2" },
{ tipo: "maj7(b6)sus4", tonica: 6, trastes: "2 5 3 4 2 2" },
{ tipo: "7(b6)sus4", tonica: 6, trastes: "2 5 2 4 2 2" },
{ tipo: "sus4", tonica: 5, trastes: "x 2 4 4 5 2" },
{ tipo: "7sus4", tonica: 5, trastes: "x 2 4 2 5 2" },
{ tipo: "11", tonica: 5, trastes: "x 3 3 3 3 3" },
{ tipo: "11", tonica: 5, trastes: "x 4 x 4 4 2" },
{ tipo: "13sus4", tonica: 5, trastes: "x 3 3 3 3 5" },
{ tipo: "(6/9)sus4", tonica: 5, trastes: "x 2 2 4 2 4" },
{ tipo: "(6/9)sus4", tonica: 5, trastes: "x 3 3 2 3 x" },
{ tipo: "add9(sus4)", tonica: 5, trastes: "x 1 3 5 4 1" },
{ tipo: "addb9(sus4)", tonica: 5, trastes: "x 1 3 4 4 1" },
{ tipo: "6(sus4)", tonica: 5, trastes: "x 1 5 3 4 1" },
{ tipo: "b6(sus4)", tonica: 5, trastes: "x 1 4 3 4 1" },
{ tipo: "(b6/9)sus4", tonica: 5, trastes: "x 4 x 2 4 2" },
{ tipo: "(b6/9)sus4", tonica: 5, trastes: "x 4 4 2 4 x" },
{ tipo: "(b6/b9)sus4", tonica: 5, trastes: "x 1 4 4 4 1" },
{ tipo: "(b6/b9)sus4", tonica: 5, trastes: "x 4 x 2 3 2" },
{ tipo: "maj7sus4", tonica: 5, trastes: "x 2 4 3 5 2" },
{ tipo: "maj7(b6)sus4", tonica: 5, trastes: "x 2 5 3 5 2" },
{ tipo: "7(#5)sus4", tonica: 5, trastes: "x 2 5 2 5 3" },

// ===== Acordes simétricos: disminuidos y aumentados · Tétrada disminuida con séptima disminuida =====
{ tipo: "dim7", tonica: 6, trastes: "3 4 2 3 x x" },
{ tipo: "dim7", tonica: 6, trastes: "3 x 2 3 2 3" },
{ tipo: "dim7", tonica: 6, trastes: "2 3 x 2 4 2" },
{ tipo: "dim7", tonica: 5, trastes: "x 3 4 2 4 x" },
{ tipo: "dim7", tonica: 5, trastes: "x 2 3 x 3 4" },
{ tipo: "dim7", tonica: 5, trastes: "x 3 x 2 4 2" },
{ tipo: "dim7", tonica: 4, trastes: "x x 3 4 3 4" },

// ===== Acordes simétricos: disminuidos y aumentados · Tríadas aumentadas =====
{ tipo: "aug", tonica: 6, trastes: "2 x 4 3 3 x" },
{ tipo: "maj7(#5)", tonica: 6, trastes: "3 x 4 4 4 x" },
{ tipo: "aug", tonica: 5, trastes: "x 4 3 2 2 x" },
{ tipo: "maj7(#5)", tonica: 5, trastes: "x 2 5 3 4 x" },
{ tipo: "aug(add9)", tonica: 5, trastes: "x 4 3 2 4 x" },
{ tipo: "aug(add#9)", tonica: 5, trastes: "x 4 3 2 5 x" },
{ tipo: "aug", tonica: 4, trastes: "x x 4 3 3 2" },

// ===== Acordes de dominante extendidos · Acordes de dominante con tensiones naturales =====
{ tipo: "7", tonica: 6, trastes: "4 x 1 1 1 2", forma: "G" },
{ tipo: "9", tonica: 6, trastes: "4 x 1 3 1 2", forma: "G" },
{ tipo: "9", tonica: 6, trastes: "4 x 4 3 1 4", forma: "G" },
{ tipo: "13", tonica: 6, trastes: "4 x 4 1 1 1", forma: "G" },
{ tipo: "13(9)", tonica: 6, trastes: "4 x 4 3 1 1", forma: "G" },
{ tipo: "13sus4", tonica: 6, trastes: "4 x 4 3 2 1", forma: "G" },
{ tipo: "7", tonica: 6, trastes: "2 x 2 3 2 2", forma: "E" },
{ tipo: "9", tonica: 6, trastes: "2 x 2 3 2 4", forma: "E" },
{ tipo: "13", tonica: 6, trastes: "2 x 2 3 4 2", forma: "E" },
{ tipo: "13(9)", tonica: 6, trastes: "2 x 2 3 4 4", forma: "E" },
{ tipo: "7add6", tonica: 6, trastes: "2 x 2 3 4 2", forma: "E" },
{ tipo: "7", tonica: 5, trastes: "x 4 3 4 2 4", forma: "C" },
{ tipo: "9", tonica: 5, trastes: "x 3 2 3 3 3", forma: "C" },
{ tipo: "9", tonica: 5, trastes: "x 4 3 4 4 1", forma: "C" },
{ tipo: "7", tonica: 5, trastes: "x 2 4 2 4 2", forma: "A" },
{ tipo: "13", tonica: 5, trastes: "x 2 4 2 4 4", forma: "A" },
{ tipo: "13", tonica: 5, trastes: "x 3 2 3 3 5", forma: "A" },
{ tipo: "7add6", tonica: 5, trastes: "x 3 2 3 5 5", forma: "A" },
{ tipo: "7", tonica: 4, trastes: "x x 2 4 3 4", forma: "D" },
{ tipo: "9", tonica: 4, esLa: "9", trastes: "x x 3 3 2 3", forma: "D" },

// ===== Acordes de dominante extendidos · Acordes de dominante con tensiones alteradas =====
{ tipo: "7(#5)", tonica: 6, trastes: "3 x 3 4 4 3", forma: "E" },
{ tipo: "7(#5/b9)", tonica: 6, trastes: "3 x 3 4 4 4", forma: "E" },
{ tipo: "7(#5/#9)", tonica: 6, trastes: "2 x 2 3 3 5", forma: "E" },
{ tipo: "7(b5)", tonica: 6, trastes: "3 x 3 4 2 3", forma: "E" },
{ tipo: "7(b5/b9)", tonica: 6, trastes: "3 x 3 4 2 4", forma: "E" },
{ tipo: "7(b9)", tonica: 6, trastes: "3 x 3 4 3 4", forma: "E" },
{ tipo: "7(#9)", tonica: 6, trastes: "2 x 2 3 2 5", forma: "E" },
{ tipo: "7(#5/b9)", tonica: 5, trastes: "x 3 2 3 2 4", forma: "C" },
{ tipo: "7(b5)", tonica: 5, trastes: "x 3 2 3 1 2", forma: "C" },
{ tipo: "7(b5)", tonica: 5, trastes: "x 3 4 3 5 x", forma: "C" },
{ tipo: "9(b5)", tonica: 5, trastes: "x 4 3 4 4 3", forma: "C" },
{ tipo: "7(b5/b9)", tonica: 5, trastes: "x 4 3 4 3 3", forma: "C" },
{ tipo: "7(b5/#9)", tonica: 5, trastes: "x 3 2 3 4 2", forma: "C" },
{ tipo: "7(b9)", tonica: 5, trastes: "x 3 2 3 2 x", forma: "C" },
{ tipo: "7(#9)", tonica: 5, trastes: "x 3 2 3 4 x", forma: "C" },
{ tipo: "7(#5)", tonica: 5, trastes: "x 2 x 2 4 3", forma: "A" },
{ tipo: "7(b5)", tonica: 5, trastes: "x 2 3 2 4 1", forma: "A" },

// ===== Acordes de dominante extendidos · Acordes de dominante semialterados =====
{ tipo: "7(b9/13)", tonica: 6, trastes: "4 x 4 2 1 1", forma: "G" },
{ tipo: "7(b9/13)", tonica: 6, trastes: "2 x 2 3 4 3", forma: "E" },
{ tipo: "7(#5/9)", tonica: 6, trastes: "2 x 2 3 3 4", forma: "E" },
{ tipo: "9(#11)", tonica: 6, trastes: "2 x 2 3 1 4", forma: "E" },
{ tipo: "7(b9/13)", tonica: 5, trastes: "x 3 2 3 2 5", forma: "C" },
{ tipo: "7(#5/9)", tonica: 5, trastes: "x 3 2 3 3 4", forma: "C" },
{ tipo: "7(#11)", tonica: 5, trastes: "x 2 3 2 4 x", forma: "A" },

// ===== Inversiones de tríadas · Tríadas mayores =====
{ tipo: "", tonica: 6, trastes: "4 3 1 x x x", forma: "G", inversion: true },
{ tipo: "", tonica: 6, trastes: "4 x 1 x 1 x", forma: "G", inversion: true },
{ tipo: "", tonica: 6, trastes: "3 2 x x 3 x", forma: "G", inversion: true },
{ tipo: "", tonica: 6, trastes: "2 4 x 3 x x", forma: "E", inversion: true },
{ tipo: "", tonica: 6, trastes: "3 x x 4 3 x", forma: "E", inversion: true },
{ tipo: "", tonica: 4, trastes: "4 2 2 x x x", forma: "D", inversion: true },
{ tipo: "", tonica: 2, trastes: "3 1 x x 4 x", forma: "D", inversion: true },
{ tipo: "", tonica: 4, trastes: "4 x 2 4 x x", forma: "D", inversion: true },
{ tipo: "", tonica: 2, trastes: "3 x x 3 4 x", forma: "D/C", inversion: true },
{ tipo: "", tonica: 5, trastes: "1 4 x 1 x x", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "1 4 x x x 4", forma: "C", inversion: true },
{ tipo: "", tonica: 2, trastes: "1 x x x 2 4", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "3 3 2 x x x", forma: "C", inversion: true },
{ tipo: "", tonica: 3, trastes: "3 x 2 5 x x", forma: "A", inversion: true },
{ tipo: "", tonica: 2, trastes: "4 x 3 x 2 x", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "4 4 x x x 1", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "2 2 x x 4 x", forma: "A", inversion: true },
{ tipo: "", tonica: 5, trastes: "x 4 3 1 x x", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "x 4 x 1 x 1", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "x 4 3 x x 4", forma: "C", inversion: true },
{ tipo: "", tonica: 5, trastes: "x 2 x x 4 2", forma: "A", inversion: true },
{ tipo: "", tonica: 3, trastes: "x 4 2 2 x x", forma: "G", inversion: true },
{ tipo: "", tonica: 3, trastes: "x 3 x 1 4 x", forma: "G", inversion: true },
{ tipo: "", tonica: 1, trastes: "x 3 1 x x 4", forma: "G", inversion: true },
{ tipo: "", tonica: 1, trastes: "x 3 x x 4 4", forma: "G", inversion: true },
{ tipo: "", tonica: 3, trastes: "x 5 x 3 x 1", forma: "A", inversion: true },
{ tipo: "", tonica: 4, trastes: "x 3 3 2 x x", forma: "E", inversion: true },
{ tipo: "", tonica: 1, trastes: "x 4 x 3 x 2", forma: "E", inversion: true },
{ tipo: "", tonica: 4, trastes: "x 2 2 x x 4", forma: "D", inversion: true },
{ tipo: "", tonica: 2, trastes: "x 1 x x 4 3", forma: "D", inversion: true },
{ tipo: "", tonica: 4, trastes: "x x 4 3 2 x", forma: "E", inversion: true },
{ tipo: "", tonica: 4, trastes: "x x 2 4 x 4", forma: "D", inversion: true },
{ tipo: "", tonica: 2, trastes: "x x 4 2 3 x", forma: "C", inversion: true },
{ tipo: "", tonica: 2, trastes: "x x 3 x 2 4", forma: "C", inversion: true },
{ tipo: "", tonica: 3, trastes: "x x 1 4 x 2", forma: "A", inversion: true },
{ tipo: "", tonica: 3, trastes: "x x 3 3 3 x", forma: "A", inversion: true },
{ tipo: "", tonica: 1, trastes: "x x 2 x 2 5", forma: "G", inversion: true },
{ tipo: "", tonica: 3, trastes: "x x x 4 4 2", forma: "A", inversion: true },
{ tipo: "", tonica: 1, trastes: "x x x 4 3 3", forma: "E", inversion: true },
{ tipo: "", tonica: 2, trastes: "x x x 3 4 3", forma: "D", inversion: true },

// ===== Inversiones de tríadas · Tríadas menores =====
{ tipo: "m", tonica: 6, trastes: "4 2 1 x x x", dedos: "4 2 1 - - -", forma: "G", inversion: true },
{ tipo: "m", tonica: 6, trastes: "2 4 x 2 x x", dedos: "2 4 - 2 - -", forma: "E", inversion: true },
{ tipo: "m", tonica: 6, trastes: "4 x 1 4 x x", dedos: "4 - 1 4 - -", forma: "G", inversion: true },
{ tipo: "m", tonica: 6, trastes: "4 2 x x 4 x", dedos: "3 1 - - 3 -", forma: "G", inversion: true },
{ tipo: "m", tonica: 6, trastes: "3 x x 3 3 x", dedos: "3 - - 3 3 -", forma: "E", inversion: true },
{ tipo: "m", tonica: 4, trastes: "3 2 2 x x x", dedos: "2 1 1 - - -", forma: "D", inversion: true },
{ tipo: "m", tonica: 2, trastes: "3 2 x x 5 x", dedos: "2 1 - - 4 -", forma: "D", inversion: true },
{ tipo: "m", tonica: 4, trastes: "3 x 2 4 x x", dedos: "2 - 1 3 - -", forma: "D", inversion: true },
{ tipo: "m", tonica: 2, trastes: "2 x x 3 4 x", dedos: "2 - - 3 4 -", forma: "D/C", inversion: true },
{ tipo: "m", tonica: 5, trastes: "4 4 2 x x x", dedos: "3 3 1 - - -", forma: "C", inversion: true },
{ tipo: "m", tonica: 2, trastes: "4 x 2 x 2 x", dedos: "3 - 1 - 1 -", forma: "C", inversion: true },
{ tipo: "m", tonica: 5, trastes: "3 3 x x 4 x", dedos: "3 3 - - 4 -", forma: "A", inversion: true },
{ tipo: "m", tonica: 5, trastes: "x 4 2 1 x x", dedos: "- 4 2 1 - -", forma: "C", inversion: true },
{ tipo: "m", tonica: 5, trastes: "x 4 2 x x 4", dedos: "- 4 2 - - 4", forma: "C", inversion: true },
{ tipo: "m", tonica: 5, trastes: "x 2 x x 3 2", dedos: "- 2 - - 3 2", forma: "A", inversion: true },
{ tipo: "m", tonica: 3, trastes: "x 3 2 2 x x", dedos: "- 2 1 1 - -", forma: "G", inversion: true },
{ tipo: "m", tonica: 3, trastes: "x 3 x 2 5 x", dedos: "- 2 - 1 4 -", forma: "G", inversion: true },
{ tipo: "m", tonica: 1, trastes: "x 3 2 x x 5", dedos: "- 2 1 - - 4", forma: "G", inversion: true },
{ tipo: "m", tonica: 1, trastes: "x 2 x x 4 4", dedos: "- 2 - - 4 4", forma: "G", inversion: true },
{ tipo: "m", tonica: 3, trastes: "x 4 x 3 x 1", dedos: "- 4 - 3 - 1", forma: "A", inversion: true },
{ tipo: "m", tonica: 4, trastes: "x 4 4 2 x x", dedos: "- 3 3 1 - -", forma: "E", inversion: true },
{ tipo: "m", tonica: 1, trastes: "x 4 x 2 x 2", dedos: "- 3 - 1 - 1", forma: "E", inversion: true },
{ tipo: "m", tonica: 4, trastes: "x 2 2 x x 3", dedos: "- 1 1 - - 2", forma: "D", inversion: true },
{ tipo: "m", tonica: 2, trastes: "x 1 x x 4 2", dedos: "- 1 - - 4 2", forma: "D", inversion: true },
{ tipo: "m", tonica: 4, trastes: "x x 4 2 2 x", dedos: "- - 4 2 2 -", forma: "E", inversion: true },
{ tipo: "m", tonica: 4, trastes: "x x 2 4 x 3", dedos: "- - 1 3 - 2", forma: "D", inversion: true },
{ tipo: "m", tonica: 2, trastes: "x x 3 2 3 x", dedos: "- - 2 1 2 -", forma: "C", inversion: true },
{ tipo: "m", tonica: 2, trastes: "x x 2 x 2 4", dedos: "- - 1 - 1 3", forma: "C", inversion: true },
{ tipo: "m", tonica: 3, trastes: "x x 3 3 2 x", dedos: "- - 2 2 1 -", forma: "A", inversion: true },
{ tipo: "m", tonica: 3, trastes: "x x x 4 3 2", dedos: "- - - 3 2 1", forma: "A", inversion: true },
{ tipo: "m", tonica: 1, trastes: "x x x 3 3 3", dedos: "- - - 2 2 2", forma: "E", inversion: true },
{ tipo: "m", tonica: 2, trastes: "x x x 3 4 2", dedos: "- - - 2 3 1", forma: "D", inversion: true },

// ===== Inversiones de tríadas · Tríadas disminuidas =====
{ tipo: "dim", tonica: 6, trastes: "5 3 1 x x x", dedos: "4 2 - - - -", forma: "G", inversion: true },
{ tipo: "dim", tonica: 6, trastes: "4 2 x x 3 x", dedos: "4 2 - - 3 -", forma: "G", inversion: true },
{ tipo: "dim", tonica: 6, trastes: "3 4 x 3 x x", dedos: "3 4 - 3 - -", forma: "E", inversion: true },
{ tipo: "dim", tonica: 6, trastes: "3 x x 3 2 x", dedos: "4 - - 4 3 -", forma: "E", inversion: true },
{ tipo: "dim", tonica: 4, trastes: "4 2 3 x x x", dedos: "3 1 2 - - -", forma: "D", inversion: true },
{ tipo: "dim", tonica: 4, trastes: "4 x 3 4 x x", dedos: "3 - 2 3 - -", forma: "D", inversion: true },
{ tipo: "dim", tonica: 2, trastes: "3 x x 3 5 x", dedos: "3 - - 3 5 -", forma: "D/C", inversion: true },
{ tipo: "dim", tonica: 2, trastes: "1 x x x 3 4", dedos: "1 - - - 3 4", forma: "D", inversion: true },
{ tipo: "dim", tonica: 5, trastes: "3 4 2 x x x", dedos: "3 4 2 - - -", forma: "C", inversion: true },
{ tipo: "dim", tonica: 2, trastes: "3 x 2 x 2 x", dedos: "3 - 2 - 2 -", forma: "C", inversion: true },
{ tipo: "dim", tonica: 5, trastes: "2 3 x x 4 x", dedos: "3 4 - - 5 -", forma: "A", inversion: true },
{ tipo: "dim", tonica: 5, trastes: "x 5 3 1 x x", dedos: "- 4 2 - - -", forma: "C", inversion: true },
{ tipo: "dim", tonica: 5, trastes: "x 4 2 x x 3", dedos: "- 4 2 - - 3", forma: "C", inversion: true },
{ tipo: "dim", tonica: 5, trastes: "x 3 x x 4 2", dedos: "- 2 - - 3 1", forma: "A", inversion: true },
{ tipo: "dim", tonica: 3, trastes: "x 4 2 3 x x", dedos: "- 3 1 2 - -", forma: "G", inversion: true },
{ tipo: "dim", tonica: 3, trastes: "x 3 x 2 4 x", dedos: "- 3 - 2 4 -", forma: "G", inversion: true },
{ tipo: "dim", tonica: 1, trastes: "x 2 x x 3 4", dedos: "- 3 - - 4 5", forma: "G", inversion: true },
{ tipo: "dim", tonica: 4, trastes: "x 3 4 2 x x", dedos: "- 3 4 2 - -", forma: "E", inversion: true },
{ tipo: "dim", tonica: 1, trastes: "x 3 x 2 x 2", dedos: "- 3 - 2 - 2", forma: "E", inversion: true },
{ tipo: "dim", tonica: 4, trastes: "x 2 3 x x 4", dedos: "- 1 2 - - 3", forma: "D", inversion: true },
{ tipo: "dim", tonica: 4, trastes: "x x 4 2 1 x", dedos: "- - 4 2 1 -", forma: "E", inversion: true },
{ tipo: "dim", tonica: 4, trastes: "x x 2 3 x 3", dedos: "- - 1 2 - 2", forma: "D", inversion: true },
{ tipo: "dim", tonica: 2, trastes: "x x 4 2 4 x", dedos: "- - 3 1 3 -", forma: "C", inversion: true },
{ tipo: "dim", tonica: 2, trastes: "x x 3 x 3 4", dedos: "- - 2 - 2 3", forma: "C", inversion: true },
{ tipo: "dim", tonica: 3, trastes: "x x 2 3 2 x", dedos: "- - 2 3 2 -", forma: "A", inversion: true },
{ tipo: "dim", tonica: 3, trastes: "x x x 4 3 1", dedos: "- - - 4 3 1", forma: "A", inversion: true },
{ tipo: "dim", tonica: 1, trastes: "x x x 3 2 3", dedos: "- - - 3 2 3", forma: "E", inversion: true },
{ tipo: "dim", tonica: 2, trastes: "x x x 2 4 2", dedos: "- - - 2 4 2", forma: "D", inversion: true },

// ===== Inversiones de tríadas · Tríadas aumentadas =====
{ tipo: "aug", tonica: 6, trastes: "4 3 2 x x x", dedos: "4 3 2 - - -", forma: "G", inversion: true },
{ tipo: "aug", tonica: 6, trastes: "2 5 x 3 x x", dedos: "2 5 - 3 - -", forma: "E", inversion: true },
{ tipo: "aug", tonica: 6, trastes: "4 x 2 x 1 x", dedos: "4 - 2 - 1 -", forma: "G", inversion: true },
{ tipo: "aug", tonica: 6, trastes: "3 2 x x 4 x", dedos: "3 2 - - 4 -", forma: "G", inversion: true },
{ tipo: "aug", tonica: 6, trastes: "3 x x 4 4 x", dedos: "3 - - 4 4 -", forma: "E", inversion: true },
{ tipo: "aug", tonica: 5, trastes: "x 4 3 2 x x", dedos: "- 4 3 2 - -", forma: "C", inversion: true },
{ tipo: "aug", tonica: 5, trastes: "x 4 x 2 x 1", dedos: "- 4 - 2 - 1", forma: "C", inversion: true },
{ tipo: "aug", tonica: 5, trastes: "x 3 x 1 5 x", dedos: "- 3 - 1 5 -", forma: "C", inversion: true },
{ tipo: "aug", tonica: 5, trastes: "x 3 2 x x 4", dedos: "- 3 2 - - 4", forma: "C", inversion: true },
{ tipo: "aug", tonica: 5, trastes: "x 2 x x 4 3", dedos: "- 2 - - 4 3", forma: "A", inversion: true },
{ tipo: "aug", tonica: 4, trastes: "x x 3 2 2 x", dedos: "- - 3 2 2 -", forma: "E", inversion: true },
{ tipo: "aug", tonica: 4, trastes: "x x 1 4 x 3", dedos: "- - 1 4 - 3", forma: "D", inversion: true },
{ tipo: "aug", tonica: 4, trastes: "x x 2 x 1 4", dedos: "- - 2 - 1 4", forma: "C", inversion: true },
{ tipo: "aug", tonica: 3, trastes: "x x x 3 3 2", dedos: "- - - 2 2 1", forma: "A", inversion: true },

// ===== Inversiones de tétradas · Tétradas mayores con séptima mayor (maj7) =====
{ tipo: "maj7", tonica: 6, trastes: "2 4 3 3 x x", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "2 4 x 3 x 1", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "2 x 3 3 2 x", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "3 x x 4 3 2", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "5 4 2 1 x x", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "5 x 2 1 2 x", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "3 2 4 x 3 x", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 6, trastes: "3 2 x x 3 2", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 4, trastes: "4 2 2 x 4 x", forma: "D", inversion: true },
{ tipo: "maj7", tonica: 4, trastes: "4 x 2 4 4 x", forma: "D", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "2 4 x 2 3 x", forma: "D/C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "1 4 x 1 1 x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "1 4 x x 1 4", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "1 3 x x 2 4", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "3 3 2 4 x x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "4 4 3 x 1 x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 3, trastes: "3 2 2 5 x x", forma: "A", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "3 2 2 x 1 x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "3 x 2 4 1 x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "4 4 x x 1 1", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "2 2 x 3 4 x", forma: "A", inversion: true },
{ tipo: "maj7", tonica: 3, trastes: "4 4 2 2 x x", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 1, trastes: "2 2 x x 3 3", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 3, trastes: "4 x 2 2 2 x", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "x 4 3 1 1 x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "x 4 x 1 1 1", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "x 3 2 4 x 3", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "x 4 3 x 1 4", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 5, trastes: "x 2 x 3 4 2", forma: "A", inversion: true },
{ tipo: "maj7", tonica: 3, trastes: "x 4 2 2 x 4", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 3, trastes: "x 3 x 1 4 3", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 1, trastes: "x 2 4 x 3 3", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 4, trastes: "x 3 3 2 5 x", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 1, trastes: "x 4 3 3 x 2", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "x 4 4 2 3 x", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "x 3 3 x 2 4", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "x 4 x 2 3 2", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 4, trastes: "x x 4 3 2 1", forma: "E", inversion: true },
{ tipo: "maj7", tonica: 2, trastes: "x x 3 5 2 4", forma: "C", inversion: true },
{ tipo: "maj7", tonica: 3, trastes: "x x 2 2 2 4", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 1, trastes: "x x 2 1 2 5", forma: "G", inversion: true },
{ tipo: "maj7", tonica: 1, trastes: "x x 3 3 2 2", forma: "E", inversion: true },

// ===== Inversiones de tétradas · Tétradas menores con séptima menor (m7) =====
{ tipo: "m7", tonica: 6, trastes: "2 4 2 2 x x", forma: "E", inversion: true },
{ tipo: "m7", tonica: 6, trastes: "4 2 4 x 4 x", forma: "G", inversion: true },
{ tipo: "m7", tonica: 4, trastes: "3 2 2 x 3 x", forma: "D", inversion: true },
{ tipo: "m7", tonica: 4, trastes: "3 5 2 4 x x", forma: "D", inversion: true },
{ tipo: "m7", tonica: 4, trastes: "3 x 2 4 3 x", forma: "D", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "2 4 x 3 4 x", forma: "D", inversion: true },
{ tipo: "m7", tonica: 5, trastes: "4 4 2 4 x x", forma: "C", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "4 2 2 x 2 x", forma: "C", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "4 x 2 4 2 x", forma: "C", inversion: true },
{ tipo: "m7", tonica: 5, trastes: "3 3 x 3 4 x", forma: "A", inversion: true },
{ tipo: "m7", tonica: 3, trastes: "3 3 2 2 x x", forma: "G", inversion: true },
{ tipo: "m7", tonica: 3, trastes: "3 3 x 2 5 x", forma: "G", inversion: true },
{ tipo: "m7", tonica: 1, trastes: "2 x 1 4 x 4", forma: "G", inversion: true },
{ tipo: "m7", tonica: 1, trastes: "2 x x 4 4 4", forma: "E", inversion: true },
{ tipo: "m7", tonica: 5, trastes: "x 5 3 2 1 x", forma: "C", inversion: true },
{ tipo: "m7", tonica: 5, trastes: "x 4 2 4 x 4", forma: "C", inversion: true },
{ tipo: "m7", tonica: 5, trastes: "x 2 x 2 3 2", forma: "A", inversion: true },
{ tipo: "m7", tonica: 3, trastes: "x 3 2 2 x 3", forma: "G", inversion: true },
{ tipo: "m7", tonica: 3, trastes: "x 3 5 2 5 x", forma: "G", inversion: true },
{ tipo: "m7", tonica: 3, trastes: "x 3 x 2 5 3", forma: "G", inversion: true },
{ tipo: "m7", tonica: 1, trastes: "x 2 4 x 4 4", forma: "G", inversion: true },
{ tipo: "m7", tonica: 4, trastes: "x 4 4 2 5 x", forma: "E", inversion: true },
{ tipo: "m7", tonica: 1, trastes: "x 4 2 2 x 2", forma: "E", inversion: true },
{ tipo: "m7", tonica: 1, trastes: "x 4 x 2 5 2", forma: "E", inversion: true },
{ tipo: "m7", tonica: 4, trastes: "x 2 2 x 3 3", forma: "D", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "x 3 3 2 3 x", forma: "C", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "x 3 x 2 3 1", forma: "D", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "x 2 2 x 2 4", forma: "C", inversion: true },
{ tipo: "m7", tonica: 4, trastes: "x x 5 3 3 1", forma: "E", inversion: true },
{ tipo: "m7", tonica: 2, trastes: "x x 2 4 2 4", forma: "C", inversion: true },
{ tipo: "m7", tonica: 3, trastes: "x x 3 3 2 4", forma: "A", inversion: true },
{ tipo: "m7", tonica: 1, trastes: "x x 3 3 3 3", forma: "E", inversion: true },

// ===== Inversiones de tétradas · Tétradas de dominante (7) =====
{ tipo: "7", tonica: 6, trastes: "2 4 2 3 x x", forma: "E", inversion: true },
{ tipo: "7", tonica: 6, trastes: "2 4 x 3 5 x", forma: "E", inversion: true },
{ tipo: "7", tonica: 6, trastes: "2 x 2 3 2 x", forma: "E", inversion: true },
{ tipo: "7", tonica: 6, trastes: "3 x x 4 3 1", forma: "E", inversion: true },
{ tipo: "7", tonica: 6, trastes: "3 2 3 x 3 x", forma: "G", inversion: true },
{ tipo: "7", tonica: 6, trastes: "3 2 x x 3 1", forma: "G", inversion: true },
{ tipo: "7", tonica: 4, trastes: "4 2 2 x 3 x", forma: "D", inversion: true },
{ tipo: "7", tonica: 4, trastes: "4 x 2 4 3 x", forma: "D", inversion: true },
{ tipo: "7", tonica: 2, trastes: "2 3 x 2 3 x", forma: "D/C", inversion: true },
{ tipo: "7", tonica: 5, trastes: "1 4 x 4 x 4", forma: "C", inversion: true },
{ tipo: "7", tonica: 2, trastes: "1 2 x x 2 4", forma: "C", inversion: true },
{ tipo: "7", tonica: 5, trastes: "3 3 2 3 x x", forma: "C", inversion: true },
{ tipo: "7", tonica: 3, trastes: "3 1 2 5 x x", forma: "A", inversion: true },
{ tipo: "7", tonica: 2, trastes: "3 1 2 x 1 x", forma: "C", inversion: true },
{ tipo: "7", tonica: 2, trastes: "4 x 3 4 2 x", forma: "C", inversion: true },
{ tipo: "7", tonica: 5, trastes: "2 2 x 2 4 x", forma: "A", inversion: true },
{ tipo: "7", tonica: 3, trastes: "3 4 2 2 x x", forma: "G", inversion: true },
{ tipo: "7", tonica: 1, trastes: "2 3 x x 4 4", forma: "G", inversion: true },
{ tipo: "7", tonica: 3, trastes: "3 x 2 2 2 x", forma: "A", inversion: true },
{ tipo: "7", tonica: 5, trastes: "x 5 4 2 1 x", forma: "C", inversion: true },
{ tipo: "7", tonica: 5, trastes: "x 5 x 2 1 2", forma: "C", inversion: true },
{ tipo: "7", tonica: 5, trastes: "x 3 2 3 x 3", forma: "C", inversion: true },
{ tipo: "7", tonica: 5, trastes: "x 2 x 2 4 2", forma: "A", inversion: true },
{ tipo: "7", tonica: 3, trastes: "x 4 2 2 x 3", forma: "G", inversion: true },
{ tipo: "7", tonica: 3, trastes: "x 3 x 1 4 2", forma: "G", inversion: true },
{ tipo: "7", tonica: 1, trastes: "x 2 3 x 3 3", forma: "G", inversion: true },
{ tipo: "7", tonica: 4, trastes: "x 3 3 2 4 x", forma: "E", inversion: true },
{ tipo: "7", tonica: 1, trastes: "x 4 2 3 x 2", forma: "E", inversion: true },
{ tipo: "7", tonica: 2, trastes: "x 3 4 2 3 x", forma: "C", inversion: true },
{ tipo: "7", tonica: 2, trastes: "x 2 3 x 2 4", forma: "C", inversion: true },
{ tipo: "7", tonica: 2, trastes: "x 3 x 2 3 2", forma: "D", inversion: true },
{ tipo: "7", tonica: 4, trastes: "x x 5 4 3 1", forma: "E", inversion: true },
{ tipo: "7", tonica: 2, trastes: "x x 3 4 2 4", forma: "C", inversion: true },
{ tipo: "7", tonica: 3, trastes: "x x 2 2 2 3", forma: "A", inversion: true },
{ tipo: "7", tonica: 1, trastes: "x x 2 3 2 2", forma: "E", inversion: true },

// ===== Inversiones de tétradas · Tétradas disminuidas con séptima menor (m7b5) =====
{ tipo: "m7b5", tonica: 6, trastes: "2 3 2 2 x x", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 6, trastes: "4 2 4 x 3 x", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 6, trastes: "4 x 4 4 3 x", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "4 2 3 x 4 x", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "3 5 2 3 x x", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "3 x 2 3 3 x", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "2 4 x 2 4 x", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 5, trastes: "3 4 2 4 x x", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "3 2 2 x 2 x", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "3 x 2 4 2 x", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 5, trastes: "2 3 x 3 4 x", forma: "A", inversion: true },
{ tipo: "m7b5", tonica: 3, trastes: "4 4 2 3 x x", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 3, trastes: "3 3 x 2 4 x", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 1, trastes: "2 x x 4 3 4", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 5, trastes: "x 5 3 1 1 x", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 5, trastes: "x 4 2 4 x 3", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 5, trastes: "x 3 x 3 4 2", forma: "A", inversion: true },
{ tipo: "m7b5", tonica: 3, trastes: "x 4 2 3 x 4", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 3, trastes: "x 3 5 2 4 x", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 3, trastes: "x 3 x 2 4 3", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 1, trastes: "x 2 4 x 3 4", forma: "G", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "x 3 4 2 5 x", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 1, trastes: "x 3 2 2 x 2", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 1, trastes: "x 3 x 2 5 2", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "x 2 3 x 4 4", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "x 4 4 2 4 x", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "x 4 x 2 4 2", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "x 2 2 x 2 3", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "x x 5 3 2 1", forma: "E", inversion: true },
{ tipo: "m7b5", tonica: 4, trastes: "x x 2 3 3 3", forma: "D", inversion: true },
{ tipo: "m7b5", tonica: 2, trastes: "x x 2 4 2 3", forma: "C", inversion: true },
{ tipo: "m7b5", tonica: 3, trastes: "x x 2 3 2 4", forma: "A", inversion: true },
{ tipo: "m7b5", tonica: 1, trastes: "x x 3 3 2 3", forma: "E", inversion: true },
]
};

/* ----- js/motor-acordes.js ----- */
/* =====================================================
   motor-acordes.js
   Teoría mínima para trabajar con acordes:
   - leer un cifrado ("Lam7", "Sol#m7b5", "Re/Fa#", "Cmaj9")
   - fórmulas de los tipos de acorde
   - buscar posiciones en guitarra, ukelele y guitarlele
   Requiere datos/acordes-guitarra.js cargado antes
   (el formato está explicado al principio de ese archivo).
   ===================================================== */

/* -----------------------------------------------------
   1. NOTAS
   ----------------------------------------------------- */
const NOTAS = {
    latino: {
        sost: ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"],
        bem: ["Do", "Reb", "Re", "Mib", "Mi", "Fa", "Solb", "Sol", "Lab", "La", "Sib", "Si"]
    },
    ingles: {
        sost: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
        bem: ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
    }
};

// Por defecto: bemoles en Fa, Sib, Mib, Lab, Reb; sostenidos en el resto
const PREFIERE_BEMOL = [false, true, false, true, false, true, false, false, true, false, true, false];

const BASE_NOTA = {
    do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11,
    c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11
};

function nombreNota(pc, notacion = "latino", bemol = null) {
    const usarBemol = bemol === null ? PREFIERE_BEMOL[pc] : bemol;
    return NOTAS[notacion][usarBemol ? "bem" : "sost"][((pc % 12) + 12) % 12];
}

/* -----------------------------------------------------
   2. TIPOS DE ACORDE
   intervalos en semitonos desde la tónica
   ----------------------------------------------------- */
const TIPOS = {
    "":            { i: [0, 4, 7], nombre: "mayor" },
    "m":           { i: [0, 3, 7], nombre: "menor" },
    "5":           { i: [0, 7], nombre: "quinta (power chord)" },
    "dim":         { i: [0, 3, 6], nombre: "disminuido" },
    "aug":         { i: [0, 4, 8], nombre: "aumentado" },
    "sus2":        { i: [0, 2, 7], nombre: "segunda suspendida" },
    "sus4":        { i: [0, 5, 7], nombre: "cuarta suspendida" },
    "add9":        { i: [0, 4, 7, 2], nombre: "con novena añadida" },
    "madd9":       { i: [0, 3, 7, 2], nombre: "menor con novena añadida" },
    "add11":       { i: [0, 4, 7, 5], nombre: "con oncena añadida" },
    "6":           { i: [0, 4, 7, 9], nombre: "sexta" },
    "m6":          { i: [0, 3, 7, 9], nombre: "menor sexta" },
    "6add9":       { i: [0, 4, 7, 9, 2], nombre: "sexta y novena" },
    "7":           { i: [0, 4, 7, 10], nombre: "séptima (dominante)" },
    "m7":          { i: [0, 3, 7, 10], nombre: "menor séptima" },
    "maj7":        { i: [0, 4, 7, 11], nombre: "séptima mayor" },
    "mmaj7":       { i: [0, 3, 7, 11], nombre: "menor con séptima mayor" },
    "m7b5":        { i: [0, 3, 6, 10], nombre: "semidisminuido" },
    "dim7":        { i: [0, 3, 6, 9], nombre: "disminuido séptima" },
    "maj7(#5)":    { i: [0, 4, 8, 11], nombre: "séptima mayor con quinta aumentada" },
    "aug(add9)":   { i: [0, 4, 8, 2], nombre: "aumentado con novena" },
    "aug(add#9)":  { i: [0, 4, 8, 3], nombre: "aumentado con novena aumentada" },
    "7sus4":       { i: [0, 5, 7, 10], nombre: "séptima con cuarta suspendida" },
    "7sus2":       { i: [0, 2, 7, 10], nombre: "séptima con segunda suspendida" },
    "maj7sus2":    { i: [0, 2, 7, 11], nombre: "séptima mayor con segunda suspendida" },
    "maj7sus4":    { i: [0, 5, 7, 11], nombre: "séptima mayor con cuarta suspendida" },
    "6sus2":       { i: [0, 2, 7, 9], nombre: "sexta con segunda suspendida" },
    "(b6)sus2":    { i: [0, 2, 7, 8], nombre: "sexta menor con segunda suspendida" },
    "6(sus4)":     { i: [0, 5, 7, 9], nombre: "sexta con cuarta suspendida" },
    "b6(sus4)":    { i: [0, 5, 7, 8], nombre: "sexta menor con cuarta suspendida" },
    "add9(sus4)":  { i: [0, 5, 7, 2], nombre: "cuarta suspendida con novena" },
    "addb9(sus4)": { i: [0, 5, 7, 1], nombre: "cuarta suspendida con novena menor" },
    "(6/9)sus4":   { i: [0, 5, 7, 9, 2], nombre: "sexta y novena con cuarta suspendida" },
    "(b6/9)sus4":  { i: [0, 5, 7, 8, 2], nombre: "sexta menor y novena con cuarta suspendida" },
    "(b6/b9)sus4": { i: [0, 5, 7, 8, 1], nombre: "sexta menor y novena menor con cuarta suspendida" },
    "maj7(b6)sus4":{ i: [0, 5, 7, 8, 11], nombre: "séptima mayor y sexta menor con cuarta suspendida" },
    "7(b6)sus4":   { i: [0, 5, 7, 8, 10], nombre: "séptima y sexta menor con cuarta suspendida" },
    "7(#5)sus4":   { i: [0, 5, 8, 10], nombre: "séptima, quinta aumentada y cuarta suspendida" },
    "m9":          { i: [0, 3, 7, 10, 2], nombre: "menor novena" },
    "mmaj9":       { i: [0, 3, 7, 11, 2], nombre: "menor con séptima mayor y novena" },
    "maj9":        { i: [0, 4, 7, 11, 2], nombre: "novena mayor" },
    "maj13":       { i: [0, 4, 7, 11, 2, 9], nombre: "trecena mayor" },
    "maj7(#11)":   { i: [0, 4, 7, 11, 6], nombre: "séptima mayor con oncena aumentada" },
    "add9(#11)":   { i: [0, 4, 7, 2, 6], nombre: "novena y oncena aumentada añadidas" },
    "9":           { i: [0, 4, 7, 10, 2], nombre: "novena (dominante)" },
    "11":          { i: [0, 4, 7, 10, 2, 5], nombre: "oncena (dominante)" },
    "13":          { i: [0, 4, 7, 10, 2, 9], nombre: "trecena (dominante)" },
    "13(9)":       { i: [0, 4, 7, 10, 2, 9], nombre: "trecena con novena" },
    "13sus4":      { i: [0, 5, 7, 10, 9, 2], nombre: "trecena con cuarta suspendida" },
    "13sus4(9)":   { i: [0, 5, 7, 10, 9, 2], nombre: "trecena con cuarta suspendida y novena" },
    "9(#11)":      { i: [0, 4, 7, 10, 2, 6], nombre: "novena con oncena aumentada" },
    "7add6":       { i: [0, 4, 7, 10, 9], nombre: "séptima con sexta añadida" },
    "7(b5)":       { i: [0, 4, 6, 10], nombre: "séptima con quinta disminuida" },
    "7(#5)":       { i: [0, 4, 8, 10], nombre: "séptima con quinta aumentada" },
    "7(b9)":       { i: [0, 4, 7, 10, 1], nombre: "séptima con novena menor" },
    "7(#9)":       { i: [0, 4, 7, 10, 3], nombre: "séptima con novena aumentada" },
    "7(#5/b9)":    { i: [0, 4, 8, 10, 1], nombre: "séptima, quinta aumentada y novena menor" },
    "7(#5/#9)":    { i: [0, 4, 8, 10, 3], nombre: "séptima, quinta aumentada y novena aumentada" },
    "7(b5/b9)":    { i: [0, 4, 6, 10, 1], nombre: "séptima, quinta disminuida y novena menor" },
    "7(b5/#9)":    { i: [0, 4, 6, 10, 3], nombre: "séptima, quinta disminuida y novena aumentada" },
    "9(b5)":       { i: [0, 4, 6, 10, 2], nombre: "novena con quinta disminuida" },
    "7(b9/13)":    { i: [0, 4, 7, 10, 1, 9], nombre: "séptima con novena menor y trecena" },
    "7(#5/9)":     { i: [0, 4, 8, 10, 2], nombre: "séptima con quinta aumentada y novena" },
    "7(#11)":      { i: [0, 4, 7, 10, 6], nombre: "séptima con oncena aumentada" },
    // Arpegios de «El universo de los arpegios» (Ateneo Jazz) que no estaban
    "maj7(b5)":    { i: [0, 4, 6, 11], nombre: "séptima mayor con quinta bemol" },
    "maj9(#11)":   { i: [0, 4, 7, 11, 2, 6], nombre: "novena mayor con oncena aumentada" },
    "maj9(#11/13)": { i: [0, 4, 7, 11, 2, 6, 9], nombre: "novena mayor con oncena aumentada y trecena" },
    "aug(addb9)":  { i: [0, 4, 8, 1], nombre: "aumentado con novena menor" },
    "m11(b13)":    { i: [0, 3, 7, 10, 2, 5, 8], nombre: "menor oncena con trecena menor" },
    "m13":         { i: [0, 3, 7, 10, 2, 5, 9], nombre: "menor trecena" },
    "9(11/13)":    { i: [0, 4, 7, 10, 2, 5, 9], nombre: "novena con oncena y trecena" },
    "9(#11/13)":   { i: [0, 4, 7, 10, 2, 6, 9], nombre: "novena con oncena aumentada y trecena" },
    // Tríadas de los modos y otras (Formación de acordes)
    "(lyd)":       { i: [0, 6, 7], nombre: "tríada lidia" },
    "(phr)":       { i: [0, 1, 7], nombre: "tríada frigia" },
    "(loc)":       { i: [0, 1, 6], nombre: "tríada locria" },
    "(b5)":        { i: [0, 4, 6], nombre: "mayor con quinta bemol" },
    "(b6)":        { i: [0, 4, 7, 8], nombre: "mayor con sexta menor" },
    "m(b6)":       { i: [0, 3, 7, 8], nombre: "menor con sexta menor" },
    "3":           { i: [0, 4], nombre: "tercera mayor" },
    "m3":          { i: [0, 3], nombre: "tercera menor" },
    "m11":         { i: [0, 3, 7, 10, 2, 5], nombre: "menor oncena" }
};

// Cómo se escriben algunos tipos al mostrarlos (el nombre interno no cambia)
const VISTA_TIPO = { "dim": "º", "aug": "+", "dim7": "º7", "m7b5": "ø" };

// Formas alternativas de escribir el mismo tipo
const ALIAS_TIPO = {
    "M": "", "maj": "", "min": "m", "-": "m", "mi": "m",
    "º": "dim", "°": "dim", "o": "dim", "+": "aug", "#5": "aug",
    "º7": "dim7", "°7": "dim7", "o7": "dim7",
    "ø": "m7b5", "ø7": "m7b5", "m7(b5)": "m7b5", "m7-5": "m7b5", "-7b5": "m7b5",
    "M7": "maj7", "Maj7": "maj7", "7M": "maj7", "Δ": "maj7", "Δ7": "maj7",
    "m(maj7)": "mmaj7", "mM7": "mmaj7", "m7M": "mmaj7", "-maj7": "mmaj7",
    "-7": "m7", "min7": "m7", "-9": "m9",
    "sus": "sus4", "7sus": "7sus4", "6/9": "6add9", "69": "6add9",
    "(add9)": "add9", "2": "add9", "m(add9)": "madd9", "madd2": "madd9",
    "aug7": "7(#5)", "7+": "7(#5)", "7b5": "7(b5)", "7#5": "7(#5)", "7b9": "7(b9)", "7#9": "7(#9)",
    "7#11": "7(#11)", "maj7#11": "maj7(#11)", "m6": "m6",
    "∅": "m7b5", "augmaj7": "maj7(#5)", "+maj7": "maj7(#5)", "b5": "(b5)", "lyd": "(lyd)", "phr": "(phr)", "loc": "(loc)"
};

// Nombre del intervalo dentro de un acorde concreto (b3, 5, b7, 9, #11...)
function nombreIntervalo(semitonos, tipo) {
    const s = ((semitonos % 12) + 12) % 12;
    const f = TIPOS[tipo] ? TIPOS[tipo].i : [];
    const tieneSeptima = f.includes(10) || f.includes(11) || tipo === "dim7";
    const tieneTercera = f.includes(3) || f.includes(4);
    switch (s) {
        case 0: return "1";
        case 1: return tieneSeptima || tipo.includes("b9") ? "b9" : "b2";
        case 2: return tieneTercera || tieneSeptima ? "9" : "2";
        case 3: return f.includes(4) ? "#9" : "b3";
        case 4: return "3";
        case 5: return tieneSeptima && tieneTercera ? "11" : "4";
        case 6: return f.includes(7) ? (tieneSeptima || tieneTercera ? "#11" : "#4") : "b5";
        case 7: return "5";
        case 8: return f.includes(7) ? (tieneSeptima ? "b13" : "b6") : "#5";
        case 9: return tipo === "dim7" ? "bb7" : (tieneSeptima && (f.includes(2) || tipo.includes("13")) ? "13" : "6");
        case 10: return "b7";
        default: return "7";
    }
}

/* -----------------------------------------------------
   3. LEER UN CIFRADO
   ----------------------------------------------------- */
const RE_NOTA = "(Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b♯♭]*)";
const RE_CIFRADO = new RegExp("^\\s*" + RE_NOTA + "(.*?)(?:\\s*/\\s*" + RE_NOTA + ")?\\s*$", "i");

function leerNota(nombre, alteraciones = "") {
    let pc = BASE_NOTA[nombre.toLowerCase()];
    if (pc === undefined) return null;
    for (const a of alteraciones) pc += (a === "#" || a === "♯") ? 1 : -1;
    return ((pc % 12) + 12) % 12;
}

function normalizarTipo(t) {
    t = (t || "").trim().replace(/\s+/g, "").replace(/♯/g, "#").replace(/♭/g, "b");
    if (t in TIPOS) return t;
    if (t in ALIAS_TIPO) return ALIAS_TIPO[t];
    const minus = t.replace(/^min/, "m");
    if (minus in TIPOS) return minus;
    // "maj" -> mayúsculas/minúsculas indiferentes salvo M sola
    const bajo = t.toLowerCase();
    for (const k of Object.keys(TIPOS)) if (k.toLowerCase() === bajo && bajo !== "m") return k;
    return null;
}

// Devuelve { raiz, tipo, bajo, notacion } o null
const RE_CIFRADO_EN = new RegExp("^\\s*([A-G])([#b♯♭]*)(.*?)(?:\\s*/\\s*([A-G])([#b♯♭]*))?\\s*$");

function leerCifrado(texto) {
    return leerCifradoCon(RE_CIFRADO, texto) || leerCifradoCon(RE_CIFRADO_EN, texto);
}

function leerCifradoCon(expresion, texto) {
    const m = expresion.exec(texto || "");
    if (!m) return null;
    const raiz = leerNota(m[1], m[2]);
    const tipo = normalizarTipo(m[3]);
    if (raiz === null || tipo === null) return null;
    const bajo = m[4] ? leerNota(m[4], m[5]) : null;
    const notacion = /^[A-G]$/i.test(m[1]) && m[1].length === 1 ? "ingles" : "latino";
    const bemol = /[b♭]/.test(m[2]) ? true : (/[#♯]/.test(m[2]) ? false : null);
    const bajoBemol = m[5] ? (/[b♭]/.test(m[5]) ? true : (/[#♯]/.test(m[5]) ? false : null)) : null;
    return { raiz, tipo, bajo: bajo === raiz ? null : bajo, notacion, bemol, bajoBemol };
}

function escribirCifrado(acorde, notacion = "latino") {
    const r = nombreNota(acorde.raiz, notacion, acorde.bemol ?? null);
    const b = acorde.bajo !== null && acorde.bajo !== undefined ? "/" + nombreNota(acorde.bajo, notacion, acorde.bajoBemol ?? null) : "";
    return r + (VISTA_TIPO[acorde.tipo] ?? acorde.tipo) + b;
}

/* -----------------------------------------------------
   4. INSTRUMENTOS
   ----------------------------------------------------- */
const INSTRUMENTOS = {
    guitarra:   { nombre: "Guitarra",   afinacion: [40, 45, 50, 55, 59, 64] },               // Mi La Re Sol Si Mi
    guitarlele: { nombre: "Guitalele", afinacion: [45, 50, 55, 60, 64, 69], desdeGuitarra: 5 },  // La Re Sol Do Mi La
    ukelele:    { nombre: "Ukelele",    afinacion: [67, 60, 64, 69], desdeGuitarra: 5, cuerdas: [2, 3, 4, 5] }, // Sol Do Mi La
    // Ukelele transpositor: las mismas formas, pero con el nombre que tendrían en la guitarra
    // (como una guitarra sin las dos cuerdas graves: Re Sol Si Mi, con la 4ª aguda)
    ukelelet:   { nombre: "Ukelele transpositor", afinacion: [62, 55, 59, 64], desdeGuitarra: 0, cuerdas: [2, 3, 4, 5], transpositor: "ukelele" },
    bajo:       { nombre: "Bajo",       afinacion: [28, 33, 38, 43], soloNotas: true },
    // Cuerdas dobles (órdenes): cada orden cuenta como una cuerda. Sus acordes los calcula el motor.
    mandolina:  { nombre: "Mando/bouzuki", afinacion: [55, 62, 69, 76], calculado: true, caja: 7 },   // Sol Re La Mi (por quintas; el bouzuki, una octava más grave)
    bouzuki:    { nombre: "Bouzuki irlandés", afinacion: [43, 50, 57, 62], calculado: true, caja: 7 },   // Sol Re La Re (irlandés, GDAD)
    laud:       { nombre: "Laúd/bandurria", afinacion: [44, 49, 54, 59, 64, 69], calculado: true }   // Sol# Do# Fa# Si Mi La, por cuartas (la bandurria, una octava más aguda)                 // Mi La Re Sol (una octava por debajo de las 4 graves de la guitarra)
};

function notasDe(trastes, afinacion) {
    return trastes.map((t, c) => (t === null || t < 0) ? null : afinacion[c] + t);
}

/* -----------------------------------------------------
   5. LEER EL ARCHIVO DE DATOS
   Pasa el formato legible ("x 3 2 0 1 0", cuerdas 6 a 1)
   al formato interno (listas, cuerdas 0 a 5) y comprueba
   cada posición con la teoría.
   ----------------------------------------------------- */
function leerTrastes(texto) {
    return String(texto).trim().split(/\s+/).map(t => /^x$/i.test(t) ? -1 : Number(t));
}

function leerDedos(texto) {
    return texto ? String(texto).trim().split(/\s+/).map(d => /^\d$/.test(d) ? Number(d) : 0) : undefined;
}

// "3: 5-1" -> traste 3, de la 5ª a la 1ª
function leerCejilla(texto, nCuerdas = 6) {
    const m = /^\s*(\d+)\s*:\s*(\d)\s*-\s*(\d)\s*$/.exec(texto || "");
    if (!m) return undefined;
    const a = nCuerdas - Number(m[2]), b = nCuerdas - Number(m[3]);
    return { traste: Number(m[1]), desde: Math.min(a, b), hasta: Math.max(a, b) };
}

const SEMITONOS_GRADO = { "1": 0, "b9": 1, "9": 2, "b3": 3, "3": 4, "11": 5, "4": 5, "b5": 6, "5": 7, "#5": 8, "6": 9, "13": 9, "b7": 10, "7": 11 };

// Devuelve el motivo si la posición no cuadra con el acorde, o null
function comprobarPosicion(trastes, raiz, tipo, bajo = null, conTonica = true) {
    if (!TIPOS[tipo]) return "tipo de acorde desconocido";
    if (trastes.length !== 6 || trastes.some(t => Number.isNaN(t))) return "hay que poner 6 trastes";
    const afin = INSTRUMENTOS.guitarra.afinacion;
    const permitidas = new Set(TIPOS[tipo].i.map(i => (raiz + i) % 12));
    if (bajo !== null) permitidas.add(bajo);
    const notas = trastes.map((t, c) => t < 0 ? null : (afin[c] + t) % 12).filter(n => n !== null);
    const sobran = notas.filter(n => !permitidas.has(n));
    if (sobran.length) return "sobra " + [...new Set(sobran)].map(n => nombreNota(n)).join(", ");
    if (conTonica && tipo !== "5" && !notas.includes(raiz)) return "falta la tónica";
    return null;
}

let DATOS_PREPARADOS = null;

function datosGuitarra() {
    if (DATOS_PREPARADOS) return DATOS_PREPARADOS;
    const D = typeof ACORDES_GUITARRA !== "undefined" ? ACORDES_GUITARRA : { fijos: [], formas: [] };
    const afin = INSTRUMENTOS.guitarra.afinacion;
    const fijos = [], formas = [];

    (D.fijos || []).forEach((f, orden) => {
        const a = leerCifrado(f.acorde);
        if (!a) { console.warn("Acorde no reconocido en los datos:", f.acorde); return; }
        const trastes = leerTrastes(f.trastes);
        fijos.push({
            raiz: a.raiz, tipo: a.tipo, bajo: a.bajo, trastes, orden,
            dedos: leerDedos(f.dedos), cejilla: leerCejilla(f.cejilla),
            variante: f.nota, original: f,
            revisar: comprobarPosicion(trastes, a.raiz, a.tipo, a.bajo)
        });
    });

    (D.formas || []).forEach(f => {
        const tipo = normalizarTipo(f.tipo ?? "");
        const trastes = leerTrastes(f.trastes);
        const cuerda = 6 - Number(f.tonica);
        if (tipo === null || !(cuerda >= 0 && cuerda < 6) || trastes[cuerda] < 0) {
            console.warn("Forma mal escrita en los datos:", f);
            return;
        }
        // Con esLa, la nota de esa cuerda no es la tónica sino otro grado
        const traste = trastes[cuerda] - (SEMITONOS_GRADO[f.esLa] || 0);
        const raiz = ((afin[cuerda] + traste) % 12 + 12) % 12;
        formas.push({
            tipo, trastes, raiz: { cuerda, traste },
            dedos: leerDedos(f.dedos), cejilla: leerCejilla(f.cejilla),
            forma: f.forma, inversion: !!f.inversion, sinTonica: !!f.esLa, nota: f.nota,
            tonicaCuerda: Number(f.tonica), original: f,
            revisar: comprobarPosicion(trastes, raiz, tipo, null, !f.esLa)
        });
    });

    DATOS_PREPARADOS = { fijos, formas };
    return DATOS_PREPARADOS;
}

// Cuerdas que suenan, en numeración de guitarra ("6-5-4")
function juegoDeCuerdas(trastes) {
    const n = trastes.length;
    return trastes.map((t, c) => t >= 0 ? n - c : null).filter(x => x !== null).join("-");
}

// Estado del acorde según la nota más grave: 0 fundamental, 1ª, 2ª, 3ª inversión
function estadoInversion(trastes, afinacion, raiz, tipo) {
    const ns = trastes.map((t, c) => t < 0 ? null : afinacion[c] + t).filter(x => x !== null);
    if (!ns.length) return null;
    const grave = ((Math.min(...ns) - raiz) % 12 + 12) % 12;
    const f = TIPOS[tipo].i;
    if (grave === 0) return 0;
    if (grave === 3 || grave === 4 || ((grave === 2 || grave === 5) && !f.includes(3) && !f.includes(4))) return 1;
    if (grave === 6 || grave === 7 || grave === 8) return 2;
    if (grave === 9 && tipo === "dim7") return 3;
    if (grave === 10 || grave === 11) return 3;
    return null;
}

/* -----------------------------------------------------
   6. BUSCAR POSICIONES
   ----------------------------------------------------- */
const TRASTE_MAXIMO = 12;

function minTraste(trastes) {
    const pis = trastes.filter(t => t > 0);
    return pis.length ? Math.min(...pis) : 0;
}

// Lleva una forma móvil a la tónica pedida (en guitarra)
function transportarForma(forma, raiz) {
    const afin = INSTRUMENTOS.guitarra.afinacion;
    const pcForma = (afin[forma.raiz.cuerda] + forma.raiz.traste) % 12;
    let d = ((raiz - pcForma) % 12 + 12) % 12;
    const usaAire = forma.trastes.some(t => t === 0);
    if (usaAire && d !== 0) return null;          // una forma con cuerdas al aire no se mueve
    if (!usaAire && minTraste(forma.trastes) + d < 1) d += 12;
    while (!usaAire && minTraste(forma.trastes) + d > 12) d -= 12;
    const trastes = forma.trastes.map(t => t < 0 ? -1 : t + d);
    if (trastes.some(t => t > 17)) return null;
    const cejilla = forma.cejilla ? { ...forma.cejilla, traste: forma.cejilla.traste + d } : undefined;
    return { trastes, dedos: forma.dedos, cejilla };
}

// Dedos aproximados para posiciones sin digitación: del traste más bajo al
// más alto; si no llegan los cuatro dedos, el 1 hace cejilla en el traste más bajo
// Reparte los dedos como lo haría una mano: cada dedo en un solo traste (varias cuerdas solo si es
// una cejilla: mismo traste y cuerdas seguidas, todas pisadas), a traste más alto dedo más alto, y
// de todas las formas posibles la más natural (la que menos abre o aprieta la mano).
// Si no hay manera con cuatro dedos, devuelve imposible: true.
function asignarDedos(trastes) {
    const notas = trastes.map((t, c) => ({ t, c })).filter(x => x.t > 0)
        .sort((a, b) => a.t - b.t || a.c - b.c);
    const dedos = trastes.map(() => 0);
    if (!notas.length) return { dedos };
    const minimo = notas[0].t;
    let mejor = null, mejorCoste = Infinity;
    const asig = new Array(notas.length);
    const cabeEnCejilla = (a, b, t) => {        // cuerdas a..b, todas pisadas en el traste t o más arriba
        const [i, j] = a < b ? [a, b] : [b, a];
        for (let c = i; c <= j; c++) if (!(trastes[c] >= t)) return false;
        return true;
    };
    (function rec(k) {
        if (k === notas.length) {
            // una cejilla tapa todo lo que hay debajo en su traste: esas cuerdas van con el mismo dedo
            for (let i = 0; i < notas.length; i++) for (let j = i + 1; j < notas.length; j++) {
                if (asig[i] !== asig[j]) continue;
                const [c1, c2] = notas[i].c < notas[j].c ? [notas[i].c, notas[j].c] : [notas[j].c, notas[i].c];
                if (notas.some((x, m) => x.t === notas[i].t && x.c > c1 && x.c < c2 && asig[m] !== asig[i])) return;
            }
            // coste: diferencia entre lo que separan los dedos y lo que separan los trastes
            let coste = (asig[0] - 1) * 2;     // mejor el índice en el traste más bajo
            const hayMasArriba = notas.some(x => x.t > minimo);
            for (let i = 1; i < notas.length; i++) {
                const dt = notas[i].t - notas[i - 1].t, dd = asig[i] - asig[i - 1];
                if (dt > 0) coste += Math.abs(dd - dt) + (dd > dt ? 0.5 : 0);
                // mismo traste: en el más bajo, si hay notas más arriba, mejor cejilla con el índice
                else if (notas[i].t === minimo && hayMasArriba) coste += dd === 0 && asig[i] === 1 ? 0 : 0.8;
                else coste += dd === 0 ? 0.6 : 0.2;
            }
            if (coste < mejorCoste) { mejorCoste = coste; mejor = asig.slice(); }
            return;
        }
        const nota = notas[k];
        for (let d = 1; d <= 4; d++) {
            let vale = true;
            for (let i = 0; i < k && vale; i++) {
                const otra = notas[i];
                if (asig[i] === d) {
                    // el mismo dedo: solo como cejilla (mismo traste, cuerdas seguidas pisadas)
                    if (otra.t !== nota.t || !cabeEnCejilla(otra.c, nota.c, nota.t)) vale = false;
                } else if (otra.t < nota.t && asig[i] > d) vale = false;      // a traste más alto, dedo más alto
            }
            if (!vale) continue;
            asig[k] = d;
            rec(k + 1);
        }
    })(0);
    if (!mejor) return { dedos: trastes.map(t => (t > 0 ? 1 : 0)), imposible: true };
    notas.forEach((x, i) => { dedos[x.c] = mejor[i]; });
    // cejilla: el índice en varias cuerdas del traste más bajo
    const conIndice = notas.filter((x, i) => mejor[i] === 1 && x.t === minimo);
    const cejilla = conIndice.length >= 2
        ? { traste: minimo, desde: Math.min(...conIndice.map(x => x.c)), hasta: Math.max(...conIndice.map(x => x.c)) }
        : undefined;
    return { dedos, cejilla };
}

function bajoDe(trastes, afinacion) {
    const ns = notasDe(trastes, afinacion).filter(n => n !== null);
    return ns.length ? Math.min(...ns) % 12 : null;
}

// Posiciones de guitarra para (raiz, tipo)
// Nombre de una forma con cejilla en las dos notaciones: { lat: "Mimcej2", en: "Emcej2" }
function nombreConCejilla(raiz, tipo, k, bajo = null) {
    const a = { raiz, tipo, bajo };
    return { lat: escribirCifrado(a, "latino") + "cej" + k, en: escribirCifrado(a, "ingles") + "cej" + k };
}

// "Acej3", "D7cej5", "D/F#cej3" (como en los apuntes) -> las dos notaciones
function leerNombreCejilla(texto) {
    const m = /^(.+?)cej(\d+)$/.exec(texto || "");
    if (!m) return null;
    const a = leerCifrado(m[1]);
    return a ? nombreConCejilla(a.raiz, a.tipo, Number(m[2]), a.bajo) : null;
}

// Letra CAGED en las dos notaciones: "D/C" -> { lat: "Re/Do", en: "D/C" }
function nombreLetraCaged(letra) {
    return { lat: letra.split("/").map(l => nombreNota(leerNota(l), "latino")).join("/"), en: letra };
}

// Si un acorde fijo es una forma abierta subida con cejilla (F = Ecej1), su nombre
function nombreCejilla(f, D) {
    if (f.trastes.some(t => t === 0)) return null;
    for (const o of D.fijos) {
        if (o.tipo !== f.tipo || o.bajo !== null || !o.trastes.some(t => t === 0)) continue;
        const k = ((f.raiz - o.raiz) % 12 + 12) % 12;
        if (k && o.trastes.every((t, c) => (t < 0 && f.trastes[c] < 0) || (t >= 0 && f.trastes[c] === t + k))) {
            return nombreConCejilla(o.raiz, o.tipo, k);
        }
    }
    return null;
}

// Formas CAGED de Rítmica II: dónde cae la tónica en el acorde abierto de cada letra
const TONICA_CAGED = { E: [0, 0], A: [1, 0], D: [2, 0], C: [1, 3], G: [0, 3] }; // [cuerda, traste]

function nombreCaged(forma, tipo, trastes, raizCuerdaTraste) {
    const letra = (forma || "").split("/")[0];
    const ref = TONICA_CAGED[letra];
    if (!ref || ref[0] !== raizCuerdaTraste.cuerda) return null;
    const k = raizCuerdaTraste.traste - ref[1];
    if (k < 1) return null;
    return nombreConCejilla(leerNota(letra), tipo, k);
}

function posicionesGuitarra(raiz, tipo, bajo = null) {
    const res = [];
    const D = datosGuitarra();

    D.fijos.forEach(f => {
        // "C/G" solo aparece si se pide C con bajo
        if (f.raiz === raiz && f.tipo === tipo && (f.bajo === null || f.bajo === bajo)) {
            const cej = leerNombreCejilla(f.variante) || (f.variante ? null : nombreCejilla(f, D));
            res.push({
                trastes: f.trastes, dedos: f.dedos, cejilla: f.cejilla,
                titulo: cej || f.variante || null,
                detalle: f.bajo !== null ? "bajo en " + nombreNota(f.bajo) : "",
                revisar: f.revisar, fijo: true, orden: f.orden, grupo: "principal"
            });
        }
    });
    // Acordes abiertos subidos con cejilla, con el nombre de siempre:
    // Fa#m = forma de Mim con cejilla en el 2 = "Emcej2"
    D.fijos.forEach(f => {
        if (f.tipo !== tipo || f.bajo !== null) return;
        const abiertas = f.trastes.map((t, c) => t === 0 ? c : -1).filter(c => c >= 0);
        if (!abiertas.length) return;                       // no es una forma abierta
        const k = ((raiz - f.raiz) % 12 + 12) % 12;
        if (k === 0) return;                                // es el propio acorde abierto
        if (f.trastes.some(t => t + k > 15)) return;
        const trastes = f.trastes.map(t => t < 0 ? -1 : t + k);
        // Dedos: los de la forma abierta, uno más; la cejilla con el 1.
        // Si la forma ya usa el meñique, se calculan aproximados.
        // Solo formas que pisan como mucho 3 notas: el índice queda para la cejilla
        const pisadas = f.trastes.map((t, c) => ({ t, c })).filter(x => x.t > 0);
        if (pisadas.length > 3) return;
        const cinco = !f.dedos || Math.max(...f.dedos) >= 4;
        const orden = pisadas.slice().sort((a, b) => a.t - b.t || a.c - b.c).map(x => x.c);
        const dedos = f.trastes.map((t, c) => t < 0 ? 0 : t === 0 ? 1
            : (cinco ? 2 + orden.indexOf(c) : f.dedos[c] + 1));
        const cejilla = abiertas.length > 1
            ? { traste: k, desde: Math.min(...abiertas), hasta: Math.max(...abiertas) }
            : undefined;
        res.push({
            trastes, dedos, cejilla, revisar: f.revisar,
            titulo: nombreConCejilla(f.raiz, f.tipo, k),
            detalle: /^versión/.test(f.variante || "") ? "desde la " + f.variante : "",
            grupo: "cejilla", formaAbierta: f.orden
        });
    });

    D.formas.forEach(f => {
        if (f.tipo !== tipo) return;
        const t = transportarForma(f, raiz);
        if (!t) return;
        const aprox = t.dedos ? null : asignarDedos(t.trastes);
        const desplazamiento = t.trastes.find(x => x >= 0) - f.trastes.find(x => x >= 0);
        const caged = f.inversion ? null
            : nombreCaged(f.forma, tipo, t.trastes, { cuerda: f.raiz.cuerda, traste: f.raiz.traste + desplazamiento });
        const formaDe = f.forma ? { prefijo: "forma de ", ...nombreLetraCaged(f.forma) } : null;
        const cuerdas = t.trastes.filter(x => x >= 0).length;
        res.push({
            // si la forma de los apuntes no trae dedos y no se puede con cuatro, va sin números de dedo
            trastes: t.trastes, dedos: t.dedos || (aprox.imposible ? t.trastes.map(() => 0) : aprox.dedos), cejilla: t.cejilla || (aprox && !aprox.imposible && aprox.cejilla),
            dedosAprox: !!aprox, revisar: f.revisar, sinTonica: f.sinTonica,
            titulo: f.inversion ? formaDe : (caged || formaDe || f.nota || null),
            detalle: f.inversion
                ? "cuerdas " + juegoDeCuerdas(t.trastes)
                : ["tónica en " + f.tonicaCuerda + "ª", f.sinTonica ? "sin tónica" : null].filter(Boolean).join(" · "),
            grupo: f.inversion ? (cuerdas === 3 ? "triada" : "inversion") : "movil"
        });
    });

    // Quitar repetidos (misma digitación)
    const vistos = new Set();
    return res.filter(p => {
        const k = p.trastes.join(",");
        if (vistos.has(k)) return false;
        vistos.add(k);
        return true;
    });
}

// Notas imprescindibles para reconocer el acorde con solo 4 cuerdas:
// la quinta justa sobra, y si aún no caben, la novena natural
function notasEsenciales(tipo) {
    const f = TIPOS[tipo].i;
    if (tipo === "5") return f;
    let e = f.filter(i => i !== 7);
    if (e.length > 4) e = e.filter((i, k) => i !== 2 || k === e.length - 1);
    if (e.length > 4) e = e.filter((i, k) => i !== 5 || k === e.length - 1);
    return e;
}

// Generador de respaldo: busca digitaciones cómodas (máximo 4 trastes
// de apertura) que contengan las notas esenciales del acorde
function generarPosiciones(acorde, afinacion, maximo = 6, minimoNotas = 4) {
    const muchas = afinacion.length > 4;   // en guitarra se pueden apagar cuerdas graves
    const f = TIPOS[acorde.tipo].i;
    const permitidas = new Set(f.map(i => (acorde.raiz + i) % 12));
    const conBajo = acorde.bajo !== null && acorde.bajo !== undefined;
    if (conBajo) permitidas.add(acorde.bajo);
    const esenciales = notasEsenciales(acorde.tipo).map(i => (acorde.raiz + i) % 12);
    if (conBajo && !esenciales.includes(acorde.bajo)) esenciales.push(acorde.bajo);
    const n = afinacion.length;
    const res = [];
    for (let inicio = 0; inicio <= 10; inicio++) {
        const opciones = afinacion.map(a => {
            const o = [];
            if (muchas) o.push(-1);
            if (inicio <= 1) o.push(0);
            for (let t = Math.max(1, inicio); t < inicio + 4 && t <= TRASTE_MAXIMO; t++) o.push(t);
            return o.filter(t => t < 0 || permitidas.has((a + t) % 12));   // apagar la cuerda siempre vale
        });
        if (opciones.some(o => o.length === 0)) continue;
        const actual = new Array(n);
        (function rec(c) {
            if (c === n) {
                const suenan = actual.map((t, i) => t < 0 ? null : afinacion[i] + t).filter(x => x !== null);
                const ns = suenan.map(x => x % 12);
                if (!esenciales.every(e => ns.includes(e))) return;
                if (muchas) {
                    // solo se apagan cuerdas graves, suenan al menos 4 y el bajo es la tónica
                    const primera = actual.findIndex(t => t >= 0);
                    if (suenan.length < minimoNotas) return;
                    if (minimoNotas >= 4) { if (actual.slice(primera).some(t => t < 0)) return; }
                    else {
                        // en tres cuerdas: un bloque de cuerdas seguidas, sin huecos
                        const ultima = actual.length - 1 - [...actual].reverse().findIndex(t => t >= 0);
                        if (actual.slice(primera, ultima + 1).some(t => t < 0)) return;
                    }
                    if (ns[0] !== (conBajo ? acorde.bajo : acorde.raiz)) return;
                } else if (conBajo && Math.min(...suenan) % 12 !== acorde.bajo) return;   // ukelele: la nota más grave
                const pis = actual.filter(t => t > 0);
                if (muchas && pis.length > 4 && new Set(pis).size === pis.length) return;
                if (pis.length && Math.max(...pis) - Math.min(...pis) > 3) return;
                const dedosUsados = new Set(actual.filter(t => t > 0)).size + Math.max(0, pis.length - new Set(pis).size - 1);
                const coste = (pis.length ? Math.min(...pis) : 0) * 2 + pis.length + (dedosUsados > 4 ? 20 : 0);
                res.push({ trastes: actual.slice(), coste });
                return;
            }
            for (const t of opciones[c]) { actual[c] = t; rec(c + 1); }
        })(0);
    }
    const vistos = new Set();
    return res.sort((a, b) => a.coste - b.coste)
        .filter(p => { const k = p.trastes.join(","); if (vistos.has(k)) return false; vistos.add(k); return true; })
        .map(p => ({ trastes: p.trastes, ...asignarDedos(p.trastes), dedosAprox: true, generado: true, grupo: "calculada", titulo: null, detalle: "" }))
        .filter(p => !p.imposible)
        .slice(0, maximo);
}

// Acordes en el bajo: la nota más grave es la del bajo del acorde (la fundamental
// o la de después de la barra), sin cuerdas apagadas entre las que suenan,
// y con las notas que definen el acorde (si son 3 o más, al menos 3 notas)
function posicionesBajo(acorde, maximo = 10, apertura = 3) {
    const afinacion = INSTRUMENTOS.bajo.afinacion;
    const f = TIPOS[acorde.tipo].i;
    const conBajo = acorde.bajo !== null && acorde.bajo !== undefined;
    const notaGrave = conBajo ? acorde.bajo : acorde.raiz;
    const permitidas = new Set(f.map(i => (acorde.raiz + i) % 12));
    permitidas.add(notaGrave);
    const esenciales = notasEsenciales(acorde.tipo).map(i => (acorde.raiz + i) % 12);
    if (!esenciales.includes(notaGrave)) esenciales.push(notaGrave);
    const minimo = Math.min(3, new Set(f).size + (conBajo && !f.includes(((acorde.bajo - acorde.raiz) % 12 + 12) % 12) ? 1 : 0));
    const res = [];
    for (let inicio = 0; inicio <= 10; inicio++) {
        const opciones = afinacion.map(a => {
            const o = [-1];
            if (inicio <= 1) o.push(0);
            for (let t = Math.max(1, inicio); t <= inicio + apertura && t <= TRASTE_MAXIMO; t++) o.push(t);
            return o.filter(t => t < 0 || permitidas.has((a + t) % 12));
        });
        const actual = new Array(afinacion.length);
        (function rec(c) {
            if (c === afinacion.length) {
                const idx = actual.map((t, i) => t >= 0 ? i : -1).filter(i => i >= 0);
                if (idx.length < minimo || idx.length < 2) return;
                if (idx[idx.length - 1] - idx[0] + 1 !== idx.length) return;          // sin huecos
                const suenan = idx.map(i => afinacion[i] + actual[i]);
                const ns = suenan.map(x => x % 12);
                if (ns[0] !== notaGrave || Math.min(...suenan) !== suenan[0]) return;
                if (!esenciales.every(e => ns.includes(e))) return;
                const pis = actual.filter(t => t > 0);
                if (pis.length && Math.max(...pis) - Math.min(...pis) > apertura) return;
                const coste = (pis.length ? Math.min(...pis) : 0) * 1.5 + pis.length - idx.length * 0.5;
                res.push({ trastes: actual.slice(), coste });
                return;
            }
            for (const t of opciones[c]) { actual[c] = t; rec(c + 1); }
        })(0);
    }
    const vistos = new Set();
    return res.sort((a, b) => a.coste - b.coste)
        .filter(p => { const k = p.trastes.join(","); if (vistos.has(k)) return false; vistos.add(k); return true; })
        .map(p => ({ trastes: p.trastes, ...asignarDedos(p.trastes), dedosAprox: true, generado: true, grupo: "bajo", titulo: null, detalle: "" }))
        .filter(p => !p.imposible)
        .slice(0, maximo)
        .sort((a, b) => minTraste(a.trastes) - minTraste(b.trastes));
}

function formaDeGuitarra(raiz, tipo) {
    const a = { raiz, tipo, bajo: null };
    return { lat: escribirCifrado(a, "latino"), en: escribirCifrado(a, "ingles") };
}

function posiciones(acorde, instrumento = "guitarra") {
    if (INSTRUMENTOS[instrumento] && INSTRUMENTOS[instrumento].calculado) {
        // Mandolina y bouzuki: las posiciones más cómodas cerca de la cejuela, con todas las cuerdas
        return generarPosiciones(acorde, INSTRUMENTOS[instrumento].afinacion, 10)
            .sort((a, b) => minTraste(a.trastes) - minTraste(b.trastes))
            .map(p => ({ ...p, grupo: "instrumento" }));
    }
    if (instrumento === "bajo") {
        const lista = posicionesBajo(acorde);
        return lista.length ? lista : posicionesBajo(acorde, 10, 4);   // si no sale nada, la mano un traste más abierta
    }
    const inst = INSTRUMENTOS[instrumento];
    const desplazamiento = inst.desdeGuitarra || 0;
    const raizGuitarra = ((acorde.raiz - desplazamiento) % 12 + 12) % 12;
    const bajoGuitarra = acorde.bajo === null || acorde.bajo === undefined ? null : ((acorde.bajo - desplazamiento) % 12 + 12) % 12;
    let lista = posicionesGuitarra(raizGuitarra, acorde.tipo, bajoGuitarra);

    if (instrumento === "guitarlele") {
        lista = lista.map(p => ({ ...p, formaGuitarra: formaDeGuitarra(raizGuitarra, acorde.tipo) }));
    }

    if (inst.cuerdas) {                       // ukelele (y ukelele transpositor): las 4 cuerdas agudas de la guitarra
        const f = TIPOS[acorde.tipo].i;
        const permitidas = new Set(f.map(i => (acorde.raiz + i) % 12));
        const esenciales = notasEsenciales(acorde.tipo).map(i => (acorde.raiz + i) % 12);
        const uke = [];
        const vistos = new Set();
        lista.forEach(p => {
            const t = inst.cuerdas.map(c => p.trastes[c]);
            if (t.some(x => x === null || x === undefined || x < 0)) return;
            const ns = notasDe(t, inst.afinacion).map(n => n % 12);
            if (!ns.every(n => permitidas.has(n))) return;
            if (!esenciales.every(n => ns.includes(n))) return;
            const k = t.join(",");
            if (vistos.has(k)) return;
            vistos.add(k);
            const { dedos, cejilla, imposible } = asignarDedos(t);
            if (imposible) return;
            uke.push({ ...p, trastes: t, dedos, cejilla, derivado: true, titulo: null, detalle: "", dedosAprox: true,
                formaGuitarra: formaDeGuitarra(raizGuitarra, acorde.tipo) });
        });
        // Se completa con posiciones calculadas si hay pocas
        if (uke.length < 4) {
            generarPosiciones(acorde, inst.afinacion).forEach(p => {
                const k = p.trastes.join(",");
                if (!vistos.has(k)) { vistos.add(k); uke.push(p); }
            });
        }
        lista = uke;
    }

    // Acorde con bajo: primero las posiciones que ya tienen ese bajo
    if (acorde.bajo !== null && acorde.bajo !== undefined) {
        const con = lista.filter(p => bajoDe(p.trastes, inst.afinacion) === acorde.bajo);
        const vistas = new Set(con.map(p => p.trastes.join(",")));
        const generadas = generarPosiciones(acorde, inst.afinacion).filter(p => !vistas.has(p.trastes.join(",")));
        lista = con.length || generadas.length ? [...con, ...generadas] : lista.map(p => ({ ...p, faltaBajo: true }));
    }

    // Orden: acordes con nombre propio primero, luego por posición en el mástil
    // Nada por encima del traste 12
    lista = lista.filter(p => Math.max(...p.trastes) <= TRASTE_MAXIMO);

    // Si no queda ninguna, se calculan (por debajo del traste 12)
    if (!lista.length && !inst.cuerdas) lista = generarPosiciones(acorde, inst.afinacion);
    // Último recurso (tríadas con notas muy juntas, como la lidia o la frigia): en tres cuerdas
    if (!lista.length && !inst.cuerdas) lista = generarPosiciones(acorde, inst.afinacion, 6, 3);

    lista = lista.map(p => ({ ...p, estado: estadoInversion(p.trastes, inst.afinacion, acorde.raiz, acorde.tipo) }));

    const ORDEN = { principal: 0, cejilla: 1, movil: 2, triada: 3, inversion: 4, calculada: 5 };
    const grupo = p => ORDEN[p.grupo] ?? 1;
    // Con bajo: primero las posturas más cómodas (más cerca de la cejuela)
    if (acorde.bajo !== null && acorde.bajo !== undefined && !lista.some(p => p.faltaBajo)) {
        const alto = p => Math.max(0, ...p.trastes);
        return lista.sort((a, b) => (a.fijo && !b.fijo ? -1 : b.fijo && !a.fijo ? 1 : 0)
            || alto(a) - alto(b) || minTraste(a.trastes) - minTraste(b.trastes));
    }
    return lista.sort((a, b) => grupo(a) - grupo(b)
        || (a.fijo && b.fijo ? a.orden - b.orden : minTraste(a.trastes) - minTraste(b.trastes))
        || (a.formaAbierta ?? 0) - (b.formaAbierta ?? 0));
}

function tiposDisponibles() {
    const D = datosGuitarra();
    return new Set([...D.fijos, ...D.formas].map(x => x.tipo));
}

/* ----- js/diagrama.js ----- */
/* =====================================================
   diagrama.js
   Dibuja una posición de acorde como SVG.
   Los colores salen de colores.css / portada.css.
   Requiere motor-acordes.js (nombreIntervalo, INSTRUMENTOS).
   ===================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(nombre, atributos, texto) {
    const nodo = document.createElementNS(SVG_NS, nombre);
    for (const [k, v] of Object.entries(atributos)) nodo.setAttribute(k, v);
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

/* posicion: { trastes, dedos?, cejilla? }
   opciones: { instrumento, raiz (pc), tipo, modo: "dedos" | "intervalos",
               desdeCejuela (empieza siempre en la cejuela si cabe), sinMudas (sin las ×) } */
function dibujarDiagrama(posicion, opciones) {
    const inst = INSTRUMENTOS[opciones.instrumento || "guitarra"];
    const afinacion = inst.afinacion;
    const n = afinacion.length;
    const trastes = posicion.trastes;
    const pisados = trastes.filter(t => t > 0);
    const maxT = pisados.length ? Math.max(...pisados) : 0;
    const minT = pisados.length ? Math.min(...pisados) : 0;

    // Ventana de trastes: desde la cejuela si cabe, si no desde el traste más bajo
    const filas = Math.max(5, maxT - minT + 1);
    // Con cejilla, el diagrama empieza en su traste (como en los apuntes: "2fr")
    const cejillaAlta = posicion.cejilla && posicion.cejilla.traste > 1;
    // Sin cuerdas al aire y a partir del traste 3, tampoco hace falta la cejuela
    const alAire = trastes.some(t => t === 0);
    const inicio = (maxT <= 5 && !cejillaAlta && (alAire || minT <= 2 || opciones.desdeCejuela)) ? 1 : minT;
    const conCejuela = inicio === 1;

    const sep = 24, alto = 26, mx = 22, my = 40;
    const ancho = mx + sep * (n - 1) + 38;   // a la derecha cabe el número de traste
    const total = my + alto * filas + 20;
    const svg = svgEl("svg", { viewBox: `0 0 ${ancho} ${total}`, class: "diagrama", role: "img" });

    // Cejuela o número de traste
    if (conCejuela) {
        svg.appendChild(svgEl("rect", { x: mx - 1, y: my - 5, width: sep * (n - 1) + 2, height: 5, class: "cejuela" }));
    } else {
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my, y2: my, class: "traste" }));
        svg.appendChild(svgEl("text", { x: mx + sep * (n - 1) + 13, y: my + alto / 2 + 4, class: "num-traste" }, inicio + "fr"));
    }
    for (let t = 1; t <= filas; t++) {
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my + t * alto, y2: my + t * alto, class: "traste" }));
    }
    for (let c = 0; c < n; c++) {
        svg.appendChild(svgEl("line", { x1: mx + c * sep, x2: mx + c * sep, y1: my, y2: my + filas * alto, class: "cuerda" }));
    }

    // Cejilla
    const ce = posicion.cejilla;
    const modo = opciones.modo || "dedos";
    if (ce && ce.traste >= inicio && ce.hasta < n) {
        const y = my + (ce.traste - inicio + 0.5) * alto;
        svg.appendChild(svgEl("rect", {
            x: mx + ce.desde * sep - 9, y: y - 9,
            width: (ce.hasta - ce.desde) * sep + 18, height: 18, rx: 9, class: "cejilla"
        }));
    }

    trastes.forEach((t, c) => {
        const x = mx + c * sep;
        if (t === null || t === undefined || t < 0) {
            if (!opciones.sinMudas) svg.appendChild(svgEl("text", { x, y: my - 12, class: "marca" }, "×"));
            return;
        }
        const semitonos = afinacion[c] + t - opciones.raiz;
        const intervalo = opciones.etiquetaIntervalo ? opciones.etiquetaIntervalo(semitonos) : nombreIntervalo(semitonos, opciones.tipo);
        const esRaiz = ((semitonos % 12) + 12) % 12 === 0;

        if (t === 0) {
            svg.appendChild(svgEl("circle", { cx: x, cy: my - 16, r: 6, class: "aire" + (esRaiz ? " raiz" : "") }));
            if (modo === "intervalos") svg.appendChild(svgEl("text", { x, y: my - 26, class: "etiqueta-aire" }, intervalo));
            return;
        }
        const y = my + (t - inicio + 0.5) * alto;
        const dedo = posicion.dedos ? posicion.dedos[c] : 0;
        const bajoCejilla = ce && ce.traste === t && c >= ce.desde && c <= ce.hasta && dedo === 1;
        if (bajoCejilla && modo === "dedos" && !esRaiz) return; // la cejilla ya lo dibuja
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 10, class: "punto" + (esRaiz ? " raiz" : "") }));
        const etiqueta = modo === "intervalos" ? intervalo : (dedo || "");
        const largo = String(etiqueta).length;
        if (etiqueta !== "") svg.appendChild(svgEl("text", { x, y: y + (largo > 2 ? 4 : 5), class: "etiqueta" + (largo > 2 ? " larga" : (largo > 1 ? " media" : "")) }, etiqueta));
    });

    return svg;
}

/* Diagrama de notas sueltas (varias por cuerda), para el bajo: arpegios y líneas.
   notas: [{ c (índice de cuerda, 0 = la más grave), t (traste), dedo? }]
   opciones: { instrumento, raiz, tipo, modo: "dedos" | "intervalos" } */
function dibujarDiagramaNotas(notas, opciones) {
    const inst = INSTRUMENTOS[opciones.instrumento || "bajo"];
    const afinacion = inst.afinacion;
    const n = afinacion.length;
    const pisados = notas.filter(x => x.t > 0).map(x => x.t);
    const maxT = pisados.length ? Math.max(...pisados) : 0;
    const minT = pisados.length ? Math.min(...pisados) : 0;
    const inicio = maxT <= 5 ? 1 : minT;
    const filas = Math.max(5, maxT - inicio + 1);
    const conCejuela = inicio === 1;
    const modo = opciones.modo || "dedos";

    const sep = 24, alto = 26, mx = 22, my = 40;
    const ancho = mx + sep * (n - 1) + 38;
    const total = my + alto * filas + 20;
    const svg = svgEl("svg", { viewBox: `0 0 ${ancho} ${total}`, class: "diagrama", role: "img" });
    if (conCejuela) {
        svg.appendChild(svgEl("rect", { x: mx - 1, y: my - 5, width: sep * (n - 1) + 2, height: 5, class: "cejuela" }));
    } else {
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my, y2: my, class: "traste" }));
        svg.appendChild(svgEl("text", { x: mx + sep * (n - 1) + 13, y: my + alto / 2 + 4, class: "num-traste" }, inicio + "fr"));
    }
    for (let t = 1; t <= filas; t++)
        svg.appendChild(svgEl("line", { x1: mx, x2: mx + sep * (n - 1), y1: my + t * alto, y2: my + t * alto, class: "traste" }));
    for (let c = 0; c < n; c++)
        svg.appendChild(svgEl("line", { x1: mx + c * sep, x2: mx + c * sep, y1: my, y2: my + filas * alto, class: "cuerda" }));

    notas.forEach(({ c, t, dedo, gris, extra, suave }) => {
        const x = mx + c * sep;
        // nota cercana que no se toca en esta forma: círculo gris, sin número
        if (gris) {
            if (t > 0) svg.appendChild(svgEl("circle", { cx: x, cy: my + (t - inicio + 0.5) * alto, r: 9, class: "punto gris" }));
            return;
        }
        const semitonos = afinacion[c] + t - opciones.raiz;
        const intervalo = opciones.etiquetaIntervalo ? opciones.etiquetaIntervalo(semitonos) : nombreIntervalo(semitonos, opciones.tipo);
        const esRaiz = ((semitonos % 12) + 12) % 12 === 0;
        // opciones.relativa: semitonos (desde la raíz) de una segunda nota que se marca aparte (la tónica del relativo)
        const esRel = !esRaiz && opciones.relativa !== undefined && ((semitonos % 12) + 12) % 12 === opciones.relativa;
        if (t === 0) {
            svg.appendChild(svgEl("circle", { cx: x, cy: my - 16, r: 6, class: "aire" + (esRaiz ? " raiz" : esRel ? " relativa" : "") + (extra ? " extra" : "") }));
            if (modo === "intervalos") svg.appendChild(svgEl("text", { x, y: my - 26, class: "etiqueta-aire" }, intervalo));
            return;
        }
        const y = my + (t - inicio + 0.5) * alto;
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 10, class: "punto" + (esRaiz ? " raiz" : esRel ? " relativa" : "") + (extra ? " extra" : "") + (suave ? " suave" : "") }));
        const etiqueta = modo === "intervalos" ? intervalo : (dedo || "");
        const largo = String(etiqueta).length;
        if (etiqueta !== "") svg.appendChild(svgEl("text", { x, y: y + (largo > 2 ? 4 : 5), class: "etiqueta" + (largo > 2 ? " larga" : (largo > 1 ? " media" : "")) }, etiqueta));
    });
    return svg;
}

/* ----- js/sonido.js ----- */
/* =====================================================
   sonido.js
   Suena un acorde rasgueado con una cuerda pulsada
   sintética (algoritmo de Karplus-Strong). Sin muestras.
   ===================================================== */

let contextoAudio = null;

function cuerdaPulsada(ctx, frecuencia, duracion = 2.2, brillo = 0.996) {
    const sr = ctx.sampleRate;
    const largo = Math.floor(sr * duracion);
    const buffer = ctx.createBuffer(1, largo, sr);
    const datos = buffer.getChannelData(0);
    const periodo = Math.max(2, Math.round(sr / frecuencia));
    const ruido = new Float32Array(periodo).map(() => Math.random() * 2 - 1);
    for (let i = 0; i < largo; i++) {
        const k = i % periodo;
        const siguiente = ruido[(k + 1) % periodo];
        const v = ruido[k];
        datos[i] = v;
        ruido[k] = brillo * 0.5 * (v + siguiente);
    }
    return buffer;
}

// notasMidi: lista de números MIDI, de grave a agudo; volumen: 1 normal (más para un acento)
function tocarNotas(notasMidi, separacion = 0.035, volumen = 1) {
    try {
        contextoAudio = contextoAudio || new (window.AudioContext || window.webkitAudioContext)();
        if (contextoAudio.state === "suspended") contextoAudio.resume();
        const ahora = contextoAudio.currentTime + 0.02;
        const salida = contextoAudio.createGain();
        salida.gain.value = volumen * 0.9 / Math.sqrt(Math.max(1, notasMidi.length));
        salida.connect(contextoAudio.destination);
        notasMidi.forEach((m, i) => {
            const f = 440 * Math.pow(2, (m - 69) / 12);
            const src = contextoAudio.createBufferSource();
            src.buffer = cuerdaPulsada(contextoAudio, f);
            src.connect(salida);
            src.start(ahora + i * separacion);
        });
    } catch (e) {
        /* Sin Web Audio: no suena */
    }
}

function tocarPosicion(posicion, instrumento) {
    const afin = INSTRUMENTOS[instrumento].afinacion;
    const notas = posicion.trastes
        .map((t, c) => (t === null || t === undefined || t < 0) ? null : afin[c] + t)
        .filter(n => n !== null);
    tocarNotas(notas);
}

return { leerCifrado, escribirCifrado, posiciones, asignarDedos, dibujarDiagrama, tocarPosicion, INSTRUMENTOS, nombreNota };
})();
