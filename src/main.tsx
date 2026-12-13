import React from 'react';import{createRoot}from'react-dom/client';import App from './App';import './styles.css';createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

// Production-only offline install; Vite dev mode remains network/development server based.
if(import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext){
 window.addEventListener('load',()=>{
  void navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>window.dispatchEvent(new Event('pullthelever:offline-ready'))).catch(error=>console.warn('Offline caching unavailable:',error));
 });
}
