import { useState } from 'react';
import CashoutModal from './CashoutModal.jsx';
import EditarApuestaModal from './EditarApuestaModal.jsx';
import { ListaMercados } from './Mercados.jsx';
import { ESTADOS, balanceApuesta, formatEur, formatSigned, signClass } from '../utils.js';

/** Lista de apuestas con cambio de estado, edición, cashout y borrado. */
export default function ListaApuestas({ lista, onActualizar, onEliminar, mostrarFecha = true }) {
  const [cashoutDe, setCashoutDe] = useState(null); // apuesta cuyo cashout se está editando
  const [editando, setEditando] = useState(null); // apuesta abierta en el editor

  const cambiarEstado = (a, estado) => {
    if (estado === 'cashout') setCashoutDe(a); // primero pedimos el importe retirado
    else onActualizar(a.id, { estado });
  };

  return (
    <>
      <ul className="lista">
        {lista.map((a) => {
          const b = balanceApuesta(a);
          const [, mm, dd] = a.fecha.split('-');
          return (
            <li key={a.id} className="apuesta">
              <div className="ap-main">
                {a.selecciones?.length > 0 ? (
                  <details className="ap-desplegable">
                    <summary className="ap-partido">{a.partido}</summary>
                    <ListaMercados selecciones={a.selecciones} />
                  </details>
                ) : (
                  <span className="ap-partido">{a.partido}</span>
                )}
                <span className="ap-sub">
                  {mostrarFecha && `${dd}/${mm} · `}cuota {a.cuota.toFixed(2)} · {formatEur(a.importe)}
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

      {editando && (
        <EditarApuestaModal
          apuesta={editando}
          onGuardar={onActualizar}
          onCerrar={() => setEditando(null)}
        />
      )}

      {cashoutDe && (
        <CashoutModal
          apuesta={cashoutDe}
          onCancelar={() => setCashoutDe(null)}
          onConfirmar={(retirado) => {
            onActualizar(cashoutDe.id, { estado: 'cashout', retirado });
            setCashoutDe(null);
          }}
        />
      )}
    </>
  );
}
