import { useState } from 'react';

/** Mercados apostados, con círculos unidos por una línea como en las apps de apuestas. */
export function ListaMercados({ selecciones }) {
  return (
    <ul className="mercados">
      {selecciones.map((s, i) => (
        <li key={i}>
          {s.mercado}
          {s.partido && <span className="mercado-partido">{s.partido}</span>}
        </li>
      ))}
    </ul>
  );
}

/** La misma lista, editable. */
export function EditorMercados({ selecciones, onCambiar }) {
  const [nuevo, setNuevo] = useState(-1); // posición del último añadido, para escribir directamente en él

  const cambiar = (i, mercado) =>
    onCambiar(selecciones.map((s, j) => (j === i ? { ...s, mercado } : s)));

  return (
    <fieldset className="mercados-editor">
      <legend>Mercados (opcional)</legend>
      {selecciones.length > 0 && (
        <ul className="mercados">
          {selecciones.map((s, i) => (
            <li key={i}>
              <div className="mercado-fila">
                <input
                  type="text"
                  placeholder="Ej. +8 Corners"
                  aria-label={`Mercado ${i + 1}`}
                  autoFocus={i === nuevo}
                  value={s.mercado}
                  onChange={(e) => cambiar(i, e.target.value)}
                />
                <button
                  type="button"
                  className="btn-icon btn-del"
                  aria-label={`Quitar mercado ${i + 1}`}
                  onClick={() => onCambiar(selecciones.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              </div>
              {s.partido && <span className="mercado-partido">{s.partido}</span>}
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className="btn-link"
        onClick={() => {
          setNuevo(selecciones.length);
          onCambiar([...selecciones, { mercado: '', partido: null }]);
        }}
      >
        ＋ Añadir mercado
      </button>
    </fieldset>
  );
}
