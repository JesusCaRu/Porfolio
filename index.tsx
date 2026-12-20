import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './styles.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const language = location.pathname.split('/')[1] === 'en' ? 'en' : 'es';
document.documentElement.lang = language;
const app = (
  <React.StrictMode>
    <App language={language} />
  </React.StrictMode>
);
if (rootElement.hasChildNodes()) ReactDOM.hydrateRoot(rootElement, app);
else ReactDOM.createRoot(rootElement).render(app);
