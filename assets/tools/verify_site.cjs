// Run from the repository root after installing the pinned viewer dependencies.
// node assets/tools/verify_site.cjs http://127.0.0.1:3000/ [--webkit]
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, devices } = require(require.resolve('playwright', {
  paths: [path.resolve(__dirname, '../../easy-food-kitchen-package/model/source')]
}));
const site = new URL(process.argv[2]);
const useWebkit = process.argv.includes('--webkit');

async function visit(browser, lang, size) {
  const page = await browser.newPage({ ...size, locale: lang, reducedMotion: 'reduce' });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  const url = file => new URL(file, site).href;
  const home = url('?lang=' + lang);
  const checkPage = async () => {
    await page.evaluate(() => document.fonts.ready);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
    const external = await page.locator('a[href]').evaluateAll(links =>
      links.map(a => a.href).filter(href => new URL(href).origin !== location.origin));
    assert.deepEqual(external, [], page.url());
  };
  try {
    await page.goto(home);
    await checkPage();
    assert.equal(await page.locator('.morning li:visible').count(), 5);
    assert.equal(await page.locator('.service b').count(), 2);
    assert.equal(await page.locator('.sauce-picks button').count(), 6);
    assert(!await page.evaluate(() => performance.getEntriesByType('resource').some(r => /\.glb(\.gz)?/.test(r.name))));
    for (let i = 1; i <= 5; i++) {
      await page.locator('[data-step="1"]').click();
      await page.locator('#scene-' + (i % 5) + ' img').evaluate(img => img.decode());
    }
    const cups = page.locator('.pair-tray button');
    await cups.last().click();
    assert.equal(await page.locator('.sauce-picks button').last().getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('.pair-note').textContent(), lang === 'en' ? /beef salad/ : /سلطة اللحمة/);
    await page.locator('.sauce-picks button').first().click();
    assert.equal(await cups.first().getAttribute('aria-pressed'), 'true');
    await page.locator('.morning a').first().click();
    await page.locator('[data-lb-next]').click();
    await page.locator('[data-lb-img]').evaluate(img => img.decode());
    await page.locator('[data-lb-zoom]').click();
    await page.waitForFunction(() => document.querySelector('[data-lb-img]').src.endsWith('morning-cheese.jpg'));
    await page.locator('[data-lb-close]').click();
    await page.locator('.day-switch [href="#lunch"]').click();
    await page.locator('.lunch label').last().click();
    assert.equal(await page.locator('[data-dish="beef"]:visible').count(), 3);
    assert.equal(await page.locator('[data-dish="chicken"]:visible').count(), 0);
    assert(new URL(await page.locator('.locale').getAttribute('href')).hash === '#lunch');
    await page.locator('.lunch-link').click();
    await page.locator('#lunch-menu').waitFor();
    await checkPage();
    await page.goto(home);
    if (await page.locator('.menu-toggle').isVisible()) await page.locator('.menu-toggle').click();
    await page.locator('nav [href="#opening"]').click();
    await page.locator('#opening a').click();
    await page.waitForURL(url(lang === "en" ? "plan.html?lang=en#road" : "plan.html#road"));
    await page.locator('.menu-switch [href="#breakfast"]').click();
    await page.locator('#breakfast-menu').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    for (const [name, score] of [['garlic', 3], ['tomato', 5], ['herb', 2]]) {
      await page.locator(`.tasting-sheet [name="${name}"][value="${score}"]`).click();
    }
    assert.match(await page.locator('[data-tasting-result]').textContent(), /tomato|بندورة/i);
    await page.locator('.tasting-sheet [type="reset"]').click();
    assert.equal(await page.locator('.tasting-sheet :checked').count(), 0);
    const pages = await page.locator('h1').count();
    assert.equal(pages, 1);
    await page.goto(home);
    const links = await page.locator('.chapters a').evaluateAll(as => as.map(a => a.href));
    assert.equal(links.length, 6);
    for (const link of links) {
      await page.goto(link);
      await checkPage();
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      if (link.includes('layouts.html')) {
        await page.locator('label:has([name="layout"][value="B"])').click();
        assert.equal(new URL(page.url()).searchParams.get('m'), 'B');
        await page.locator('label:has([name="layout"][value="A"])').click();
        await page.locator('.sheet--a .sheet__paper').click();
        await page.waitForFunction(() => document.querySelector('[data-lb-img]').src.endsWith('layout-A.png'));
        await page.locator('[data-lb-close]').click();
      }
      if (link.includes('guide.html')) {
        assert.equal(await page.locator('#contents a').count(), 8);
        assert.equal(await page.locator('#target').textContent(), '28');
        await page.locator('[data-lunch="220"]').click();
        assert.equal(await page.locator('#target').textContent(), '37');
        await page.locator('[data-lunch="265"]').click();
        await page.locator('#no-breakfast').click();
        assert.equal(await page.locator('#target').textContent(), '51');
      }
      if (link.includes('identity-v2')) {
        assert.equal(await page.locator('a[download][href*="Daylight.zip"]').count() > 0, true);
        assert(await page.locator('a[download][href*="brand-book.pdf"]').count() > 0);
      }
      if (link.includes('gallery.html')) {
        await page.locator('.stage:visible').waitFor();
        assert.equal(await page.locator('.frames img').count(), 2);
      }
    }
    assert.deepEqual(errors, []);
    console.log(lang, page.viewportSize().width, 'passed');
  } finally { await page.close(); }
}

(async () => {
  const browser = await (useWebkit ? webkit : chromium).launch();
  try {
    await visit(browser, 'ar', devices['iPhone 13']);
    await visit(browser, 'en', { viewport: { width: 1440, height: 900 } });
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
