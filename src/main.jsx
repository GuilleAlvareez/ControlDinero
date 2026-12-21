import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './App.css';

// Pide al navegador que no borre los datos locales por falta de espacio
navigator.storage?.persist?.();

// Marca si la app está abierta desde la pantalla de inicio (iPhone/Android)
const standalone =
  window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
document.documentElement.classList.toggle('standalone', standalone);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
