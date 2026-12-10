import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { SteamGoProvider } from './context/SteamGoContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SteamGoProvider>
      <App />
    </SteamGoProvider>
  </React.StrictMode>
);
