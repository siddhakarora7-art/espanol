import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Placeholder entry point. The interface is built in Stage 3.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <h1 lang="es">ESPAÑOL</h1>
  </StrictMode>,
);
