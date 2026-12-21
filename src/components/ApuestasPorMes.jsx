import { useCallback, useMemo, useState } from 'react';
import CashoutModal from './CashoutModal.jsx';
import EditarApuestaModal from './EditarApuestaModal.jsx';
import {
  ESTADOS, MESES, balanceApuesta, sumaBalance, formatEur, formatSigned, signClass,
} from '../utils.js';

export default function ApuestasPorMes({ apuestas, onActualizar, onEliminar }) {
  const [abiertos, setAbiertos] = useState({});
  const [cashoutDe, setCashoutDe] = useState(null); // apuesta cuyo cashout se está editando
  const cerrarModal = useCallback(() => setCashoutDe(null), []);
  const [editando, setEditando] = useState(null); // apuesta abierta en el editor
  const cerrarEditor = useCallback(() => setEditando(null), []);

  const cambiarEstado = (a, estado) => {
    if (estado === 'cashout') setCashoutDe(a); // primero pedimos el importe retirado
    else onActualizar(a.id, { estado });
  };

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
    return <p className="empty">Aún no hay apuestas. Añade una desde la pestaña «Añadir apuesta».</p>;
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
              <ul className="lista">
                {lista.map((a) => {
                  const b = balanceApuesta(a);
                  const [, mm, dd] = a.fecha.split('-');
                  return (
                    <li key={a.id} className="apuesta">
                      <div className="ap-main">
                        <span className="ap-partido">{a.partido}</span>
                        <span className="ap-sub">
                          {dd}/{mm} · cuota {a.cuota.toFixed(2)} · {formatEur(a.importe)}
                        </span>
                        {a.estado === 'cashout' && (
                          <button
                            className="ap-cashout"
                            onClick={() => setCashoutDe(a)}
                            aria-label="Editar importe retirado"
                          >
                            Retirado {formatEur(a.retirado ?? 0)} ✎
                          </button>
                        )}
                      </div>
                      <select
                        className={`estado ${a.estado}`}
                        value={a.estado}
                        onChange={(e) => cambiarEstado(a, e.target.value)}
                        aria-label="Estado"
                      >
                        {Object.entries(ESTADOS).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                      <span className={`ap-bal ${signClass(b)}`}>
                        {a.estado === 'pendiente' ? '—' : formatSigned(b)}
                      </span>
                      <div className="ap-acciones">
                        <button
                          className="btn-icon"
                          aria-label={`Editar ${a.partido}`}
                          onClick={() => setEditando(a)}
                        >
                          ✎
                        </button>
                        <button
                          className="btn-icon btn-del"
                          aria-label={`Eliminar ${a.partido}`}
                          onClick={() => {
                            if (confirm(`¿Eliminar la apuesta "${a.partido}"?`)) onEliminar(a.id);
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}

      {editando && (
        <EditarApuestaModal apuesta={editando} onGuardar={onActualizar} onCerrar={cerrarEditor} />
      )}

      {cashoutDe && (
        <CashoutModal
          apuesta={cashoutDe}
          onCancelar={cerrarModal}
          onConfirmar={(retirado) => {
            onActualizar(cashoutDe.id, { estado: 'cashout', retirado });
            setCashoutDe(null);
          }}
        />
      )}
    </div>
  );
}
