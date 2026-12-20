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

  const form = document.getElementById('break-even');
  const sandwiches = document.getElementById('sandwiches');
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 4 });
  const fields = Array.from(form.querySelectorAll('input[type="number"]'));
  const presets = form.querySelectorAll('.recipes button');
  const value = id => document.getElementById(id).valueAsNumber;
  const cents = id => Math.round(value(id) * 100);

  function recalculate() {
    // Both USD costs and SYP/USD accept two decimals. Work in 1/10,000 SYP
    // so exact boundaries never gain an order through currency rounding.
    const fixed = cents('monthly') * cents('exchange');
    const breakfast = sandwiches.valueAsNumber * value('mornings') * cents('breakfast-net') * 100;
    const monthlyPerLunch = value('days') * cents('lunch-net') * 100;
    const remaining = Math.max(0, fixed - breakfast);
    const valid = fields.every(input => input.validity.valid)
      && [fixed, breakfast, monthlyPerLunch].every(Number.isSafeInteger);
    document.getElementById('quantity').value = sandwiches.value;
    document.getElementById('calc-error').hidden = valid;
    for (const button of presets) {
      button.setAttribute('aria-pressed', value('breakfast-net') === Number(button.dataset.breakfast)
        && value('lunch-net') === Number(button.dataset.lunch));
    }
    const results = {
      target: Math.ceil(remaining / monthlyPerLunch),
      baseline: Math.ceil(fixed / monthlyPerLunch),
      total: fixed / 10000,
      'morning-cover': breakfast / 10000,
      remaining: remaining / 10000,
      'breakfast-amount': value('breakfast-net'),
      'lunch-amount': value('lunch-net'),
    };
    for (const [id, amount] of Object.entries(results)) {
      document.getElementById(id).textContent = valid ? number.format(amount) : '—';
    }
    const share = valid && fixed ? Math.min(1, breakfast / fixed) : 0;
    document.getElementById('breakfast-share').style.width = (share * 100) + '%';
  }

  form.addEventListener('input', recalculate);
  form.addEventListener('reset', () => setTimeout(recalculate, 0));
  form.addEventListener('submit', event => event.preventDefault());
  for (const button of presets) {
    button.addEventListener('click', () => {
      document.getElementById('breakfast-net').value = button.dataset.breakfast;
      document.getElementById('lunch-net').value = button.dataset.lunch;
      recalculate();
    });
  }
  document.getElementById('no-breakfast').addEventListener('click', () => {
    sandwiches.value = 0;
    recalculate();
  });
  recalculate();
  form.hidden = false;
})();
