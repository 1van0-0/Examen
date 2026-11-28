 // APORTE (Ivan Salinas): Implementó la estructura base de almacenamiento 
// _fuentes, la función cargarFuente() para inicializar y programar los pedidos 
// periódicos, y datosDe() para entregar los datos JSON al sketch de forma segura.
let _fuentes = {};

function cargarFuente(nombre, direccion, minutos) {
  _fuentes[nombre] = { datos: null, momento: null, direccion: direccion };
  _pedirFuente(nombre);
  if (minutos > 0) {
    setInterval(function () {
      _pedirFuente(nombre);
    }, minutos * 60 * 1000);
  }
}

     function datosDe(nombre) {
  if (_fuentes[nombre] === undefined) {
    console.warn("fuentes.js: no hay ninguna fuente llamada \"" + nombre + "\". Revisa cargarFuente().");
    return null;
  }
  return _fuentes[nombre].datos;
}

// APORTE (Clemente Nowaski): Implementó segundosSinDatos() para evaluar la
// antigüedad de los datos y _pedirFuente() para realizar las peticiones HTTP con
// fetch(), manejar el tiempo límite con AbortController y capturar errores.
function segundosSinDatos(nombre) {
  let fuente = _fuentes[nombre];
  if (fuente === undefined || fuente.momento === null) {
    return Infinity;
  }
  return (Date.now() - fuente.momento) / 1000;
}

function _pedirFuente(nombre) {
  let fuente = _fuentes[nombre];
  let control = new AbortController();
  let espera = setTimeout(function () {
    control.abort();
  }, 20000);

  fetch(fuente.direccion, { signal: control.signal })
    .then(function (respuesta) {
      if (!respuesta.ok) {
        throw new Error("respuesta " + respuesta.status);
      }
      return respuesta.json();
    })
    .then(function (json) {
      fuente.datos = json;
      fuente.momento = Date.now();
    })
    .catch(function (error) {
      let motivo = error.name === "AbortError" ? "no respondió en 20 segundos" : error.message;
      console.warn("fuentes.js: no llegaron datos de \"" + nombre + "\" (" + motivo + ")");
    })
    .finally(function () {
      clearTimeout(espera);
    });
}
