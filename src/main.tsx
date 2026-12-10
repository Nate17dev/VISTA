import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
// Self-hosted: the CSP allows fonts from 'self' only, and the app runs offline.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/plus-jakarta-sans';
import './styles.css';
import { initialTheme } from './app/session';

// Set the theme before the first paint, so the window never flashes the other one.
document.documentElement.dataset.theme = initialTheme();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
