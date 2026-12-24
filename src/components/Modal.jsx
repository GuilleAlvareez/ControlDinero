import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useCierreFondo } from '../useCierreFondo.js';

// Modales abiertos, el último es el que está encima. Escape solo cierra ese.
const pila = [];

function onEscape(e) {
  if (e.key === 'Escape') pila.at(-1)?.current();
}

/** Fondo oscuro común a todos los modales. El hijo debe llevar la clase "modal". */
export default function Modal({ onCerrar, children }) {
  const fondo = useCierreFondo(onCerrar);
  const cerrar = useRef(onCerrar);

  useEffect(() => {
    cerrar.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (pila.length === 0) document.addEventListener('keydown', onEscape);
    pila.push(cerrar);
    return () => {
      pila.splice(pila.indexOf(cerrar), 1);
      if (pila.length === 0) document.removeEventListener('keydown', onEscape);
    };
  }, []);

  // En <body>, para que un modal abierto desde otro no quede recortado por él
  return createPortal(
    <div className="modal-backdrop" {...fondo}>{children}</div>,
    document.body
  );
}
