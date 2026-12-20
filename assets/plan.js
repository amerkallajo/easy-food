/* Easy Food — opening plan: the 30-day checklist remembers ticks on this device. */
(() => {
  'use strict';
  // Keep the selected meal when following other links on the same page.
  const meals = [...document.querySelectorAll('.menu-switch a')];
  const selectMeal = () => {
    const current = meals.find((link) => link.hash === location.hash);
    if (!current && meals.some((link) => link.hasAttribute('aria-current'))) return;
    meals.forEach((link, index) => {
      const active = current ? link === current : index === 0;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      document.getElementById(link.getAttribute('aria-controls')).hidden = !active;
    });
  };
  selectMeal();
  window.addEventListener('hashchange', selectMeal);

  const KEY = 'easyfood-plan-checks-v1';
  const boxes = [...document.querySelectorAll('[data-check]')];
  if (!boxes.length) return;

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { saved = {}; }

  const progress = document.querySelector('.progress progress');
  progress.max = boxes.length;
  progress.parentElement.hidden = false;
  const count = document.querySelector('[data-progress-count]');
  const render = () => {
    const done = boxes.filter((b) => b.checked).length;
    progress.value = done;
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
