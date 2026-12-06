// ---------- Probador ----------
const patron = document.getElementById("patron");
const texto = document.getElementById("texto");
const resultado = document.getElementById("resultado");
const contador = document.getElementById("contador");
const error = document.getElementById("error");
const banderas = document.getElementsByName("bandera");

function leerBanderas() {
  let b = "";
  for (let i = 0; i < banderas.length; i++) {
    if (banderas[i].checked) b += banderas[i].value;
  }
  return b;
}

// Evita que el texto del usuario se interprete como HTML
function limpiar(t) {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function probar() {
  error.textContent = "";
  contador.textContent = "";

  if (patron.value === "") {
    resultado.innerHTML = limpiar(texto.value);
    return;
  }

  let re;
  try {
    re = new RegExp(patron.value, leerBanderas());
  } catch (e) {
    error.textContent = "La expresión no es válida.";
    resultado.innerHTML = limpiar(texto.value);
    return;
  }

  const t = texto.value;
  let cantidad = 0;
  let html = "";
  let ultimo = 0;
  let m;

  while ((m = re.exec(t)) !== null) {
    if (m[0] === "") {
      // coincidencia vacía: avanzar para no quedar en un ciclo infinito
      re.lastIndex++;
      continue;
    }
    html += limpiar(t.slice(ultimo, m.index)) + "<mark>" + limpiar(m[0]) + "</mark>";
    ultimo = m.index + m[0].length;
    cantidad++;
    if (!re.global) break;
  }

  resultado.innerHTML = html + limpiar(t.slice(ultimo));
  contador.textContent = "Coincidencias encontradas: " + cantidad;
}

patron.addEventListener("input", probar);
texto.addEventListener("input", probar);
for (let i = 0; i < banderas.length; i++) {
  banderas[i].addEventListener("change", probar);
}
probar();


// ---------- Formulario ----------
const reglas = {
  nombre: {
    re: /^[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}( [A-Za-zÁÉÍÓÚáéíóúÑñ]{2,})+$/,
    msg: "Escribe nombre y apellido, solo letras."
  },
  correo: {
    re: /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/,
    msg: "Correo no válido. Ejemplo: usuario@dominio.com"
  },
  telefono: {
    re: /^[267]\d{3}-?\d{4}$/,
    msg: "8 dígitos que empiecen con 2, 6 o 7."
  },
  dui: {
    re: /^\d{8}-\d$/,
    msg: "Formato: 00000000-0"
  },
  fecha: {
    re: /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/,
    msg: "Formato: DD/MM/AAAA"
  },
  clave: {
    re: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
    msg: "Mínimo 8 caracteres con minúscula, mayúscula y número."
  }
};

function validar(id) {
  const campo = document.getElementById(id);
  const msg = document.getElementById("msg-" + id);

  if (reglas[id].re.test(campo.value.trim())) {
    campo.className = "ok";
    msg.textContent = "Correcto";
    msg.className = "msg verde";
    return true;
  }
  campo.className = "mal";
  msg.textContent = reglas[id].msg;
  msg.className = "msg rojo";
  return false;
}

const formulario = document.getElementById("formulario");
const resumen = document.getElementById("resumen");

for (const id in reglas) {
  document.getElementById(id).addEventListener("input", function () {
    validar(id);
  });
}

formulario.addEventListener("submit", function (e) {
  e.preventDefault();
  let buenos = 0;
  for (const id in reglas) {
    if (validar(id)) buenos++;
  }
  if (buenos === 6) {
    resumen.textContent = "Todos los campos son correctos.";
    resumen.className = "verde";
  } else {
    resumen.textContent = "Hay campos con errores.";
    resumen.className = "rojo";
  }
});

formulario.addEventListener("reset", function () {
  for (const id in reglas) {
    document.getElementById(id).className = "";
    document.getElementById("msg-" + id).textContent = "";
  }
  resumen.textContent = "";
});
