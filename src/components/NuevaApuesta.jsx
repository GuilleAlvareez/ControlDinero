import ApuestaForm from './ApuestaForm.jsx';

export default function NuevaApuesta({ onAñadir }) {
  return (
    <ApuestaForm
      titulo="Nueva apuesta"
      textoBoton="Añadir apuesta"
      onGuardar={onAñadir}
      limpiarAlGuardar
      mensajeOk="Apuesta añadida"
    />
  );
}
