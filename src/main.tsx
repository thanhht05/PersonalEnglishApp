import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { setupMobileNativeGuard } from './core/ui/mobileNativeGuard';
import App from './App';
import './index.css';

registerSW({ immediate: true });
setupMobileNativeGuard();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
