import { useMemo, useState } from 'react';
import DiaModal from './DiaModal.jsx';
import {
  MESES, sumaBalance, toISO, hoyISO, formatFechaLarga, formatSigned, formatSignedCompact, signClass,
} from '../utils.js';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function Calendario({ apuestas, onAñadir, onActualizar, onEliminar }) {
  const hoy = new Date();
  const [vista, setVista] = useState({ y: hoy.getFullYear(), m: hoy.getMonth() });
  const [diaAbierto, setDiaAbierto] = useState(null); // fecha ISO del día en detalle

  // fecha ISO -> lista de apuestas
  const porDia = useMemo(() => {
    const map = {};
    for (const a of apuestas) (map[a.fecha] ??= []).push(a);
    return map;
  }, [apuestas]);

  const mover = (delta) =>
    setVista(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const diasMes = new Date(vista.y, vista.m + 1, 0).getDate();
  const offset = (new Date(vista.y, vista.m, 1).getDay() + 6) % 7; // lunes = 0
  const hoyStr = hoyISO();

  const celdas = [];
  for (let i = 0; i < offset; i++) celdas.push(null);
  for (let d = 1; d <= diasMes; d++) celdas.push(d);

  const prefijo = toISO(vista.y, vista.m, 1).slice(0, 7);
  const balMes = sumaBalance(apuestas.filter((a) => a.fecha.startsWith(prefijo)));

  return (
    <div className="calendario">
      <div className="cal-header">
        <button className="btn-nav" onClick={() => mover(-1)} aria-label="Mes anterior">‹</button>
        <h2>{MESES[vista.m]} {vista.y}</h2>
        <button className="btn-nav" onClick={() => mover(1)} aria-label="Mes siguiente">›</button>
      </div>
      <p className="cal-resumen">
        Balance del mes: <strong className={signClass(balMes)}>{formatSigned(balMes)}</strong>
      </p>

      <div className="cal-grid">
        {DIAS.map((d) => (
          <div key={d} className="cal-dow">{d}</div>
        ))}
        {celdas.map((d, i) => {
          if (d === null) return <div key={`e${i}`} className="cal-cell cal-blank" />;
          const iso = toISO(vista.y, vista.m, d);
          const lista = porDia[iso];
          const resueltas = lista?.filter((a) => a.estado !== 'pendiente') ?? [];
          const pendientes = (lista?.length ?? 0) - resueltas.length;
          const bal = sumaBalance(resueltas);
          const cls = resueltas.length ? `dia-${signClass(bal)}` : '';
          const etiqueta = [
            formatFechaLarga(iso),
            lista ? `${lista.length} apuesta(s)` : 'sin apuestas',
            resueltas.length > 0 && `balance ${formatSigned(bal)}`,
            pendientes > 0 && `${pendientes} pendiente(s)`,
          ].filter(Boolean).join(', ');

          return (
            <button
              key={iso}
              className={`cal-cell ${cls} ${iso === hoyStr ? 'today' : ''}`}
              onClick={() => setDiaAbierto(iso)}
              aria-label={etiqueta}
            >
              <span className="cal-num">{d}</span>
              {resueltas.length > 0 && (
                <span className="cal-bal">
                  <span className="bal-short">{formatSignedCompact(bal)}</span>
                  <span className="bal-long">{formatSigned(bal)}</span>
                </span>
              )}
              {pendientes > 0 && (
                <span className="cal-pend">{pendientes} pend.</span>
              )}
            </button>
          );
        })}
      </div>

      {diaAbierto && (
        <DiaModal
          fecha={diaAbierto}
          lista={porDia[diaAbierto] ?? []}
          onAñadir={onAñadir}
          onActualizar={onActualizar}
          onEliminar={onEliminar}
          onCerrar={() => setDiaAbierto(null)}
        />
      )}
    </div>
  );
}
