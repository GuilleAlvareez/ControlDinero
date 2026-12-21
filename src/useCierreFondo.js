import { useRef } from 'react';

/**
 * Props para el fondo oscuro de un modal: cierra solo si el toque/clic empezó
 * Y terminó en el propio fondo. Evita cierres accidentales por "clics fantasma"
 * en móvil o al arrastrar desde un input hacia fuera.
 */
export function useCierreFondo(onCerrar) {
  const empezoEnFondo = useRef(false);
  return {
    onPointerDown: (e) => {
      empezoEnFondo.current = e.target === e.currentTarget;
    },
    onClick: (e) => {
      if (empezoEnFondo.current && e.target === e.currentTarget) onCerrar();
      empezoEnFondo.current = false;
    },
  };
}
