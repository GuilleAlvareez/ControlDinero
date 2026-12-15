import { useState } from 'react';
import { supabase } from '../supabase.js';

const MENSAJES = {
  'Invalid login credentials': 'Email o contraseña incorrectos',
  'Email not confirmed': 'Tienes que confirmar el email antes de entrar (revisa tu correo)',
  'User already registered': 'Ya existe una cuenta con ese email',
  'Signups not allowed for this instance': 'El registro de cuentas nuevas está desactivado',
  'Email rate limit exceeded': 'Demasiados emails enviados. Espera un rato y vuelve a intentarlo',
};

const traducir = (msg) => {
  if (MENSAJES[msg]) return MENSAJES[msg];
  if (/at least \d+ characters/i.test(msg)) return 'La contraseña debe tener al menos 6 caracteres';
  if (/invalid format|valid email/i.test(msg)) return 'El email no es válido';
  return msg;
};

const MIN_PASS = 6;

export default function Login() {
  const [modo, setModo] = useState('login'); // 'login' | 'registro'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const registro = modo === 'registro';

  const cambiarModo = (m) => {
    setModo(m);
    setError('');
    setAviso('');
    setPassword('');
    setPassword2('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');

    if (registro) {
      if (password.length < MIN_PASS) return setError(`La contraseña debe tener al menos ${MIN_PASS} caracteres`);
      if (password !== password2) return setError('Las contraseñas no coinciden');
    }

    setEnviando(true);
    if (registro) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      setEnviando(false);
      if (error) return setError(traducir(error.message));
      // Sin sesión => Supabase exige confirmar el email (si hay sesión, App entra solo)
      if (!data.session) {
        setAviso(
          `Te hemos enviado un email a ${email.trim()}. Pulsa el enlace de confirmación y después inicia sesión aquí.`
        );
        setModo('login');
        setPassword('');
        setPassword2('');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setEnviando(false);
      if (error) setError(traducir(error.message));
    }
  };

  const valido = email && password && (!registro || password2);

  return (
    <div className="login-wrap">
      <form className="form login" onSubmit={submit}>
        <h1>Control de Apuestas</h1>

        <div className="segmented" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!registro}
            className={!registro ? 'active' : ''}
            onClick={() => cambiarModo('login')}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={registro}
            className={registro ? 'active' : ''}
            onClick={() => cambiarModo('registro')}
          >
            Crear cuenta
          </button>
        </div>

        <label>
          Email
          <input
            type="email"
            autoComplete={registro ? 'email' : 'username'}
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete={registro ? 'new-password' : 'current-password'}
            minLength={registro ? MIN_PASS : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {registro && (
          <label>
            Repite la contraseña
            <input
              type="password"
              autoComplete="new-password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              required
            />
          </label>
        )}

        {error && <p className="error" role="alert">{error}</p>}
        {aviso && <p className="aviso" role="status">{aviso}</p>}

        <button type="submit" className="btn-primary" disabled={enviando || !valido}>
          {enviando ? 'Un momento…' : registro ? 'Crear cuenta' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
