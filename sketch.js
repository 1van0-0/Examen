// APORTE (Mathias Kris): Definición de la documentación general del proyecto,
// declaración de variables globales de URLs, estado y calibración, inicialización del 
// lienzo de p5.js en setup() y conexión inicial de fuentes mediante cargarFuente().
// CONFIGURACIÓN Y VARIABLES GLOBALES
let usarSimulada = false;

let urlDolar = "https://open.er-api.com/v6/latest/USD";
let urlFeriados = "https://date.nager.at/api/v3/PublicHolidays/2026/CL";

let minutosPedidos = 60;
let segundosViejo = 3600;

// Calibración: rango medido razonable para el Dólar en CLP
let minDolar = 880;
let maxDolar = 980;

// Estado entre cuadros
let ultimoDolar = null;
let esFeriadoProximo = null;
let indicadorCruzado = 0;
let fallaSimulada = false;

function setup() {
  createCanvas(640, 360);
  textSize(14);

  if (!usarSimulada) {
    cargarFuente("dolar", urlDolar, minutosPedidos);
    cargarFuente("feriados", urlFeriados, 0); // 0 = pedir una sola vez
  }
}
// APORTE (Ivan Salinas): Implementó la función leerCrudoFeriado() 
// para validar feriados en el calendario de Chile, la función estadoFuentes() 
// para gestionar la honestidad del estado de los datos (al día, dato viejo, sin datos), 
// y el inicio de actualizarSenal() para detener la señal si falta alguna fuente.
function leerCrudoFeriado() {
  if (usarSimulada) {
    if (fallaSimulada) return null;
    return false;
  }

  let f = datosDe("feriados");
  if (f === null) return null;

  let hoyStr = new Date().toISOString().split('T')[0];
  for (let item of f) {
    if (item.date === hoyStr) {
      return true;
    }
  }
  return false;
}

// ESTADO DE FUENTES
function estadoFuentes() {
  if (usarSimulada) {
    return fallaSimulada ? "simulada · sin datos" : "simulada";
  }

  let segDolar = segundosSinDatos("dolar");
  let segFeriado = segundosSinDatos("feriados");

  if (segDolar === Infinity || segFeriado === Infinity) {
    return "esperando datos...";
  }

  if (segDolar > segundosViejo) {
    return "dato viejo: actualizar conexión";
  }

  return "al día";
}
