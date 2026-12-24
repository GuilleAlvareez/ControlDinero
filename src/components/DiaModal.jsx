import { useEffect, useRef, useState } from 'react';
import ApuestaForm from './ApuestaForm.jsx';
import ListaApuestas from './ListaApuestas.jsx';
import Modal from './Modal.jsx';
import { formatFechaLarga, formatSigned, signClass, sumaBalance } from '../utils.js';

/** Detalle de un día del calendario: sus apuestas y alta de nuevas con esa fecha. */
export default function DiaModal({ fecha, lista, onAñadir, onActualizar, onEliminar, onCerrar }) {
  const [añadiendo, setAñadiendo] = useState(false);
  const dialogo = useRef(null);
  const balance = sumaBalance(lista);
  const hayResueltas = lista.some((a) => a.estado !== 'pendiente');

  useEffect(() => dialogo.current?.focus(), []);

  const guardar = async (datos) => {
    const res = await onAñadir(datos);
    if (!res.error) setAñadiendo(false);
    return res;
  };

  return (
    <Modal onCerrar={onCerrar}>
      <div
        ref={dialogo}
        className="modal dia"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dia-titulo"
        tabIndex={-1}
      >
        <div className="dia-header">
          <h2 id="dia-titulo">{formatFechaLarga(fecha)}</h2>
          {hayResueltas && <strong className={signClass(balance)}>{formatSigned(balance)}</strong>}
          <button className="btn-icon" onClick={onCerrar} aria-label="Cerrar">✕</button>
        </div>

        {añadiendo ? (
          <ApuestaForm
            fechaInicial={fecha}
            textoBoton="Añadir"
            onGuardar={guardar}
            onCancelar={() => setAñadiendo(false)}
          />
        ) : (
          <>
            {lista.length > 0 ? (
              <ListaApuestas
                lista={lista}
                onActualizar={onActualizar}
                onEliminar={onEliminar}
                mostrarFecha={false}
              />
            ) : (
              <p className="empty">No hay apuestas este día.</p>
            )}
            <button className="btn-secundario dia-añadir" onClick={() => setAñadiendo(true)}>
              ＋ Añadir apuesta
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
