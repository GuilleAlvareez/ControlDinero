import { useState } from 'react';
import { ESTADOS, hoyISO, formatEur, formatSigned, parseDecimal, signClass } from '../utils.js';

const VACIO = { partido: '', cuota: '', importe: '', estado: 'pendiente', retirado: '' };

export default function NuevaApuesta({ onAñadir }) {
  const [form, setForm] = useState({ ...VACIO, fecha: hoyISO() });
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
    const { error } = await onAñadir({
      fecha: form.fecha,
      partido: form.partido.trim(),
      cuota,
      importe,
      estado: form.estado,
      retirado: esCashout ? Math.round(retirado * 100) / 100 : null,
    });
    setGuardando(false);
    if (error) {
      setError(`No se pudo guardar: ${error}`);
      return;
    }
    setForm({ ...VACIO, fecha: form.fecha });
    setOk(true);
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>Nueva apuesta</h2>

      <label>
        Partido
        <input
          type="text"
          placeholder="Ej. Real Madrid - Barcelona"
          value={form.partido}
          onChange={set('partido')}
        />
      </label>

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

      <button type="submit" className="btn-primary" disabled={!valido || guardando}>
        {guardando ? 'Guardando…' : 'Añadir apuesta'}
      </button>
      {ok && <p className="ok">✓ Apuesta añadida</p>}
      {error && <p className="error">{error}</p>}
    </form>
  );
}
