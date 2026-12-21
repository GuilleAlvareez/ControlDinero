import { useEffect } from 'react';
import { useCierreFondo } from '../useCierreFondo.js';
import ApuestaForm from './ApuestaForm.jsx';

/** Modal para modificar todos los campos de una apuesta existente. */
export default function EditarApuestaModal({ apuesta, onGuardar, onCerrar }) {
  const fondo = useCierreFondo(onCerrar);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCerrar]);

  const guardar = async (datos) => {
    const res = await onGuardar(apuesta.id, datos);
    if (!res?.error) onCerrar();
    return res ?? { error: null };
  };

  return (
    <div className="modal-backdrop" {...fondo}>
      <ApuestaForm
        className="modal form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editar-titulo"
        titulo="Editar apuesta"
        inicial={apuesta}
        textoBoton="Guardar cambios"
        onGuardar={guardar}
        onCancelar={onCerrar}
      />
    </div>
  );
}
