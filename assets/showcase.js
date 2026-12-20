/* Locale and interactions for the homepage and kitchen plans. The planning page uses site.js only. */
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
    if (document.querySelector('.intro')) document.querySelector('meta[name="description"]').content =
      'Explore Easy Food, a proposed takeaway kitchen in Damascus, from breakfast and lunch to the opening plan and 3D kitchen.';
    document.querySelectorAll('a[data-local]').forEach((link) => {
      const target = new URL(link.href);
      target.searchParams.set('lang', 'en');
      link.href = target.href;
    });
  }

  const scenes = [...document.querySelectorAll('.scene')];
  let current = 0;
  const number = n => String(n).padStart(2, '0');
  function select(index) {
    current = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => { scene.hidden = i !== current; });
    document.querySelector('.slide-count').textContent = number(current + 1) + ' / ' + number(scenes.length);
  }
  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => select(current + Number(button.dataset.step)));
    button.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      select(current + ((event.key === 'ArrowRight') === en ? 1 : -1));
    });
  });

  const reel = document.querySelector('.showreel');
  if (reel) {
    let touch;
    reel.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    reel.addEventListener('touchend', event => {
      if (!touch) return;
      const dx = event.changedTouches[0].clientX - touch.clientX;
      const dy = event.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) {
        select(current + ((dx < 0) === en ? 1 : -1));
      }
      touch = null;
    }, { passive: true });
  }
  const sauces = document.querySelectorAll('.sauce-picks button');
  // The six photographic targets follow the same clockwise order as the text controls.
  const cups = Array.from(sauces, choice => {
    const target = document.createElement('button');
    target.type = 'button';
    target.setAttribute('aria-label', choice.textContent);
    target.setAttribute('aria-pressed', choice.getAttribute('aria-pressed'));
    target.addEventListener('click', () => choice.click());
    document.querySelector('.pair-tray').append(target);
    return target;
  });
  sauces.forEach(choice => choice.addEventListener('click', () => {
    sauces.forEach((sauce, i) => {
      const current = String(choice === sauce);
      sauce.setAttribute('aria-pressed', current);
      cups[i].setAttribute('aria-pressed', current);
    });
    document.querySelector('.pair-note').textContent = choice.dataset[en ? 'enNote' : 'arNote'];
  }));

  const protein = document.querySelector('.lunch fieldset');
  if (!protein) return;
  const share = document.querySelector('.share');
  if (navigator.share || navigator.clipboard?.writeText) {
    share.hidden = false;
    const label = share.querySelector('span');
    const original = label.textContent;
    let reset;
    share.addEventListener('click', async () => {
      const url = new URL('./', location.href);
      url.searchParams.set('lang', root.lang);
      const data = { title: document.title, url: url.href };
      try {
        if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
          await navigator.share(data);
          return;
        }
        await navigator.clipboard.writeText(url.href);
        label.textContent = en ? 'Link copied' : 'تم نسخ الرابط';
        clearTimeout(reset);
        reset = setTimeout(() => { label.textContent = original; }, 2500);
      } catch (error) {
        if (error.name !== 'AbortError') prompt(en ? 'Copy project link' : 'انسخ رابط المشروع', url.href);
      }
    });
  }
  const meals = document.querySelectorAll('[data-dish]');
  const renderMenu = () => {
    const selected = protein.querySelector(':checked').value;
    meals.forEach(meal => { meal.hidden = meal.dataset.dish !== selected; });
  };
  protein.addEventListener('change', renderMenu);
  window.addEventListener('pageshow', renderMenu);
  renderMenu();

  // Keep the meal selection shareable. Restore it after navigation or a language change.
  const dayparts = document.querySelectorAll('.day-switch a');
  function selectMeal(hash) {
    dayparts.forEach(link => {
      const selected = link.hash === hash;
      link.setAttribute('aria-current', String(selected));
      document.getElementById(link.hash.slice(1)).hidden = !selected;
    });
  }
  dayparts.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectMeal(link.hash);
    history.replaceState(null, '', link.hash);
    updateLink();
    document.getElementById('menu').scrollIntoView();
  }));
  function restoreMeal() {
    const hash = location.hash;
    if (hash === '#lunch' || hash === '#breakfast') {
      selectMeal(hash);
      document.getElementById('menu').scrollIntoView({ behavior: 'instant' });
    }
  }
  selectMeal(location.hash === '#lunch' ? '#lunch' : '#breakfast');
  window.addEventListener('hashchange', restoreMeal);
  window.addEventListener('load', restoreMeal);
})();
