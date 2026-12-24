import ApuestaForm from './ApuestaForm.jsx';
import Modal from './Modal.jsx';

/** Modal para modificar todos los campos de una apuesta existente. */
export default function EditarApuestaModal({ apuesta, onGuardar, onCerrar }) {
  const guardar = async (datos) => {
    const res = await onGuardar(apuesta.id, datos);
    if (!res?.error) onCerrar();
    return res ?? { error: null };
  };

  return (
    <Modal onCerrar={onCerrar}>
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
    </Modal>
  );
}
