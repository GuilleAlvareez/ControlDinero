import { useEffect, useRef, useState } from 'react';
import { formatSigned } from '../utils.js';

const ALTO = 220;
const MARGEN = { top: 12, right: 10, bottom: 26 };
const DIA_MS = 86400000;

const aDia = (iso) => Date.parse(`${iso}T00:00:00Z`) / DIA_MS;
const fechaCorta = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fechaConAño = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric', month: 'short', year: '2-digit', timeZone: 'UTC',
});

/** Paso "redondo" (1, 2, 5 × 10ⁿ) para repartir el rango en unas 4 divisiones. */
function pasoRedondo(rango) {
  const bruto = rango / 4;
  const base = 10 ** Math.floor(Math.log10(bruto));
  return [1, 2, 5, 10].map((m) => m * base).find((p) => p >= bruto);
}

function ejeY(valores) {
  const min = Math.min(0, ...valores);
  const max = Math.max(0, ...valores);
  const paso = pasoRedondo(max - min || 1);
  const desde = Math.floor(min / paso);
  const hasta = Math.max(Math.ceil(max / paso), desde + 1);
  const marcas = [];
  for (let i = desde; i <= hasta; i++) marcas.push(i * paso);
  const formato = new Intl.NumberFormat('es-ES', {
    style: 'currency', currency: 'EUR', useGrouping: 'always',
    minimumFractionDigits: 0, maximumFractionDigits: paso < 1 ? 2 : 0,
  });
  return { marcas, formato };
}

/** Línea del balance acumulado día a día. porDia: [{ fecha, balance, acumulado }] en orden. */
export default function GraficaBalance({ porDia }) {
  const caja = useRef(null);
  const [ancho, setAncho] = useState(0);
  const [activo, setActivo] = useState(null); // índice del punto señalado

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setAncho(Math.floor(e.contentRect.width)));
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  // El acumulado del periodo parte de 0 el día anterior a la primera apuesta
  const puntos = [
    { dia: aDia(porDia[0].fecha) - 1, balance: null, acumulado: 0 },
    ...porDia.map((p) => ({ dia: aDia(p.fecha), balance: p.balance, acumulado: p.acumulado })),
  ];
  const d0 = puntos[0].dia;
  const d1 = puntos.at(-1).dia;
  const variosAños = new Date(d0 * DIA_MS).getUTCFullYear() !== new Date(d1 * DIA_MS).getUTCFullYear();
  const fecha = (dia) => (variosAños ? fechaConAño : fechaCorta).format(dia * DIA_MS);

  const { marcas, formato } = ejeY(puntos.map((p) => p.acumulado));
  const izquierda = Math.max(...marcas.map((m) => formato.format(m).length)) * 6.5 + 8;
  const x = (dia) => izquierda + ((dia - d0) / (d1 - d0)) * (ancho - izquierda - MARGEN.right);
  const yMin = marcas[0];
  const yMax = marcas.at(-1);
  const y = (v) => MARGEN.top + ((yMax - v) / (yMax - yMin)) * (ALTO - MARGEN.top - MARGEN.bottom);

  const nFechas = Math.min(ancho > 500 ? 5 : 3, d1 - d0 + 1);
  const fechasEje = Array.from({ length: nFechas }, (_, i) =>
    Math.round(d0 + ((d1 - d0) * i) / (nFechas - 1))
  );

  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(p.dia)},${y(p.acumulado)}`).join('');
  const area = `${linea}L${x(d1)},${y(0)}L${x(d0)},${y(0)}Z`;

  const señalar = (e) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let mejor = 0;
    puntos.forEach((p, i) => {
      if (Math.abs(x(p.dia) - px) < Math.abs(x(puntos[mejor].dia) - px)) mejor = i;
    });
    setActivo(mejor);
  };

  const conTeclado = (e) => {
    const ultimo = puntos.length - 1;
    const destino = {
      ArrowLeft: Math.max(0, (activo ?? ultimo + 1) - 1),
      ArrowRight: Math.min(ultimo, (activo ?? -1) + 1),
      Home: 0,
      End: ultimo,
    }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    setActivo(destino);
  };

  const p = activo == null ? null : puntos[activo];
  const fin = puntos.at(-1);

  return (
    <div className="grafica" ref={caja} style={{ height: ALTO }}>
      {ancho > 0 && (
        <svg
          width={ancho}
          height={ALTO}
          role="img"
          tabIndex={0}
          aria-label={`Balance acumulado del ${fecha(d0 + 1)} al ${fecha(d1)}: termina en ${formatSigned(fin.acumulado)}`}
          onPointerMove={señalar}
          onPointerDown={señalar}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActivo(null)}
          onKeyDown={conTeclado}
          onBlur={() => setActivo(null)}
        >
          {marcas.map((m) => (
            <g key={m}>
              <line
                className={m === 0 ? 'eje-cero' : 'eje-guia'}
                x1={izquierda} x2={ancho - MARGEN.right} y1={y(m)} y2={y(m)}
              />
              <text className="eje-texto" x={izquierda - 8} y={y(m)} dy="0.32em" textAnchor="end">
                {formato.format(m)}
              </text>
            </g>
          ))}
          {fechasEje.map((d, i) => (
            <text
              key={d}
              className="eje-texto"
              x={x(d)}
              y={ALTO - 6}
              textAnchor={i === 0 ? 'start' : i === nFechas - 1 ? 'end' : 'middle'}
            >
              {fecha(d)}
            </text>
          ))}

          <path className="serie-area" d={area} />
          <path className="serie-linea" d={linea} />
          {p && (
            <line className="cursor" x1={x(p.dia)} x2={x(p.dia)} y1={MARGEN.top} y2={ALTO - MARGEN.bottom} />
          )}
          <circle className="serie-punto" cx={x((p ?? fin).dia)} cy={y((p ?? fin).acumulado)} r="5" />
        </svg>
      )}

      {p && (
        <div
          className="grafica-tooltip"
          role="status"
          style={
            x(p.dia) > ancho / 2 ? { right: ancho - x(p.dia) + 10 } : { left: x(p.dia) + 10 }
          }
        >
          <strong>{formatSigned(p.acumulado)}</strong>
          <span>{p.balance == null ? 'Inicio' : fecha(p.dia)}</span>
          {p.balance != null && <span>Ese día {formatSigned(p.balance)}</span>}
        </div>
      )}
    </div>
  );
}
