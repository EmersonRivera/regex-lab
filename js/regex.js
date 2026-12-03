"use strict";

/* =========================================================
   Regex Lab - lógica de la página
   1. Probador en vivo
   2. Formulario validado con expresiones regulares
   3. Guía rápida de sintaxis
   Ninguna validación usa atributos nativos (required, pattern, type=email...).
   ========================================================= */

const MAX_COINCIDENCIAS = 500;

/* ---------- Utilidades ---------- */
const $ = (selector) => document.querySelector(selector);

function crear(etiqueta, atributos = {}, texto = "") {
  const el = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) el.setAttribute(clave, valor);
  if (texto) el.textContent = texto;
  return el;
}

/* =========================================================
   1. PROBADOR EN VIVO
   ========================================================= */
const EJEMPLOS = [
  {
    nombre: "Años",
    patron: "\\b(19|20)\\d{2}\\b",
    banderas: "g",
    texto: "Nací en 1998, entré a la universidad en 2023 y espero graduarme en 2027. El número 12345 no es un año."
  },
  {
    nombre: "Correos",
    patron: "[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+",
    banderas: "gi",
    texto: "Escríbeme a ana.lopez@udb.edu.sv o a soporte@ejemplo.com. Esto no: usuario@, @dominio.com."
  },
  {
    nombre: "Teléfonos",
    patron: "\\b[267]\\d{3}-?\\d{4}\\b",
    banderas: "g",
    texto: "Llámame al 7123-4567 o al 22345678. El 1234-5678 no es un número válido en El Salvador."
  },
  {
    nombre: "Fechas con grupos",
    patron: "(\\d{2})/(\\d{2})/(\\d{4})",
    banderas: "g",
    texto: "Entrega el 05/12/2026 y defensa el 18/01/2027."
  },
  {
    nombre: "Hashtags",
    patron: "#[\\p{L}\\d_]+",
    banderas: "gu",
    texto: "Practicando #JavaScript y #expresiones_regulares para #LIC con acentos como #educación."
  }
];

const elPatron = $("#patron");
const elTexto = $("#texto");
const elError = $("#error-regex");
const elResaltado = $("#resaltado");
const elContador = $("#contador");
const elTabla = $("#tabla-coincidencias tbody");
const elBanderasVista = $("#banderas-vista");
const casillas = [...document.querySelectorAll('input[name="bandera"]')];

function leerBanderas() {
  return casillas.filter((c) => c.checked).map((c) => c.value).join("");
}

function ponerBanderas(banderas) {
  casillas.forEach((c) => { c.checked = banderas.includes(c.value); });
}

function mostrarError(mensaje) {
  elError.textContent = mensaje;
  elError.hidden = !mensaje;
}

/* Devuelve las coincidencias; sin bandera g solo la primera. */
function buscar(regex, texto) {
  const lista = [];
  if (regex.global) {
    for (const m of texto.matchAll(regex)) {
      lista.push(m);
      if (lista.length >= MAX_COINCIDENCIAS) break;
    }
  } else {
    const m = regex.exec(texto);
    if (m) lista.push(m);
  }
  return lista;
}

function dibujarResaltado(texto, coincidencias) {
  elResaltado.replaceChildren();
  if (!texto) {
    elResaltado.append(crear("span", { class: "vacio" }, "El texto resaltado aparecerá aquí."));
    return;
  }
  let ultimo = 0;
  for (const m of coincidencias) {
    if (m.index > ultimo) elResaltado.append(document.createTextNode(texto.slice(ultimo, m.index)));
    if (m[0].length === 0) {
      elResaltado.append(crear("mark", { class: "marca-vacia", title: "Coincidencia vacía" }));
    } else {
      elResaltado.append(crear("mark", {}, m[0]));
    }
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) elResaltado.append(document.createTextNode(texto.slice(ultimo)));
}

function dibujarTabla(coincidencias) {
  elTabla.replaceChildren();
  if (coincidencias.length === 0) {
    const fila = crear("tr");
    const celda = crear("td", { colspan: "4" }, "Sin coincidencias.");
    fila.append(celda);
    elTabla.append(fila);
    return;
  }
  coincidencias.forEach((m, i) => {
    const fila = crear("tr");
    fila.append(crear("td", {}, String(i + 1)));
    fila.append(crear("td", {}, m[0] === "" ? "(vacía)" : m[0]));
    fila.append(crear("td", {}, String(m.index)));
    const grupos = m.slice(1).map((g, k) => `$${k + 1}: ${g === undefined ? "—" : g}`);
    if (m.groups) {
      for (const [nombre, valor] of Object.entries(m.groups)) grupos.push(`${nombre}: ${valor === undefined ? "—" : valor}`);
    }
    fila.append(crear("td", {}, grupos.length ? grupos.join(" | ") : "—"));
    elTabla.append(fila);
  });
}

