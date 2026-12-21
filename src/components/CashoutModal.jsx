import { useEffect, useRef, useState } from 'react';
import { useCierreFondo } from '../useCierreFondo.js';
import { formatEur, formatSigned, parseDecimal, signClass } from '../utils.js';

/** Pregunta el importe retirado al cerrar una apuesta con cashout. */
export default function CashoutModal({ apuesta, onConfirmar, onCancelar }) {
  const [valor, setValor] = useState(apuesta.retirado != null ? String(apuesta.retirado).replace('.', ',') : '');
  const inputRef = useRef(null);
  const fondo = useCierreFondo(onCancelar);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancelar();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancelar]);

  const retirado = parseDecimal(valor);
  const valido = retirado >= 0;
  const balance = valido ? retirado - apuesta.importe : null;

  const submit = (e) => {
    e.preventDefault();
    if (valido) onConfirmar(Math.round(retirado * 100) / 100);
  };

  return (
    <div className="modal-backdrop" {...fondo}>
      <form
        className="modal form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cashout-titulo"
        onSubmit={submit}
      >
        <h2 id="cashout-titulo">Cerrar con cashout</h2>
        <p className="hint">
          <strong className="modal-partido">{apuesta.partido}</strong>
          <br />
          Apostado {formatEur(apuesta.importe)} a cuota {apuesta.cuota.toFixed(2)}
          {' '}(retorno completo {formatEur(apuesta.importe * apuesta.cuota)})
        </p>

        <label>
          ¿Cuánto has retirado? (€)
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </label>

        {valido && (
          <p className="hint">
            Balance de la apuesta: <strong className={signClass(balance)}>{formatSigned(balance)}</strong>
          </p>
        )}

        <div className="modal-acciones">
          <button type="button" className="btn-secundario" onClick={onCancelar}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={!valido}>Guardar cashout</button>
        </div>
      </form>
    </div>
  );
}
