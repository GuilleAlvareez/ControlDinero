import { useState } from 'react';
import { EditorMercados } from './Mercados.jsx';
import { ESTADOS, MERCADOS, hoyISO, formatEur, formatSigned, parseDecimal, signClass } from '../utils.js';

const VACIO = {
  partido: '', cuota: '', importe: '', estado: 'pendiente', retirado: '', mercado: '',
  selecciones: [{ mercado: '', partido: null }], // un mercado en blanco, listo para escribir
};

const aTexto = (n) => (n == null ? '' : String(n).replace('.', ','));

/** Pasa una apuesta guardada a los valores (texto) del formulario. */
function aFormulario(a, fecha) {
  if (!a) return { ...VACIO, fecha };
  return {
    partido: a.partido,
    cuota: aTexto(a.cuota),
    importe: aTexto(a.importe),
    fecha: a.fecha,
    estado: a.estado,
    retirado: aTexto(a.retirado),
    mercado: a.mercado ?? '',
    selecciones: a.selecciones ?? [],
  };
}

/**
 * Formulario de apuesta, usado para crear y para editar.
 * onGuardar(datos) debe devolver { error } (null si fue bien).
 * children se muestra entre el título y los campos.
 */
export default function ApuestaForm({
  titulo,
  inicial = null,
  fechaInicial = hoyISO(),
  textoBoton,
  onGuardar,
  onCancelar,
  limpiarAlGuardar = false,
  mensajeOk,
  className = 'form',
  children,
  ...rest
}) {
  const [form, setForm] = useState(() => aFormulario(inicial, fechaInicial));
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const set = (campo) => (e) => {
    setOk(false);
    setError('');
    setForm((f) => ({ ...f, [campo]: e.target.value }));
  };

  const cuota = parseDecimal(form.cuota);
  const importe = parseDecimal(form.importe);
  const esCashout = form.estado === 'cashout';
  const retirado = parseDecimal(form.retirado);
  const valido =
    form.partido.trim() && form.fecha && cuota > 1 && importe > 0 && (!esCashout || retirado >= 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!valido || guardando) return;
    setGuardando(true);
    const selecciones = form.selecciones
      .map((s) => ({ ...s, mercado: s.mercado.trim() }))
      .filter((s) => s.mercado);
    const { error } = await onGuardar({
      fecha: form.fecha,
      partido: form.partido.trim(),
      cuota: Math.round(cuota * 1000) / 1000,
      importe: Math.round(importe * 100) / 100,
      estado: form.estado,
      retirado: esCashout ? Math.round(retirado * 100) / 100 : null,
      mercado: form.mercado || null,
      selecciones: selecciones.length > 0 ? selecciones : null,
    });
    setGuardando(false);
    if (error) {
      setError(`No se pudo guardar: ${error}`);
      return;
    }
    if (limpiarAlGuardar) setForm({ ...VACIO, fecha: form.fecha });
    if (mensajeOk) setOk(true);
  };

  return (
    <form className={className} onSubmit={submit} {...rest}>
      {titulo && <h2 id={rest['aria-labelledby']}>{titulo}</h2>}
      {children}

      <label>
        Partido
        <input
          type="text"
          placeholder="Ej. Real Madrid - Barcelona"
          value={form.partido}
          onChange={set('partido')}
        />
      </label>

      <EditorMercados
        selecciones={form.selecciones}
        onCambiar={(selecciones) => {
          setOk(false);
          setError('');
          setForm((f) => ({ ...f, selecciones }));
        }}
      />

      <div className="row">
        <label>
          Cuota
          <input
            type="text"
            inputMode="decimal"
            placeholder="1,85"
            value={form.cuota}
            onChange={set('cuota')}
          />
        </label>
        <label>
          Importe (€)
          <input
            type="text"
            inputMode="decimal"
            placeholder="10"
            value={form.importe}
            onChange={set('importe')}
          />
        </label>
      </div>

      <label>
        Tipo de apuesta (opcional)
        <select value={form.mercado} onChange={set('mercado')}>
          <option value="">Sin tipo</option>
          {Object.entries(MERCADOS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </label>

      <div className="row">
        <label>
          Fecha
          <input type="date" value={form.fecha} onChange={set('fecha')} />
        </label>
        <label>
          Estado
          <select value={form.estado} onChange={set('estado')}>
            {Object.entries(ESTADOS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
      </div>

      {esCashout && (
        <label>
          Importe retirado con cashout (€)
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={form.retirado}
            onChange={set('retirado')}
          />
        </label>
      )}

      {valido && !esCashout && (
        <p className="hint">
          Ganancia potencial: <strong className="pos">+{formatEur(importe * (cuota - 1))}</strong>
          {' '}· Retorno: {formatEur(importe * cuota)}
        </p>
      )}
      {valido && esCashout && (
        <p className="hint">
          Balance con cashout:{' '}
          <strong className={signClass(retirado - importe)}>{formatSigned(retirado - importe)}</strong>
        </p>
      )}

      {onCancelar ? (
        <div className="modal-acciones">
          <button type="button" className="btn-secundario" onClick={onCancelar}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={!valido || guardando}>
            {guardando ? 'Guardando…' : textoBoton}
          </button>
        </div>
      ) : (
        <button type="submit" className="btn-primary" disabled={!valido || guardando}>
          {guardando ? 'Guardando…' : textoBoton}
        </button>
      )}
      {ok && <p className="ok">✓ {mensajeOk}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
