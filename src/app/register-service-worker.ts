export function registerServiceWorker() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) return;

  const register = () => {
    void navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .catch(() =>
        console.warn('Không thể bật chế độ ngoại tuyến của LearnHub.'),
      );
  };

  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
