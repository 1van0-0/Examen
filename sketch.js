// =================================================================
// PROYECTO EXAMEN: DASHBOARD DE RIESGO CAMBIARIO PYME
// Para quién: Gabriel, dueño de una Pyme importadora en Santiago.
// Decisión: Transferir pagos en USD hoy a proveedores o esperar al próximo día hábil.
// Fuentes:
// 1. ExchangeRate-API (https://open.er-api.com/v6/latest/USD) -> Dólar a CLP.
// 2. Nager.Date (https://date.nager.at/api/v3/PublicHolidays/2026/CL) -> Feriados de Chile.
// =================================================================



// // APORTE (Mathias Kris): Definición de la documentación general del proyecto,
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

// FUNCIONES DE LECTURA CRUDAS
function leerCrudoDolar() {
   if (fallaSimulada) return null;
  if (usarSimulada) {
    return 935 + 20 * noise(frameCount * 0.01);
  }

  let d = datosDe("dolar");
  if (d === null) return null;
  return d.rates.CLP;
}

// // APORTE (Ivan Salinas): Implementó la función leerCrudoFeriado() 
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

// // APORTE (Vicente Salazar): Implementación del Indicador Cruzado 
// mediante map(), constrain() y lerp(), más la estructura visual en draw() 
// con barra de riesgo dinámico (lerpColor) y manejo de falta de datos.
// ACTUALIZACIÓN DEL INDICADOR CRUZADO

function actualizarSenal() {
  ultimoDolar = leerCrudoDolar();
  esFeriadoProximo = leerCrudoFeriado();

  if (ultimoDolar === null || esFeriadoProximo === null) {
    return; // Si falta una fuente, la señal no se inventa
  }

  let sDolar = map(ultimoDolar, minDolar, maxDolar, 0, 1);
  sDolar = constrain(sDolar, 0, 1);

  let factorFeriado = esFeriadoProximo ? 1.4 : 1.0;
  let objetivoCruzado = constrain(sDolar * factorFeriado, 0, 1);

  indicadorCruzado = lerp(indicadorCruzado, objetivoCruzado, 0.1);
}

// DIBUJO Y PANTALLA
function draw() {
  background(245, 243, 235);
  actualizarSenal();

  fill(30);
  text("Dashboard de Riesgo Cambiario Pyme", 40, 40);

  fill(100);
  text("Estado: " + estadoFuentes(), 40, 65);

  if (ultimoDolar === null || esFeriadoProximo === null) {
    fill(180, 50, 50);
    rect(40, 120, 560, 40);
    fill(255);
    text("SIN DATOS: No se puede calcular el indicador de decisión", 50, 145);
    return;
  }

  // Fondo de la barra de indicador
  fill(220);
  rect(40, 120, 560, 30);

  // Barra rellena del indicador cruzado de riesgo
  let colorRiesgo = lerpColor(color(46, 196, 230), color(237, 34, 93), indicadorCruzado);
  fill(colorRiesgo);
  rect(40, 120, 560 * indicadorCruzado, 30);

  // // APORTE (Clemente Nowaski): Despliegue de lecturas individuales y recomendación 
// final según el umbral de riesgo (0.65), más la implementación de keyPressed() 
// para alternar la falla simulada en vivo mediante la tecla 'f'.
 
fill(20);
  text("Dólar actual: $" + nf(ultimoDolar, 1, 2) + " CLP", 40, 185);
  text("Mercado Bancario Hoy: " + (esFeriadoProximo ? "FERIADO (Cerrado)" : "ABIERTO (Hábil)"), 40, 210);

  fill(40);
  textSize(16);
  if (indicadorCruzado > 0.65) {
    text("RECOMENDACIÓN: ALTO RIESGO — Transferir HOY antes del cierre.", 40, 260);
  } else {
    text("RECOMENDACIÓN: RIESGO NORMAL — Operación estándar.", 40, 260);
  }
  textSize(14);
}

// Tecla 'f' para provocar la falla en vivo durante la defensa
function keyPressed() {
  if (key === 'f' || key === 'F') {
    fallaSimulada = !fallaSimulada;
  }
}
