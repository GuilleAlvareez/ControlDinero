export const ESTADOS = {
  pendiente: 'Pendiente',
  ganada: 'Ganada',
  perdida: 'Perdida',
  cashout: 'Cashout',
};

// Tipos de apuesta (columna "mercado", opcional). La función leer-captura usa las mismas claves.
export const MERCADOS = {
  ganador: 'Ganador',
  goles: 'Goles',
  ambos_marcan: 'Ambos marcan',
  corners: 'Córners',
  tarjetas: 'Tarjetas',
  handicap: 'Hándicap',
  jugador: 'Jugador',
  combinada: 'Combinada',
  otros: 'Otros',
};

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

/**
 * Beneficio neto de una apuesta:
 *   ganada  => importe * (cuota - 1)
 *   perdida => -importe
 *   cashout => retirado - importe
 *   pendiente => 0
 */
export function balanceApuesta(a) {
  if (a.estado === 'ganada') return a.importe * (a.cuota - 1);
  if (a.estado === 'perdida') return -a.importe;
  if (a.estado === 'cashout') return (a.retirado ?? 0) - a.importe;
  return 0;
}

/** "12,5" o "12.5" -> 12.5 ; vacío o inválido -> NaN */
export function parseDecimal(v) {
  return parseFloat(String(v).trim().replace(',', '.'));
}

export function sumaBalance(apuestas) {
  return apuestas.reduce((acc, a) => acc + balanceApuesta(a), 0);
}

export function hoyISO() {
  const d = new Date();
  return toISO(d.getFullYear(), d.getMonth(), d.getDate());
}

export function toISO(year, monthIdx, day) {
  return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const fechaLarga = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
});

/** "2026-12-05" -> "Sábado, 5 de diciembre" */
export function formatFechaLarga(iso) {
  const txt = fechaLarga.format(new Date(`${iso}T00:00:00Z`));
  return txt[0].toUpperCase() + txt.slice(1);
}

const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' });

export function formatEur(n) {
  return eur.format(n);
}

/** "+12,50 €" / "-5,00 €" / "0,00 €" */
export function formatSigned(n) {
  const r = Math.round(n * 100) / 100;
  if (r > 0) return `+${eur.format(r)}`;
  if (r < 0) return `-${eur.format(Math.abs(r))}`;
  return eur.format(0);
}

const nf = (dec) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: dec });
const nf0 = nf(0);
const nf1 = nf(1);
const nf2 = nf(2);

/** Versión corta para celdas pequeñas del móvil: "+5,25", "-12,5", "+150", "+1,2k" */
export function formatSignedCompact(n) {
  const r = Math.round(n * 100) / 100;
  if (r === 0) return '0';
  const abs = Math.abs(r);
  let txt;
  if (abs >= 1000) txt = `${nf1.format(abs / 1000)}k`;
  else if (abs >= 100) txt = nf0.format(abs);
  else if (abs >= 10) txt = nf1.format(abs);
  else txt = nf2.format(abs);
  return `${r > 0 ? '+' : '-'}${txt}`;
}

export function signClass(n) {
  const r = Math.round(n * 100) / 100;
  if (r > 0) return 'pos';
  if (r < 0) return 'neg';
  return 'zero';
}
