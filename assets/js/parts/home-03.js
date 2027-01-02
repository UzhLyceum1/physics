
// Bind only controls present on this page. Lab workspaces have their own document.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const fullButtons = ['fullscreen', 'demoFull', 'labFull'].map(byId).filter(Boolean);
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const leave = document.exitFullscreen || document.webkitExitFullscreen;
  const active = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

  function syncFullscreen() {
    const on = active();
    const label = on ? 'Вийти з повноекранного режиму' : 'Повноекранний режим';
    const icon = on ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5' : 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5';
    for (const button of fullButtons) {
      button.title = label;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(on));
      button.querySelector('path')?.setAttribute('d', icon);
    }
  }
  async function toggleFullscreen() {
    try {
      if (active()) await leave.call(document);
      else await enter.call(root);
    } catch {
      window.alert('Повноекранний режим недоступний у цьому браузері.');
    }
  }
  for (const button of fullButtons) {
    button.hidden = !(enter && leave) || (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) === false;
    button.addEventListener('click', toggleFullscreen);
  }
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('webkitfullscreenchange', syncFullscreen);
  syncFullscreen();
})();
