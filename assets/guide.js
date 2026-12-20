(() => {
  const language = document.querySelector('.language');
  const contents = document.querySelector('#contents');
  const current = document.querySelector('#current');
  const links = Array.from(contents.querySelectorAll('a'));
  const sections = links.map(link => document.querySelector(link.hash));
  const compact = matchMedia('(max-width: 859px)');

  if (new URLSearchParams(location.search).get('lang') === 'en') {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
    document.querySelectorAll('[data-en-alt]').forEach(el => { el.alt = el.dataset.enAlt; });
    document.querySelectorAll('[data-en-href]').forEach(el => { el.href = el.dataset.enHref; });
    document.querySelectorAll('[data-en-label]').forEach(el => el.setAttribute('aria-label', el.dataset.enLabel));
    language.textContent = 'العربية';
    language.lang = language.hreflang = 'ar';
  }

  function fitContents() {
    contents.open = !compact.matches;
  }

  function localizeLink() {
    language.href = '?lang=' + language.hreflang + location.hash;
  }

  let selected;
  function showChapter() {
    let index = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > 100) break;
      index = i;
    }
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2) index = links.length - 1;
    const link = links[index];
    if (selected === link) return;
    selected?.removeAttribute('aria-current');
    selected = link;
    selected.setAttribute('aria-current', 'location');
    current.textContent = selected.textContent;
  }

  contents.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a')) contents.open = false;
  });
  contents.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contents.open) {
      contents.open = false;
      contents.querySelector('summary').focus();
    }
  });
  compact.addEventListener('change', fitContents);
  fitContents();
  showChapter();
  localizeLink();
  addEventListener('hashchange', localizeLink);
  addEventListener('scroll', showChapter, { passive: true });
  addEventListener('resize', showChapter);
})();
