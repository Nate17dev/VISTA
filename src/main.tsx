import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
// Self-hosted: the CSP allows fonts from 'self' only, and the app runs offline.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
