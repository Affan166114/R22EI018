import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import logger from './utils/logger';

// Log application startup
logger.info('React application starting', {
  environment: process.env.NODE_ENV,
  userAgent: navigator.userAgent,
  timestamp: new Date().toISOString(),
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
