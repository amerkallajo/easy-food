// Run node make_textures.cjs after npm ci and npx playwright install chromium.
// Artwork and bilingual type come from the same local files as the website.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assets = path.resolve(__dirname, '../../../assets');
const out = path.join(__dirname, 'textures');
fs.mkdirSync(out, { recursive: true });
const data = (name, type) => 'data:' + type + ';base64,' + fs.readFileSync(path.join(assets, name)).toString('base64');
const font = name => data('fonts/' + name + '-Variable.woff2', 'font/woff2');
const mark = (name, width) => `<img width="${width}" src="${data('daylight/' + name + '.svg', 'image/svg+xml')}">`;

const css = `
@font-face{font-family:Alexandria;src:url('${font('Alexandria')}');font-weight:100 900}
@font-face{font-family:Bricolage;src:url('${font('BricolageGrotesque')}');font-weight:200 800}
:root{--pine:#083F32;--cream:#FFFAEF;--sun:#FFCF52;--orange:#FF622E}
*{box-sizing:border-box;margin:0;padding:0}
body{position:relative;display:flex;align-items:center;justify-content:center;height:100vh;
  overflow:hidden;font-family:Bricolage,sans-serif;background:var(--cream);color:var(--pine);
  line-height:1;text-align:center;white-space:nowrap;font-weight:800}
.ar{font-family:Alexandria,sans-serif;direction:rtl}
.pine{background:var(--pine);color:var(--cream)}
.sun{background:var(--sun)}
#sign_fascia{justify-content:space-between;padding:0 105px;border-bottom:18px solid var(--orange)}
#sign_fascia .ar{font-size:143px;font-weight:900}
#sign_fascia small{display:block;color:var(--sun);font-weight:650;font-size:62px;margin-top:80px}
.window{gap:46px}
.window .ar{font-size:75px}
.window small{display:block;font-size:50px;letter-spacing:3px;margin-top:34px}
.window b{font-size:135px;font-weight:800;width:176px;height:176px;line-height:172px;
  background:var(--pine);color:var(--sun);border-radius:50%}
.pine b{background:var(--sun);color:var(--pine)}
.apron{justify-content:space-evenly;box-shadow:inset 0 165px 105px -85px #001c1799}
.apron img{width:648px;rotate:-9deg;margin:72px -10px 0 0}
.apron .ar{font-size:137px;font-weight:900}
.apron small{display:block;color:var(--sun);margin-top:54px;font-size:82px;letter-spacing:-.025em}
.apron:after{content:'';position:absolute;inset:0;
  background:repeating-linear-gradient(#060d0926 0 2px,#fffc 2px 3px,#fff2 3px 6px,transparent 6px 78px,#00140e44 78px 80px),
             linear-gradient(90deg,#fffaef38 2px,#00140e44 2px 4px,transparent 4px) top left/192px 80px repeat;
  opacity:.67}
#apron_single img{width:734px;rotate:0deg;margin:0}
#menu_board{flex-direction:column;justify-content:space-between;padding:60px 0}
#menu_board strong{font-size:74px}
#menu_board div{font-size:50px}
#menu_board small{display:block;font-size:44px;margin-top:23px}
#menu_board i{display:block;height:10px;width:186px;background:var(--orange)}
`;

const windowLabel = (number, arabic, english) => `
  ${number ? '<b>' + number + '</b>' : ''}
  <div><div class="ar">${arabic}</div><small>${english}</small></div>`;
const apron = `<div><p class="ar">فطور وغدا</p><small>Breakfast &amp; lunch</small></div>${mark('icon-light', 648)}`;
// Match each texture to its physical panel. Layout B has one narrower service window.
const pages = {
  sign_fascia: [1900, 450, 'pine', `
    ${mark('logo-light', 884)}
    <div class="ar">إيزي فود<small>من الصبح للغدا</small></div>`],
  label_order: [950, 216, 'window sun', windowLabel(1, 'اطلب هنا', 'ORDER &amp; PAY')],
  label_collect: [918, 216, 'window pine', windowLabel(2, 'استلم طلبك', 'PICK UP')],
  label_service: [1212, 216, 'window sun', windowLabel(null, 'الطلب والاستلام', 'ORDER &amp; PICK UP')],
  apron: [1572, 800, 'apron pine', apron],
  apron_single: [968, 800, 'apron pine', mark('icon-light', 734)],
  menu_board: [300, 1450, '', `
    ${mark('icon', 205)}
    <strong class="ar">فطور</strong>
    <div><p class="ar">ساندويش</p><small>Sandwich</small></div>
    <i></i>
    <strong class="ar">غدا</strong>
    <div><p class="ar">رز</p><small>Rice bowl</small></div>
    <div><p class="ar">لفّة</p><small>Wrap</small></div>
    <div><p class="ar">سلطة</p><small>Salad</small></div>`],
  blade: [500, 500, 'sun', mark('icon', 416)],
};

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [name, [width, height, style, html]] of Object.entries(pages)) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body id="${name}" class="${style}">${html}</body>`);
      await page.evaluate(async () => {
        await document.fonts.ready;
        if ([...document.fonts].some(font => font.status === 'error')) throw Error('Could not load signage font');
        await Promise.all([...document.images].map(img => img.decode()));
      });
      await page.screenshot({ path: path.join(out, name + '.png') });
      await page.close();
      console.log('texture', name);
    }
  } finally {
    await browser.close();
  }
})();
