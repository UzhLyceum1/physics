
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
    button.hidden = !(enter && leave);
    button.addEventListener('click', toggleFullscreen);
  }
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('webkitfullscreenchange', syncFullscreen);
  syncFullscreen();

  if (document.querySelector('header.intro')) {
    byId('toTop')?.addEventListener('click', () => window.scrollTo(0, 0));
  }
  const group = document.querySelector('#classPanel .grades');
  if (!group) return;
  const links = document.querySelectorAll('#levelLinks a[data-level]');
  const labSummary = byId('labFull') && document.querySelector('#topicTop .metaLine p');
  function syncGrade() {
    const selected = group.querySelector('[aria-pressed="true"]');
    const grade = selected?.dataset.grade ?? selected?.dataset.class;
    for (const link of links) {
      if (link.dataset.level === grade) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (labSummary && grade) {
      const label = grade === 'all' ? '7–11 класи' : grade + ' клас' + (Number(grade) < 10 ? ' НУШ' : '');
      const count = selected.querySelector('small')?.textContent;
      labSummary.textContent = count ? label + ' · ' + count : label;
    }
  }
  new MutationObserver(syncGrade).observe(group, {
    subtree: true, attributes: true, attributeFilter: ['aria-pressed']
  });
  syncGrade();
})();

