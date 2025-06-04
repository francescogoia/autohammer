import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx'; // ✅ App importieren

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />  {/* ✅ App verwenden */}
  </StrictMode>
);