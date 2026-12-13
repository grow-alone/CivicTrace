import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import { CivicProvider } from './context/CivicContext';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CivicProvider>
      <App />
    </CivicProvider>
  </StrictMode>
);