function actualizarProbador() {
  const patron = elPatron.value;
  const banderas = leerBanderas();
  const texto = elTexto.value;
  elBanderasVista.textContent = banderas;

  if (patron === "") {
    mostrarError("");
    dibujarResaltado(texto, []);
    dibujarTabla([]);
    elContador.textContent = "Escribe un patrón para empezar.";
    return;
  }

  let regex;
  try {
    regex = new RegExp(patron, banderas);
  } catch (error) {
    mostrarError("Expresión no válida: " + error.message);
    dibujarResaltado(texto, []);
    dibujarTabla([]);
    elContador.textContent = "";
    return;
  }

  mostrarError("");
  const coincidencias = buscar(regex, texto);
  dibujarResaltado(texto, coincidencias);
  dibujarTabla(coincidencias);

  const n = coincidencias.length;
  const limite = n >= MAX_COINCIDENCIAS ? ` (se muestran las primeras ${MAX_COINCIDENCIAS})` : "";
  elContador.textContent = n === 1 ? "1 coincidencia" + limite : `${n} coincidencias` + limite;
}

function iniciarProbador() {
  const contenedor = $("#botones-ejemplos");
  EJEMPLOS.forEach((ej) => {
    const boton = crear("button", { type: "button", class: "chip" }, ej.nombre);
    boton.addEventListener("click", () => {
      elPatron.value = ej.patron;
      elTexto.value = ej.texto;
      ponerBanderas(ej.banderas);
      actualizarProbador();
    });
    contenedor.append(boton);
  });

  elPatron.addEventListener("input", actualizarProbador);
  elTexto.addEventListener("input", actualizarProbador);
  casillas.forEach((c) => c.addEventListener("change", actualizarProbador));

  // Ejemplo inicial para que la página no se vea vacía
  const inicial = EJEMPLOS[0];
  elPatron.value = inicial.patron;
  elTexto.value = inicial.texto;
  ponerBanderas(inicial.banderas);
  actualizarProbador();
}

/* =========================================================
   2. FORMULARIO VALIDADO CON REGEX
   ========================================================= */
const LETRA = "A-Za-zÁÉÍÓÚÜÑáéíóúüñ";

