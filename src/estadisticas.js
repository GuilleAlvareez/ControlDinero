import { balanceApuesta, hoyISO, sumaBalance } from './utils.js';

export const RANGOS = {
  mes: 'Este mes',
  anio: 'Este año',
  todo: 'Todo',
};

/** Apuestas del periodo elegido, según su fecha. */
export function filtrarRango(apuestas, rango, hoy = hoyISO()) {
  if (rango === 'mes') return apuestas.filter((a) => a.fecha.startsWith(hoy.slice(0, 7)));
  if (rango === 'anio') return apuestas.filter((a) => a.fecha.startsWith(hoy.slice(0, 4)));
  return apuestas;
}

// Palabra "Grupo" en el nombre del partido, sin distinguir mayúsculas ("Grupo A", "GRUPO 2"; no "Grupos")
const ES_GRUPO = /\bgrupo(?!\p{L})/iu;

/**
 * Rachas de ganadas/perdidas en orden cronológico.
 * Los cashouts y las apuestas de "Grupo" no suman ni cortan la racha.
 */
function calcularRachas(cronologicas) {
  let actual = { estado: null, n: 0 };
  let ganadas = 0;
  let perdidas = 0;
  for (const { estado, partido } of cronologicas) {
    if (estado !== 'ganada' && estado !== 'perdida') continue;
    if (ES_GRUPO.test(partido)) continue;
    actual = { estado, n: actual.estado === estado ? actual.n + 1 : 1 };
    if (estado === 'ganada') ganadas = Math.max(ganadas, actual.n);
    else perdidas = Math.max(perdidas, actual.n);
  }
  return { actual, ganadas, perdidas };
}

/** Yield (beneficio / apostado) y acierto (sin cashouts) de apuestas ya resueltas; null si no hay datos. */
function rendimiento(resueltas) {
  const apostado = resueltas.reduce((s, a) => s + a.importe, 0);
  const beneficio = sumaBalance(resueltas);
  const ganadas = resueltas.filter((a) => a.estado === 'ganada').length;
  const perdidas = resueltas.filter((a) => a.estado === 'perdida').length;
  return {
    resueltas: resueltas.length,
    ganadas,
    perdidas,
    apostado,
    beneficio,
    yield: apostado > 0 ? beneficio / apostado : null,
    acierto: ganadas + perdidas > 0 ? ganadas / (ganadas + perdidas) : null,
  };
}

/** Rendimiento de cada tipo de apuesta, de más a menos beneficio. Las que no tienen tipo (mercado null), al final. */
function calcularPorMercado(resueltas) {
  const grupos = new Map();
  for (const a of resueltas) {
    const mercado = a.mercado ?? null;
    if (!grupos.has(mercado)) grupos.set(mercado, []);
    grupos.get(mercado).push(a);
  }
  return [...grupos]
    .map(([mercado, lista]) => ({ mercado, ...rendimiento(lista) }))
    .sort((a, b) => (a.mercado === null) - (b.mercado === null) || b.beneficio - a.beneficio);
}

/**
 * Estadísticas de una lista de apuestas. Las pendientes no cuentan salvo en "pendientes".
 * Espera la lista en el orden de useApuestas (más recientes primero).
 * yield, acierto y cuotaMedia son null si no hay datos para calcularlos.
 */
export function calcularEstadisticas(apuestas) {
  const pendientes = apuestas.filter((a) => a.estado === 'pendiente');
  // Se invierte antes de ordenar para que, dentro del mismo día, vaya primero la más antigua
  const resueltas = apuestas
    .filter((a) => a.estado !== 'pendiente')
    .reverse()
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const total = rendimiento(resueltas);

  // Un punto por día con apuestas resueltas
  const porDia = [];
  let acumulado = 0;
  for (const a of resueltas) {
    const b = balanceApuesta(a);
    acumulado += b;
    const ultimo = porDia.at(-1);
    if (ultimo?.fecha === a.fecha) {
      ultimo.balance += b;
      ultimo.acumulado = acumulado;
    } else {
      porDia.push({ fecha: a.fecha, balance: b, acumulado });
    }
  }

  return {
    ...total,
    cashouts: total.resueltas - total.ganadas - total.perdidas,
    cuotaMedia: resueltas.length
      ? resueltas.reduce((s, a) => s + a.cuota, 0) / resueltas.length
      : null,
    rachas: calcularRachas(resueltas),
    porDia,
    porMercado: calcularPorMercado(resueltas),
    pendientes: { n: pendientes.length, importe: pendientes.reduce((s, a) => s + a.importe, 0) },
  };
}
