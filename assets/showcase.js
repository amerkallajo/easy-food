/* Locale and interactions for the public showcase. The planning page uses site.js only. */
(() => {
  'use strict';
  const root = document.documentElement;
  const en = root.lang === 'en';
  const localeLink = document.querySelector('.locale');
  const nextLanguage = en ? 'ar' : 'en';
  const updateLink = () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', nextLanguage);
    localeLink.href = url.href;
  };
  updateLink();
  window.addEventListener('hashchange', updateLink);

  if (en) {
    // Replace only the label itself. Keep inline icons, links and units intact.
    document.querySelectorAll('[data-en]').forEach((el) => {
      const label = [...el.childNodes].find((node) =>
        node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (label) label.textContent = label.textContent.replace(label.textContent.trim(), el.dataset.en);
    });
    for (const attr of ['alt', 'aria-label', 'data-title', 'data-caption']) {
      const key = 'data-en-' + attr.replace(/^data-/, '');
      document.querySelectorAll('[' + key + ']').forEach((el) => {
        el.setAttribute(attr, el.getAttribute(key));
      });
    }
    localeLink.lang = localeLink.hreflang = 'ar';
    localeLink.querySelector('span').textContent = 'العربية';
    localeLink.setAttribute('aria-label', 'العربية');
    document.querySelector('meta[name="description"]').content =
      'Explore Easy Food, a takeaway concept in Damascus. Browse the packaging and lunch menu, then compare two kitchen layouts in 3D.';
    document.querySelector('[data-portfolio]').href = 'https://amerkallajo.github.io/portfolio/en/';
    document.querySelectorAll('a[href*="/viewer/viewer.html"]:not([data-viewer-language])').forEach((link) => {
      const target = new URL(link.href);
      target.searchParams.set('lang', 'en');
      link.href = target.href;
    });
    // The main viewer links now open in English. Offer Arabic as the alternate.
    const alternate = document.querySelector('.viewer-card [data-viewer-language]');
    alternate.setAttribute('href', 'easy-food-kitchen-package/model/viewer/viewer.html');
    alternate.firstChild.textContent = '3D viewer in Arabic ';
  }

  const buttons = [...document.querySelectorAll('.scenes button')];
  const scenes = buttons.map((button) => document.getElementById(button.getAttribute('aria-controls')));
  const select = (index) => {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      scenes[i].hidden = index !== i;
    });
  };
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const direction = (event.key === 'ArrowRight') === en ? 1 : -1;
      const next = (i + direction + buttons.length) % buttons.length;
      select(next);
      buttons[next].focus();
    });
  });

  const protein = document.querySelector('.lunch fieldset');
  const meals = document.querySelectorAll('[data-dish]');
  const renderMenu = () => {
    const selected = protein.querySelector(':checked').value;
    meals.forEach((meal) => { meal.hidden = meal.dataset.dish !== selected; });
  };
  protein.addEventListener('change', renderMenu);
  window.addEventListener('pageshow', renderMenu);
  renderMenu();
})();
