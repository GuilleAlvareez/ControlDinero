import { useRef, useState } from 'react';
import { leerCaptura } from '../leerCaptura.js';
import { hoyISO } from '../utils.js';
import ApuestaForm from './ApuestaForm.jsx';
import ConfirmarCapturaModal from './ConfirmarCapturaModal.jsx';
import ListaApuestas from './ListaApuestas.jsx';

/** Pantalla de inicio: alta de apuestas (captura o a mano) y las pendientes de resolver. */
export default function NuevaApuesta({ apuestas, onAñadir, onActualizar, onEliminar }) {
  const input = useRef(null);
  const [leyendo, setLeyendo] = useState(false);
  const [lectura, setLectura] = useState(null);
  const [error, setError] = useState('');
  const [creada, setCreada] = useState(false);
  const [aMano, setAMano] = useState(false);
  const pendientes = apuestas.filter((a) => a.estado === 'pendiente');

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

  const guardarAMano = async (datos) => {
    const res = await onAñadir(datos);
    if (!res.error) {
      setAMano(false);
      setCreada(true);
    }
    return res;
  };

  return (
    <>
      <div className="subir-captura">
        <input ref={input} type="file" accept="image/*" onChange={subir} hidden />
        <button
          type="button"
          className="btn-secundario btn-captura"
          onClick={() => input.current.click()}
          disabled={leyendo}
        >
          {leyendo ? 'Leyendo captura…' : 'Subir captura de la apuesta'}
        </button>
        {!aMano && (
          <button
            type="button"
            className="btn-secundario"
            onClick={() => {
              setCreada(false);
              setError('');
              setAMano(true);
            }}
          >
            Añadir a mano
          </button>
        )}
        <div role="status">{creada && <p className="ok">✓ Apuesta añadida</p>}</div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>

      {aMano && (
        <ApuestaForm
          titulo="Nueva apuesta"
          textoBoton="Añadir"
          onGuardar={guardarAMano}
          onCancelar={() => setAMano(false)}
        />
      )}

      {/* La lista sigue montada aunque quede vacía, para no cerrar un modal a medio guardar */}
      <section className="pendientes">
        {pendientes.length > 0 && <h2 className="stats-titulo">Pendientes ({pendientes.length})</h2>}
        <div className={pendientes.length > 0 ? 'mes' : undefined}>
          <ListaApuestas lista={pendientes} onActualizar={onActualizar} onEliminar={onEliminar} />
        </div>
      </section>

      {lectura && <ConfirmarCapturaModal lectura={lectura} onGuardar={onAñadir} onCerrar={cerrar} />}
    </>
  );
}
