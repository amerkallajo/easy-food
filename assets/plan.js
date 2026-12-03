/* Easy Food — opening plan: the 30-day checklist remembers ticks on this device. */
(() => {
  'use strict';
  const KEY = 'easyfood-plan-checks-v1';
  const boxes = [...document.querySelectorAll('[data-check]')];
  if (!boxes.length) return;

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { saved = {}; }

  const fill = document.querySelector('[data-progress-fill]');
  const count = document.querySelector('[data-progress-count]');
  const render = () => {
    const done = boxes.filter((b) => b.checked).length;
    if (fill) fill.style.width = `${Math.round((done / boxes.length) * 100)}%`;
    if (count) count.textContent = `${done} / ${boxes.length}`;
  };

  boxes.forEach((b) => {
    b.checked = !!saved[b.dataset.check];
    b.addEventListener('change', () => {
      saved[b.dataset.check] = b.checked;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage may be blocked; ticks still work for this visit */ }
      render();
    });
  });
  render();
})();
