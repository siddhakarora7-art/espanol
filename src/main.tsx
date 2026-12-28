import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import './design/styles.css';
import { startOffline } from './services/offline.ts';
import { pace } from './services/pace.ts';

void startOffline();
pace.watch();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
