import { useMemo, useState } from 'react';
import ListaApuestas from './ListaApuestas.jsx';
import { MESES, hoyISO, sumaBalance, formatEur, formatSigned, signClass } from '../utils.js';

export default function ApuestasPorMes({ apuestas, onActualizar, onEliminar }) {
  const [abiertos, setAbiertos] = useState(() => ({ [hoyISO().slice(0, 7)]: true })); // mes actual abierto

  // Agrupa por "YYYY-MM", meses más recientes primero
  const grupos = useMemo(() => {
    const map = new Map();
    for (const a of apuestas) {
      const k = a.fecha.slice(0, 7);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(a);
    }
    return [...map.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([k, lista]) => ({
        key: k,
        lista: lista.sort((x, y) => y.fecha.localeCompare(x.fecha)),
      }));
  }, [apuestas]);

  if (grupos.length === 0) {
    return <p className="empty">Aún no hay apuestas. Añade una desde la pestaña «Añadir».</p>;
  }

  const toggle = (k) => setAbiertos((s) => ({ ...s, [k]: !s[k] }));

  return (
    <div className="meses">
      {grupos.map(({ key, lista }) => {
        const [y, m] = key.split('-');
        const bal = sumaBalance(lista);
        const apostado = lista.reduce((s, a) => s + a.importe, 0);
        const ganadas = lista.filter((a) => a.estado === 'ganada').length;
        const perdidas = lista.filter((a) => a.estado === 'perdida').length;
        const cashouts = lista.filter((a) => a.estado === 'cashout').length;
        const abierto = !!abiertos[key];

        return (
          <section key={key} className={abierto ? 'mes open' : 'mes'}>
            <button className="mes-header" onClick={() => toggle(key)} aria-expanded={abierto}>
              <span className="chevron">▸</span>
              <span className="mes-nombre">{MESES[Number(m) - 1]} {y}</span>
              <span className="mes-meta">
                {lista.length} apuestas · {ganadas}G / {perdidas}P{cashouts ? ` / ${cashouts}C` : ''} · {formatEur(apostado)} apostado
              </span>
              <span className={`mes-bal ${signClass(bal)}`}>{formatSigned(bal)}</span>
            </button>

            {abierto && (
              <ListaApuestas lista={lista} onActualizar={onActualizar} onEliminar={onEliminar} />
            )}
          </section>
        );
      })}
    </div>
  );
}
