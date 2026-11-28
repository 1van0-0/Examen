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

