import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error('Faltan VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY en el .env');
}

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,      // la sesión se guarda en el dispositivo: no hay que loguearse cada vez
    autoRefreshToken: true,
    detectSessionInUrl: true,  // recoge la sesión al volver del enlace de confirmación por email
  },
});
