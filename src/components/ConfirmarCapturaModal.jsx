import { useState } from 'react';
import ApuestaForm from './ApuestaForm.jsx';
import Modal from './Modal.jsx';

const CAMPOS = { partido: 'el partido', cuota: 'la cuota', importe: 'el importe' };
const lista = new Intl.ListFormat('es', { type: 'conjunction' });

/** Muestra lo leído de la captura para revisarlo o corregirlo antes de crear la apuesta. */
export default function ConfirmarCapturaModal({ lectura, onGuardar, onCerrar }) {
  const [ampliada, setAmpliada] = useState(false);
  const { imagen, datos, fecha } = lectura;
  const faltan = Object.keys(CAMPOS).filter((c) => datos[c] === null).map((c) => CAMPOS[c]);

  const guardar = async (apuesta) => {
    const res = await onGuardar(apuesta);
    if (!res.error) onCerrar(true);
    return res;
  };

  return (
    <Modal onCerrar={() => onCerrar(false)}>
      <ApuestaForm
        className="modal form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="captura-titulo"
        titulo="Revisa la apuesta"
        inicial={{ ...datos, partido: datos.partido ?? '', fecha, estado: 'pendiente', retirado: null }}
        textoBoton="Crear apuesta"
        onGuardar={guardar}
        onCancelar={() => onCerrar(false)}
      >
        <button
          type="button"
          className={ampliada ? 'captura ampliada' : 'captura'}
          onClick={() => setAmpliada((v) => !v)}
          aria-expanded={ampliada}
          aria-label={ampliada ? 'Reducir la captura' : 'Ver la captura completa'}
        >
          <img src={imagen} alt="Captura subida" />
        </button>
        {faltan.length > 0 && (
          <p className="captura-aviso">No se ha podido leer {lista.format(faltan)}. Rellena lo que falta.</p>
        )}
      </ApuestaForm>
    </Modal>
  );
}
