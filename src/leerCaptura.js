import { supabase } from './supabase.js';
import { MERCADOS } from './utils.js';

const MAX_PIXELES = 2_500_000; // suficiente para leer el texto; más solo encarece y ralentiza

/** Reduce la captura si hace falta y la pasa a JPEG (data URL). */
async function prepararImagen(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, Math.sqrt(MAX_PIXELES / (img.naturalWidth * img.naturalHeight)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * escala);
    canvas.height = Math.round(img.naturalHeight * escala);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; // el JPEG no tiene transparencia
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function mensajeDeError(error) {
  // Error devuelto por la función: trae su propio mensaje
  const cuerpo = await error.context?.json?.().catch(() => null);
  if (cuerpo?.error) return cuerpo.error;
  return 'No se pudo conectar con el lector de capturas. Comprueba la conexión y que la función «leer-captura» esté desplegada en Supabase.';
}

const positivo = (n, min) => (typeof n === 'number' && n > min ? n : null);

/**
 * Lee la captura de una apuesta.
 * Devuelve { error } o { imagen, datos: { partido, cuota, importe, mercado, selecciones } },
 * con null en lo que no se haya podido leer (selecciones: lista vacía).
 */
export async function leerCaptura(archivo) {
  let imagen;
  try {
    imagen = await prepararImagen(archivo);
  } catch {
    return { error: 'No se pudo abrir la imagen. Prueba con otra captura.' };
  }

  const { data, error } = await supabase.functions.invoke('leer-captura', { body: { imagen } });
  if (error) return { error: await mensajeDeError(error) };

  const datos = {
    partido: data.partido?.trim() || null,
    cuota: positivo(data.cuota, 1),
    importe: positivo(data.importe, 0),
  };
  if (!data.es_apuesta || Object.values(datos).every((v) => v === null)) {
    return { error: 'No se ha encontrado ninguna apuesta en la imagen.' };
  }
  const mercado = Object.hasOwn(MERCADOS, data.mercado ?? '') ? data.mercado : null;
  return { imagen, datos: { ...datos, mercado, selecciones: data.selecciones ?? [] } };
}
