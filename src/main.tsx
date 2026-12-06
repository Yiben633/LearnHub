import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import { App } from '@/app/app';
import { AppErrorBoundary } from '@/app/app-error-boundary';
import { registerServiceWorker } from '@/app/register-service-worker';

import './index.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('LearnHub root element is missing.');
}

const app = (
  <StrictMode>
    <AppErrorBoundary>
      <BrowserRouter>
        <App environmentIssues={__LEARNHUB_ENVIRONMENT_ISSUES__} />
      </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>
);

if (root.hasAttribute('data-login-first-paint')) {
  delete root.dataset.loginFirstPaint;
  hydrateRoot(root, app);
} else if (root.hasAttribute('data-home-first-paint')) {
  const active = document.activeElement;
  const application = createRoot(root);
  flushSync(() => application.render(app));
  delete root.dataset.homeFirstPaint;
  if (active && active !== document.body && !active.isConnected) {
    const target = active.id
      ? document.getElementById(active.id)
      : Array.from(root.querySelectorAll('a')).find(
          (link) =>
            link.textContent === active.textContent &&
            link.getAttribute('href') === active.getAttribute('href'),
        );
    target?.focus({ preventScroll: true });
  }
} else {
  createRoot(root).render(app);
}

if (import.meta.env.PROD && __LEARNHUB_SUPABASE_CONFIG__) {
  registerServiceWorker();
}
