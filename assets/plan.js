/* Easy Food — opening plan: personal tasting scores and a saved opening checklist. */
(() => {
  'use strict';
  const english = document.documentElement.lang === 'en';
  const language = document.querySelector('.locale');
  if (english) {
    // Update labels without removing nested prices, icons, controls or headings.
    document.querySelectorAll('[data-en]').forEach((el) => {
      const text = [...el.childNodes].find((node) =>
        node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (text) text.textContent = text.textContent.replace(text.textContent.trim(), el.dataset.en);
    });
    for (const attr of ['alt', 'aria-label', 'data-title', 'data-caption', 'content']) {
      const key = 'data-en-' + attr.replace(/^data-/, '');
      document.querySelectorAll('[' + key + ']').forEach((el) => {
        el.setAttribute(attr, el.getAttribute(key));
      });
    }
    document.querySelector('meta[property="og:locale"]').content = 'en_US';
    document.querySelectorAll('[data-local]').forEach((link) => {
      const target = new URL(link.href);
      target.searchParams.set('lang', 'en');
      link.href = target.href;
    });
    language.textContent = 'AR';
    language.hreflang = 'ar';
  }
  const updateLanguageLink = () => {
    const target = new URL(location.href);
    target.searchParams.set('lang', english ? 'ar' : 'en');
    language.href = target.href;
  };
  updateLanguageLink();
  window.addEventListener('hashchange', updateLanguageLink);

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

  // These ratings belong to one tasting and are separate from the saved checklist.
  const tasting = document.querySelector('.tasting-sheet');
  const result = tasting.querySelector('[data-tasting-result]');
  const fields = [...tasting.querySelectorAll('fieldset')];
  const initialMessage = result.textContent;
  tasting.addEventListener('change', () => {
    const scores = fields.map((field) => Number(field.querySelector(':checked')?.value || 0));
    const remaining = scores.filter((score) => !score).length;
    if (remaining) {
      result.textContent = english
        ? (remaining === 1 ? 'One more sauce to rate.' : 'Two more sauces to rate.')
        : (remaining === 1 ? 'باقي صوص واحد للمقارنة.' : 'باقي صوصين للمقارنة.');
      return;
    }
    const best = Math.max(...scores);
    const names = fields.filter((field, i) => scores[i] === best)
      .map((field) => field.querySelector('legend').textContent);
    if (english) {
      result.textContent = names.length === fields.length
        ? `All three sauces tied at ${best} out of 5.`
        : `${names.join(' and ')} scored highest at ${best} out of 5.`;
      return;
    }
    result.textContent = names.length === fields.length
      ? `تعادلت النكهات الثلاث بدرجة ${best} من 5.`
      : `${names.join(' و')} في الصدارة بتقييم ${best} من 5.`;
  });
  tasting.addEventListener('reset', () => { result.textContent = initialMessage; });

  const showPrep = () => { document.getElementById('prep').open = true; };
  document.querySelector('a[href="#prep"]').addEventListener('click', showPrep);
  if (location.hash === '#prep') showPrep();
  window.addEventListener('hashchange', () => { if (location.hash === '#prep') showPrep(); });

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
