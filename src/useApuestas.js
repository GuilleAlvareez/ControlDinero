import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

const CAMPOS = 'id, fecha, partido, cuota, importe, estado, retirado, mercado, selecciones';

// numeric de Postgres puede llegar como string: lo normalizamos a número
const normalizar = (a) => ({
  ...a,
  cuota: Number(a.cuota),
  importe: Number(a.importe),
  retirado: a.retirado == null ? null : Number(a.retirado),
});

/** Apuestas del usuario guardadas en Supabase (tabla public.apuestas, protegida con RLS). */
export function useApuestas(userId) {
  const [apuestas, setApuestas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    const { data, error } = await supabase
      .from('apuestas')
      .select(CAMPOS)
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) {
      setError(`No se pudieron cargar las apuestas: ${error.message}`);
    } else {
      setApuestas(data.map(normalizar));
      setError('');
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    recargar();
    // Al volver a la app (p. ej. desde otra pestaña o tras usarla en el PC) se refrescan los datos
    const onVisible = () => document.visibilityState === 'visible' && recargar();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [recargar, userId]);

  /** Inserta y devuelve { error } para que el formulario pueda mostrarlo. */
  const añadir = async (a) => {
    const { data, error } = await supabase
      .from('apuestas')
      .insert({ ...a, user_id: userId })
      .select(CAMPOS)
      .single();
    if (error) return { error: error.message };
    setApuestas((prev) => [normalizar(data), ...prev]);
    return { error: null };
  };

  // Cambios optimistas: se ven al instante y se deshacen si Supabase falla
  const actualizar = async (id, cambios) => {
    // "retirado" solo tiene sentido en cashout: al cambiar a otro estado se vacía
    if (cambios.estado && cambios.estado !== 'cashout') cambios = { ...cambios, retirado: null };
    const antes = apuestas;
    setApuestas((prev) => prev.map((a) => (a.id === id ? { ...a, ...cambios } : a)));
    const { error } = await supabase.from('apuestas').update(cambios).eq('id', id);
    if (error) {
      setApuestas(antes);
      setError(`No se pudo guardar el cambio: ${error.message}`);
      return { error: error.message };
    }
    return { error: null };
  };

  const eliminar = async (id) => {
    const antes = apuestas;
    setApuestas((prev) => prev.filter((a) => a.id !== id));
    const { error } = await supabase.from('apuestas').delete().eq('id', id);
    if (error) {
      setApuestas(antes);
      setError(`No se pudo eliminar: ${error.message}`);
    }
  };

  return { apuestas, cargando, error, añadir, actualizar, eliminar, recargar };
}
