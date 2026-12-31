import { useMemo, useState } from 'react';
import GraficaBalance from './GraficaBalance.jsx';
import { RANGOS, calcularEstadisticas, filtrarRango } from '../estadisticas.js';
import { MERCADOS, formatEur, formatSigned, signClass } from '../utils.js';

const pct = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 1 });
const pctSigno = new Intl.NumberFormat('es-ES', {
  style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero',
});
const cuota = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const enGanadas = (n) => plural(n, 'ganada', 'ganadas');
const enPerdidas = (n) => plural(n, 'perdida', 'perdidas');

function Dato({ titulo, valor, detalle, clase = '' }) {
  return (
    <div className="dato">
      <dt>{titulo}</dt>
      <dd className={`dato-valor ${clase}`}>{valor}</dd>
      <dd className="dato-detalle">{detalle}</dd>
    </div>
  );
}

export default function Estadisticas({ apuestas }) {
  const [rango, setRango] = useState('todo');
  const s = useMemo(() => calcularEstadisticas(filtrarRango(apuestas, rango)), [apuestas, rango]);
  const { actual, ganadas: mejorRacha, perdidas: peorRacha } = s.rachas;

  return (
    <div className="stats">
      <div className="segmented" role="group" aria-label="Periodo">
        {Object.entries(RANGOS).map(([id, nombre]) => (
          <button
            key={id}
            className={rango === id ? 'active' : ''}
            aria-pressed={rango === id}
            onClick={() => setRango(id)}
          >
            {nombre}
          </button>
        ))}
      </div>

      {s.resueltas === 0 ? (
        <p className="empty">No hay apuestas resueltas en este periodo.</p>
      ) : (
        <>
          <section>
            <h2 className="stats-titulo">Balance acumulado</h2>
            <p className={`stats-hero ${signClass(s.beneficio)}`}>{formatSigned(s.beneficio)}</p>
            <GraficaBalance key={rango} porDia={s.porDia} />
          </section>

          <dl className="datos">
            <Dato
              titulo="Yield"
              valor={pctSigno.format(s.yield)}
              clase={signClass(s.beneficio)}
              detalle={`Beneficio sobre ${formatEur(s.apostado)} apostados`}
            />
            <Dato
              titulo="Acierto"
              valor={s.acierto == null ? '—' : pct.format(s.acierto)}
              detalle={
                `${s.ganadas} de ${s.ganadas + s.perdidas}` +
                (s.cashouts ? `, sin contar ${plural(s.cashouts, 'cashout', 'cashouts')}` : '')
              }
            />
            <Dato
              titulo="Cuota media"
              valor={cuota.format(s.cuotaMedia)}
              detalle={plural(s.resueltas, 'apuesta resuelta', 'apuestas resueltas')}
            />
            <Dato
              titulo="Racha actual"
              valor={
                actual.estado === 'ganada' ? enGanadas(actual.n)
                  : actual.estado === 'perdida' ? enPerdidas(actual.n) : '—'
              }
              detalle={`Mejor: ${enGanadas(mejorRacha)}. Peor: ${enPerdidas(peorRacha)}`}
            />
          </dl>

          {s.porMercado.some((m) => m.mercado !== null) && (
            <section className="stats-tabla">
              <h2 className="stats-titulo">Por tipo de apuesta</h2>
              <table>
                <thead>
                  <tr><th>Tipo</th><th>Yield</th><th>Balance</th></tr>
                </thead>
                <tbody>
                  {s.porMercado.map((m) => (
                    <tr key={m.mercado ?? 'sin'}>
                      <td>
                        {m.mercado ? MERCADOS[m.mercado] ?? m.mercado : 'Sin tipo'}
                        <div className="dato-detalle">
                          {plural(m.resueltas, 'apuesta', 'apuestas')}
                          {m.acierto != null && ` · ${pct.format(m.acierto)} de acierto`}
                        </div>
                      </td>
                      <td>{pctSigno.format(m.yield)}</td>
                      <td className={signClass(m.beneficio)}>{formatSigned(m.beneficio)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <details className="stats-tabla">
            <summary>Ver el balance día a día</summary>
            <table>
              <thead>
                <tr><th>Fecha</th><th>Día</th><th>Acumulado</th></tr>
              </thead>
              <tbody>
                {[...s.porDia].reverse().map((d) => (
                  <tr key={d.fecha}>
                    <td>{d.fecha.split('-').reverse().join('/')}</td>
                    <td className={signClass(d.balance)}>{formatSigned(d.balance)}</td>
                    <td>{formatSigned(d.acumulado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}

      {s.pendientes.n > 0 && (
        <p className="hint">
          {plural(s.pendientes.n, 'apuesta pendiente', 'apuestas pendientes')} ({formatEur(s.pendientes.importe)})
          {' '}sin contar en estos datos.
        </p>
      )}
    </div>
  );
}
