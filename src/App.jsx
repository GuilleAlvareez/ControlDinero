import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import { useApuestas } from './useApuestas.js';
import { sumaBalance, formatSigned, signClass } from './utils.js';
import Login from './components/Login.jsx';
import NuevaApuesta from './components/NuevaApuesta.jsx';
import ApuestasPorMes from './components/ApuestasPorMes.jsx';
import Calendario from './components/Calendario.jsx';
import Estadisticas from './components/Estadisticas.jsx';

const IconoGrafica = (
  <svg width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12l4-5 3 3 5-7" />
  </svg>
);

const TABS = [
  { id: 'nueva', label: 'Añadir', icon: '＋' },
  { id: 'meses', label: 'Por mes', icon: '☰' },
  { id: 'calendario', label: 'Calendario', icon: '▦' },
  { id: 'stats', label: 'Estadísticas', icon: IconoGrafica },
];

export default function App() {
  // undefined = comprobando sesión, null = sin sesión
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <div className="splash">Cargando…</div>;
  if (!session) return <Login />;
  return <Principal key={session.user.id} user={session.user} />;
}

function Principal({ user }) {
  const [tab, setTab] = useState('nueva');
  const { apuestas, cargando, error, añadir, actualizar, eliminar, recargar } = useApuestas(user.id);
  const total = sumaBalance(apuestas);

  const salir = () => {
    if (confirm('¿Cerrar sesión?')) supabase.auth.signOut();
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1>Control de Apuestas</h1>
          <button className="btn-link" onClick={salir} title={user.email}>Salir</button>
        </div>
        <div className="total">
          Balance total <strong className={signClass(total)}>{formatSigned(total)}</strong>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'tab active' : 'tab'}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
          >
            <span className="tab-icon" aria-hidden="true">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </nav>

      {error && (
        <div className="banner-error" role="alert">
          {error} <button className="btn-link" onClick={recargar}>Reintentar</button>
        </div>
      )}

      <main className="panel">
        {cargando ? (
          <p className="empty">Cargando apuestas…</p>
        ) : (
          <>
            {tab === 'nueva' && (
              <NuevaApuesta
                apuestas={apuestas}
                onAñadir={añadir}
                onActualizar={actualizar}
                onEliminar={eliminar}
              />
            )}
            {tab === 'meses' && (
              <ApuestasPorMes apuestas={apuestas} onActualizar={actualizar} onEliminar={eliminar} />
            )}
            {tab === 'calendario' && (
              <Calendario
                apuestas={apuestas}
                onAñadir={añadir}
                onActualizar={actualizar}
                onEliminar={eliminar}
              />
            )}
            {tab === 'stats' && <Estadisticas apuestas={apuestas} />}
          </>
        )}
      </main>
    </div>
  );
}
