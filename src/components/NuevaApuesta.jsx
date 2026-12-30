import { useRef, useState } from 'react';
import { leerCaptura } from '../leerCaptura.js';
import { hoyISO } from '../utils.js';
import ApuestaForm from './ApuestaForm.jsx';
import ConfirmarCapturaModal from './ConfirmarCapturaModal.jsx';

export default function NuevaApuesta({ onAñadir }) {
  const input = useRef(null);
  const [leyendo, setLeyendo] = useState(false);
  const [lectura, setLectura] = useState(null);
  const [error, setError] = useState('');
  const [creada, setCreada] = useState(false);

  const subir = async (e) => {
    const archivo = e.target.files[0];
    e.target.value = ''; // permite volver a elegir la misma captura
    if (!archivo) return;
    const fecha = hoyISO();
    setError('');
    setCreada(false);
    setLeyendo(true);
    const res = await leerCaptura(archivo);
    setLeyendo(false);
    if (res.error) setError(res.error);
    else setLectura({ ...res, fecha });
  };

  const cerrar = (seHaCreado) => {
    setLectura(null);
    setCreada(seHaCreado);
  };

  return (
    <>
      <div className="subir-captura">
        <input ref={input} type="file" accept="image/*" onChange={subir} hidden />
        <button
          type="button"
          className="btn-secundario"
          onClick={() => input.current.click()}
          disabled={leyendo}
        >
          {leyendo ? 'Leyendo captura…' : 'Subir captura de la apuesta'}
        </button>
        <div role="status">{creada && <p className="ok">✓ Apuesta añadida</p>}</div>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="separador">o rellénala a mano</p>
      </div>

      <ApuestaForm
        titulo="Nueva apuesta"
        textoBoton="Añadir apuesta"
        onGuardar={onAñadir}
        limpiarAlGuardar
        mensajeOk="Apuesta añadida"
      />

      {lectura && <ConfirmarCapturaModal lectura={lectura} onGuardar={onAñadir} onCerrar={cerrar} />}
    </>
  );
}
