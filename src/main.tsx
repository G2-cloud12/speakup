import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import { App } from './App';
import { loadSettings } from './utils/storage';

const initialSettings = loadSettings();
document.documentElement.setAttribute('data-theme', initialSettings.theme);
document.documentElement.setAttribute('data-text-size', initialSettings.textSize);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