const CAMPOS = [
  {
    id: "nombre",
    etiqueta: "Nombre completo",
    ejemplo: "Ana María López",
    regex: new RegExp(`^[${LETRA}]{2,}(?: [${LETRA}]{2,})+$`),
    ayuda: "Al menos dos palabras, solo letras y espacios simples.",
    error: "Escribe nombre y apellido usando solo letras."
  },
  {
    id: "correo",
    etiqueta: "Correo electrónico",
    ejemplo: "ana.lopez@udb.edu.sv",
    regex: /^[\w.+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/,
    ayuda: "Formato usuario@dominio.ext",
    error: "El correo debe tener usuario, @ y un dominio con punto."
  },
  {
    id: "telefono",
    etiqueta: "Teléfono (El Salvador)",
    ejemplo: "7123-4567",
    regex: /^[267]\d{3}-?\d{4}$/,
    ayuda: "8 dígitos que empiezan con 2, 6 o 7; el guion es opcional.",
    error: "Debe tener 8 dígitos y comenzar con 2, 6 o 7."
  },
  {
    id: "dui",
    etiqueta: "DUI",
    ejemplo: "01234567-8",
    regex: /^\d{8}-\d$/,
    ayuda: "8 dígitos, guion y dígito verificador.",
    error: "Usa el formato 00000000-0."
  },
  {
    id: "nacimiento",
    etiqueta: "Fecha de nacimiento",
    ejemplo: "25/03/2002",
    regex: /^(?:0[1-9]|[12]\d|3[01])\/(?:0[1-9]|1[0-2])\/(?:19|20)\d{2}$/,
    ayuda: "Formato DD/MM/AAAA.",
    error: "Usa el formato DD/MM/AAAA con día y mes válidos."
  },
  {
    id: "contrasena",
    etiqueta: "Contraseña",
    ejemplo: "Vault#2026",
    tipo: "password",
    regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/,
    ayuda: "Mínimo 8 caracteres con minúscula, mayúscula, número y símbolo.",
    error: "Falta alguno de los requisitos de la contraseña."
  }
];

const elCampos = $("#campos");
const elForm = $("#form-registro");
const elResumen = $("#resumen");

function construirFormulario() {
  CAMPOS.forEach((c) => {
    const grupo = crear("div", { class: "campo" });
    grupo.append(crear("label", { for: c.id }, c.etiqueta));

    const entrada = crear("input", {
      id: c.id,
      name: c.id,
      type: c.tipo || "text",
      autocomplete: "off",
      placeholder: c.ejemplo,
      "aria-describedby": `${c.id}-ayuda ${c.id}-estado`
    });
    grupo.append(entrada);

    grupo.append(crear("small", { id: `${c.id}-ayuda`, class: "ayuda" }, c.ayuda));
    const codigo = crear("small", { class: "regex-usada" });
    codigo.append("Expresión: ", crear("code", {}, c.regex.source));
    grupo.append(codigo);
    grupo.append(crear("p", { id: `${c.id}-estado`, class: "estado", "aria-live": "polite" }));

    elCampos.append(grupo);
    entrada.addEventListener("input", () => validarCampo(c));
    entrada.addEventListener("blur", () => validarCampo(c));
  });
}

/* Devuelve true si el campo es válido y pinta el estado. */
function validarCampo(c) {
  const entrada = document.getElementById(c.id);
  const estado = document.getElementById(`${c.id}-estado`);
  const valor = entrada.value.trim();

  entrada.classList.remove("valido", "invalido");
  entrada.removeAttribute("aria-invalid");
  estado.className = "estado";

  if (valor === "") {
    estado.textContent = "";
    return false;
  }
  if (c.regex.test(valor)) {
    entrada.classList.add("valido");
    estado.classList.add("estado--ok");
    estado.textContent = "✔ Formato correcto";
    return true;
  }
  entrada.classList.add("invalido");
  entrada.setAttribute("aria-invalid", "true");
  estado.classList.add("estado--error");
  estado.textContent = "✖ " + c.error;
  return false;
}

function enviarFormulario(evento) {
  evento.preventDefault();
  let validos = 0;
  let primerError = null;

  CAMPOS.forEach((c) => {
    const entrada = document.getElementById(c.id);
    const estado = document.getElementById(`${c.id}-estado`);
    const ok = validarCampo(c);
    if (ok) {
      validos++;
    } else {
      if (entrada.value.trim() === "") {
        entrada.classList.add("invalido");
        entrada.setAttribute("aria-invalid", "true");
        estado.className = "estado estado--error";
        estado.textContent = "✖ Este campo está vacío.";
      }
      if (!primerError) primerError = entrada;
    }
  });

  elResumen.className = "mensaje";
  if (validos === CAMPOS.length) {
    elResumen.classList.add("mensaje--ok");
    elResumen.textContent = "¡Todo correcto! Los 6 campos cumplen su expresión regular.";
  } else {
    elResumen.classList.add("mensaje--error");
    elResumen.textContent = `${validos} de ${CAMPOS.length} campos son válidos. Corrige los marcados.`;
    primerError.focus();
  }
}

function limpiarFormulario() {
  // El reset del navegador vacía los valores; aquí se limpian los estados visuales.
  setTimeout(() => {
    CAMPOS.forEach((c) => validarCampo(c));
    elResumen.textContent = "";
    elResumen.className = "mensaje";
  }, 0);
}

/* =========================================================
   3. GUÍA RÁPIDA
   ========================================================= */
const GUIA = [
  ["\\d", "Un dígito (0-9)", "\\d\\d → 42"],
  ["\\w", "Letra, número o guion bajo", "\\w+ → hola_1"],
  ["\\s", "Espacio en blanco", "a\\sb → a b"],
  [".", "Cualquier carácter (menos salto de línea)", "a.c → abc"],
  ["[abc]", "Uno de los caracteres del conjunto", "[aeiou] → e"],
  ["[^abc]", "Cualquiera excepto los del conjunto", "[^0-9] → x"],
  ["* + ?", "0 o más, 1 o más, 0 o 1 vez", "ho+la → hooola"],
  ["{n,m}", "Entre n y m repeticiones", "\\d{2,4} → 2026"],
  ["^ $", "Inicio y fin del texto (o de línea con m)", "^Hola$"],
  ["( )", "Grupo que se puede capturar", "(\\d+)-(\\d+)"],
  ["a|b", "Alternativa: a o b", "gato|perro"],
  ["(?=...)", "Anticipación: debe seguir esto", "\\d(?=€)"],
  ["\\b", "Límite de palabra", "\\bsol\\b"]
];

function construirGuia() {
  const cuerpo = $("#guia-cuerpo");
  GUIA.forEach(([simbolo, significado, ejemplo]) => {
    const fila = crear("tr");
    const c1 = crear("td"); c1.append(crear("code", {}, simbolo));
    const c3 = crear("td"); c3.append(crear("code", {}, ejemplo));
    fila.append(c1, crear("td", {}, significado), c3);
    cuerpo.append(fila);
  });
}

/* =========================================================
   Inicio
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  iniciarProbador();
  construirFormulario();
  construirGuia();
  elForm.addEventListener("submit", enviarFormulario);
  elForm.addEventListener("reset", limpiarFormulario);
});
