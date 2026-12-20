// Shared by the online and self-contained offline kitchen viewers.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

const q = new URLSearchParams(location.search);
let variant = q.get('m')?.toUpperCase() === 'B' ? 'B' : 'A';
let lang = q.get('lang')?.toLowerCase() === 'en' ? 'en' : 'ar';
const shot = q.get('shot') === '1';
const modelStore = window.EASYFOOD_MODELS || window.EASYFOOD_META;
const site = modelStore.A.site;
const CX = site.W / 2;
// model coords: x across, y up, z = -depth (street is +z, back wall is z = -5.06)
const P = (x, depth, up) => new THREE.Vector3(x, up, -depth);

const VIEWS = {
  cutaway: { en: 'Cutaway 3D - roof, right wall and shopfront removed', ar: 'مقطع ثلاثي الأبعاد - بدون السقف والجدار الأيمن والواجهة', btn: 'مقطع 3D',
    pos: P(7.2, -3.4, 6.4), tgt: P(1.3, 2.5, 0.6), fov: 34,
    hide: ['ceiling', 'wall_right', 'front', 'people_out', 'people_in', 'flow', 'context', 'site', 'highshelf', 'wc_upper'], labels: 'equip' },
  top: { en: 'Top-down cutaway (street at right)', ar: 'مسقط علوي (الشارع إلى اليمين)', btn: 'مسقط علوي',
    ortho: 2.05, pos: P(CX, 2.05, 12), tgt: P(CX, 2.05, 0), up: [1, 0, 0],
    hide: ['ceiling', 'people_out', 'flow', 'context', 'mep', 'highshelf', 'shelves', 'wc_upper'], labels: 'codes' },
  interior_front: { en: 'Interior - from the staff door looking to the back', ar: 'من الداخل - من باب الموظفين باتجاه الخلف', btn: 'داخلي من الباب',
    pos: P(1.2, 0.22, 1.66), tgt: P(1.65, 4.8, 0.95), fov: 80,
    hide: ['people_out', 'flow', 'people_in'], labels: 'none', interior: true },
  interior_back: { en: 'Interior - from the back prep area looking to the service window', ar: 'من الداخل - من منطقة التحضير باتجاه نافذة الخدمة', btn: 'داخلي من الخلف',
    pos: P(1.68, 4.30, 1.72), tgt: P(1.65, 0.0, 1.0), fov: 78,
    hide: ['flow', 'people_in'], labels: 'none', interior: true },
  storefront: { en: 'Storefront close-up', ar: 'الواجهة عن قرب', btn: 'الواجهة عن قرب',
    pos: P(0.12, -6.8, 1.83), tgt: P(CX, 0, 1.78), fov: 41,
    hide: ['flow', 'context', 'site', 'people_out', 'people_in'], labels: 'none', exterior: true },
  exterior: { en: 'Exterior - signage, order and collect positions', ar: 'الواجهة - اللافتة ونافذتا الطلب والاستلام', btn: 'الواجهة والرصيف',
    pos: P(-0.7, -6.8, 1.85), tgt: P(1.5, 0, 1.80), fov: 56,
    hide: ['flow', 'ceiling'], labels: 'ext', exterior: true },
  flow: { en: 'Staff movement and food flow', ar: 'حركة الموظفين ومسار الطعام', btn: 'مسار العمل',
    pos: P(4.6, -1.4, 9.8), tgt: P(1.35, 2.45, 0.3), fov: 34,
    hide: ['ceiling', 'wall_right', 'front', 'people_out', 'context', 'site', 'mep', 'highshelf', 'shelves', 'wc_upper'], labels: 'stations' },
  equipment: { en: 'Equipment detail - recessed doors, handles and worktop edges', ar: 'تفاصيل المعدات - الأبواب والمقابض وحواف الأسطح', btn: 'تفاصيل المعدات',
    pos: P(1.05, 0.95, 1.32), tgt: P(2.35, 2.35, 0.77), fov: 58,
    posB: P(1.05, 1.90, 1.32), tgtB: P(2.35, 3.15, 0.77),
    hide: ['people_out', 'people_in', 'flow', 'highshelf'], labels: 'none', interior: true },
  hood_detail: { en: 'Hood detail - baffle filters, rolled lip and duct joints', ar: 'تفاصيل الشفّاط - فلاتر الدهون والحافة ووصلات المجرى', btn: 'تفاصيل الشفّاط',
    pos: P(1.30, 2.20, 1.43), tgt: P(2.35, 3.70, 2.10), fov: 56,
    posB: P(1.15, 2.10, 1.40), tgtB: P(2.35, 0.90, 2.10),
    hide: ['people_out', 'people_in', 'flow', 'highshelf'], labels: 'none', interior: true },
  wc: { en: 'Retained rear-left WC - provisional size / accordion door', ar: 'الحمّام الخلفي اليساري - مقاس افتراضي وباب أكورديون', btn: 'الحمّام',
    pos: P(3.90, 1.50, 5.20), tgt: P(0.80, 4.10, 0.55), fov: 44,
    hide: ['ceiling', 'wall_right', 'front', 'people_out', 'people_in', 'context', 'site', 'flow', 'mep', 'highshelf', 'shelves', 'wc_upper'], labels: 'wc' },
};
// Begin the tour on the street before moving inside the working kitchen.
const tour = ['storefront', 'exterior', 'cutaway', 'top', 'interior_front', 'interior_back', 'flow', 'equipment', 'hood_detail', 'wc'];
const viewLabels = {
  storefront: 'Storefront', exterior: 'Street view', cutaway: '3D cutaway', top: 'Floor plan',
  interior_front: 'From the door', interior_back: 'From the back', flow: 'Food flow',
  equipment: 'Equipment', hood_detail: 'Hood detail', wc: 'Restroom'
};
const viewLabel = name => lang === 'ar' ? VIEWS[name].btn : viewLabels[name];
const layerLabels = {
  ceiling: ['Ceiling', 'السقف'], context: ['Surroundings', 'المحيط الخارجي'], equip: ['Equipment', 'المعدات'],
  flow: ['Food flow', 'مسار العمل'], front: ['Storefront', 'الواجهة'], highshelf: ['High shelves', 'الرفوف العلوية'],
  mep: ['Utilities', 'تمديدات الخدمات'], people_in: ['Kitchen team', 'فريق المطبخ'], people_out: ['Customers', 'الزبائن'],
  shell: ['Structure', 'هيكل المحل'], shelves: ['Shelves', 'الرفوف'], site: ['Sidewalk', 'الرصيف'],
  wall_back: ['Back wall', 'الجدار الخلفي'], wall_left: ['Left wall', 'الجدار الأيسر'], wall_right: ['Right wall', 'الجدار الأيمن'],
  wc: ['Restroom', 'الحمّام'], wc_upper: ['Restroom ceiling', 'سقف الحمّام']
};
const requestedView = q.get('view');
let viewName = Object.prototype.hasOwnProperty.call(VIEWS, requestedView) ? requestedView : 'cutaway';

const T = {
  controls: { en: 'Controls', ar: 'خيارات العرض' },
  close: { en: 'Close', ar: 'إغلاق' },
  settings: { en: 'Settings', ar: 'الإعدادات' },
  prev: { en: 'Previous view', ar: 'المشهد السابق' },
  next: { en: 'Next view', ar: 'المشهد التالي' },
  reset: { en: 'Reset view', ar: 'إعادة ضبط المشهد' },
  show: { en: 'Show labels', ar: 'إظهار التسميات' },
  hide: { en: 'Hide labels', ar: 'إخفاء التسميات' },
  note: { en: `This concept uses the owner’s ${site.W.toFixed(2)} × ${site.D.toFixed(2)} m measurements and photos. The ${site.H.toFixed(2)} m ceiling height, wall thickness, sidewalk depth and utility locations are estimates. The rear-left restroom stays in place. Its size needs verification.`,
          ar: `نموذج تصوّري: ${site.W.toFixed(2)} × ${site.D.toFixed(2)} م حسب قياسات المالك والصور. السقف ${site.H.toFixed(2)} م وسماكة الجدران وعرض الرصيف ونقاط الخدمات افتراضية. الحمّام محفوظ ومقاسه افتراضي.` },
  raw: { en: 'Raw / incoming goods (steps 1-4)', ar: 'مواد نيئة / واردة (الخطوات 1-4)' },
  rte: { en: 'Cooked / ready-to-eat (steps 5-8)', ar: 'مطبوخ / جاهز للأكل (الخطوات 5-8)' },
  staff: { en: 'Staff positions at peak', ar: 'مواقع الموظفين وقت الذروة' },
  layout: { en: 'Layout', ar: 'المخطط' },
  home: { en: 'Back to homepage', ar: 'العودة إلى الموقع' },
  view: { en: 'View', ar: 'المشهد' }, layers: { en: 'Layers', ar: 'الطبقات' },
  help: { en: 'Drag to orbit. Pinch or scroll to zoom. Drag with two fingers or the right mouse button to pan.',
          ar: 'اسحب للتدوير. قرّب أو باعد بإصبعين أو استخدم عجلة الفأرة للتكبير. اسحب بإصبعين أو بالزر الأيمن للتحريك.' },
  loading: { en: 'Downloading the 3D kitchen model…', ar: 'جار تنزيل نموذج المطبخ ثلاثي الأبعاد…' },
  slow: { en: 'Still downloading. This can take longer on a slow connection.', ar: 'التنزيل مستمر. قد يستغرق وقتاً أطول عند بطء الاتصال.' },
  preparing: { en: 'Preparing the 3D view…', ar: 'جار تجهيز العرض ثلاثي الأبعاد…' },
  failed: { en: 'The model could not load. Try again or open the kitchen plan.', ar: 'تعذّر تحميل النموذج. أعد المحاولة أو افتح مخطط المطبخ.' },
  webgl: { en: '3D rendering is unavailable in this browser. You can still open the kitchen plan.', ar: 'العرض ثلاثي الأبعاد غير متاح في هذا المتصفح. يمكنك فتح مخطط المطبخ.' },
  context: { en: 'The 3D view stopped. Reload it or open the kitchen plan.', ar: 'توقف العرض ثلاثي الأبعاد. أعد تحميله أو افتح مخطط المطبخ.' },
  local: { en: 'Open the self-contained viewer to use 3D offline.', ar: 'افتح نسخة العارض المخصصة للعمل دون اتصال لتشغيل النموذج.' },
  retry: { en: 'Try again', ar: 'أعد المحاولة' },
  reload: { en: 'Reload 3D viewer', ar: 'أعد تحميل العارض' },
  resume: { en: 'Keep current layout', ar: 'ابق على المخطط الحالي' },
  plan: { en: 'Open plan', ar: 'افتح المخطط' },
  offline: { en: 'Download offline viewer', ar: 'نزّل العارض دون اتصال' },
};
const EXT = [  // exterior annotations: x, depth, up, en, ar
  [1.42, -0.25, 2.25, '1 Order & pay', '1 الطلب والدفع'],
  [2.27, -0.25, 2.25, '2 Pick up', '2 الاستلام'],
  [0.52, -0.25, 1.2, 'Staff door + deliveries', 'باب الموظفين والتوريد'],
  [2.35, -0.25, 0.35, 'LPG locker (opens outward)', 'خزانة الغاز (تُفتح للخارج)'],
  [2.38, -0.3, 2.45, 'Kitchen exhaust louvre', 'مخرج شفط المطبخ'],
  [0.5, -0.3, 2.45, 'Fresh-air intake', 'مدخل هواء نقي'],
  [3.25, -3.1, 1.75, 'Delivery riders wait here', 'انتظار عمال التوصيل'],
];

const mobileGraphics = !shot && matchMedia('(max-width: 800px), (pointer: coarse)').matches;
const scene = new THREE.Scene();
const inner = [], strips = [];
let renderer, hemi, sun, contactShadow;

function initGraphics() {
  // Keep the last frame visible when WebKit composites an idle canvas.
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  document.getElementById('stage').appendChild(renderer.domElement);

  scene.background = new THREE.Color(0xfffaef);
  // A soft contact shadow grounds the freestanding model, including on phones.
  // One small alpha texture avoids another per-frame shadow or post-processing pass.
  const shadow = canvasTex(128, (g, n) => {
    const grad = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2);
    grad.addColorStop(0, '#241d17aa');
    grad.addColorStop(0.55, '#241d1744');
    grad.addColorStop(1, '#241d1700');
    g.fillStyle = grad;
    g.fillRect(0, 0, n, n);
  });
  contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(site.W * 2.15, site.D * 1.65),
    new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, toneMapped: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.copy(P(CX + 0.1, site.D * 0.43, -site.step - 0.003));
  scene.add(contactShadow);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  // Long neutral reflection cards reveal curved steel edges without external HDR files.
  for (const [x, y, z, w, h, d] of [[-7, 5, 2, 0.1, 7, 1.5], [5, 6, -3, 0.1, 8, 2], [0, 9, 0, 5, 0.1, 2]]) {
    const card = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5) }));
    card.position.set(x, y, z); environment.add(card);
  }
  scene.environment = pmrem.fromScene(environment, 0.025).texture;
  environment.dispose(); pmrem.dispose();
  scene.environmentIntensity = 0.55;

  hemi = new THREE.HemisphereLight(0xdfeaf5, 0x8a8172, 0.9);
  scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffeccf, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobileGraphics ? 1024 : 2048, mobileGraphics ? 1024 : 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 0.5, far: 40 });
  scene.add(sun); scene.add(sun.target);
  RectAreaLightUniformsLib.init();
  for (const depth of [1.15, 3.45]) {
    const light = new THREE.RectAreaLight(0xfff4e3, 0, 1.8, 0.24);
    light.position.copy(P(CX, depth, site.H - 0.08)); light.lookAt(P(CX, depth, 0)); scene.add(light); strips.push(light);
  }
  [[CX, 1.0], [CX, 2.6], [CX, 4.1]].forEach(([x, d]) => {
    const l = new THREE.PointLight(0xfff1dc, 0, 7, 1.6); l.position.copy(P(x, d, 2.75)); l.castShadow = !mobileGraphics && d > 2 && d < 3; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; scene.add(l); inner.push(l);
  });
  renderer.domElement.addEventListener('webglcontextlost', () => {
    graphicsAvailable = false;
    activeDownload?.abort();
    showFailure('context', variant, () => location.reload(), 'reload');
  });
}

// ---------- surface detail: procedural textures, world-space UVs, edge lines ----------
function canvasTex(size, draw, metres) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData.metres = metres;
  return t;
}
let seed = 27112026;
function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
function noise(g, n, count, alpha, light) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = `rgba(${light ? 255 : 0},${light ? 255 : 0},${light ? 255 : 0},${random() * alpha})`;
    g.fillRect(random() * n, random() * n, 1 + random() * 2, 1 + random() * 2);
  }
}
function tiles(cols, rows, base, grout, vary, offset) {
  return (g, n) => {
    g.fillStyle = grout; g.fillRect(0, 0, n, n);
    const w = n / cols, h = n / rows;
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
      const v = Math.round((random() - 0.5) * vary);
      g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`;
      const x = c * w + (offset && r % 2 ? w / 2 : 0);
      g.fillRect(x + 1.5, r * h + 1.5, w - 3, h - 3);
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 1.5, r * h + 1.5, w - 3, 2);
    }
    noise(g, n, 1500, 0.04, false);
  };
}
const TEX = {
  tile: canvasTex(512, tiles(4, 8, [236, 240, 236], '#9aa39c', 8, true), 0.8),           // 20 x 10 cm wall tile
  floor: canvasTex(512, tiles(2, 2, [112, 118, 116], '#4c5150', 14, false), 0.6),        // 30 cm floor tile
  pave: canvasTex(512, tiles(4, 4, [176, 172, 162], '#8f8b82', 22, true), 0.8),          // 20 cm pavers
  stone: canvasTex(256, (g, n) => { g.fillStyle = '#333832'; g.fillRect(0, 0, n, n); noise(g, n, 3600, 0.09, true); noise(g, n, 3000, 0.25, false); }, 0.5),
  asphalt: canvasTex(256, (g, n) => { g.fillStyle = '#3d3d40'; g.fillRect(0, 0, n, n); noise(g, n, 7000, 0.2, true); noise(g, n, 5000, 0.3, false); }, 0.6),
  carton: canvasTex(256, (g, n) => { g.fillStyle = '#b98d5c'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 4) { g.fillStyle = `rgba(90,60,30,${0.05 + random() * 0.06})`; g.fillRect(0, y, n, 1); } g.fillStyle = 'rgba(70,45,20,0.5)'; g.fillRect(0, n * 0.46, n, n * 0.08); }, 0.45),
  context: canvasTex(256, (g, n) => { g.fillStyle = '#cfcbc1'; g.fillRect(0, 0, n, n); noise(g, n, 4000, 0.07, false); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, 0, n, 2); g.fillRect(0, n / 2, n, 2); }, 1.2),
  shutter: canvasTex(128, (g, n) => { for (let y = 0; y < n; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#d6d6d2'); gr.addColorStop(0.7, '#a9a9a5'); gr.addColorStop(1, '#6f6f6c'); g.fillStyle = gr; g.fillRect(0, y, n, 16); } }, 0.5),
  leaf: canvasTex(128, (g, n) => { g.fillStyle = '#3d6a35'; g.fillRect(0, 0, n, n); for (let i = 0; i < 500; i++) { g.fillStyle = ['#2d5529', '#4d8243', '#6a9a50'][i % 3]; g.beginPath(); g.arc(random() * n, random() * n, 2 + random() * 4, 0, 7); g.fill(); } }, 0.9),
  trunk: canvasTex(128, (g, n) => { g.fillStyle = '#5a4636'; g.fillRect(0, 0, n, n); for (let x = 0; x < n; x += 3) { g.fillStyle = `rgba(30,20,10,${random() * 0.35})`; g.fillRect(x, 0, 1 + random() * 2, n); } }, 0.5),
};
const TINT = { tile: 0xffffff, floor: 0xffffff, pave: 0xffffff, stone: 0xffffff, asphalt: 0xffffff, carton: 0xffffff, context: 0xffffff, shutter: 0xffffff, leaf: 0xffffff, trunk: 0xffffff };

function worldUV(geo, metres) {
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = pos.getX(i); v = pos.getZ(i); }
    else if (ax >= az) { u = pos.getZ(i); v = pos.getY(i); }
    else { u = pos.getX(i); v = pos.getY(i); }
    uv[i * 2] = u / metres; uv[i * 2 + 1] = v / metres;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
function polish(o, matCache) {
  const name = o.material.name;
  // Keep the small lettering and brand colours legible under bright exterior lights.
  if (name.startsWith('t_') && o.material.map) {
    matCache[name] ||= new THREE.MeshBasicMaterial({
      name, map: o.material.map, side: o.material.side, toneMapped: false
    });
    o.material = matCache[name];
    return;
  }
  if (!matCache[name]) {
    const m = o.material.clone();
    if (TEX[name]) { m.map = TEX[name]; m.color.set(TINT[name]); }
    if (name === 'tile') { m.roughness = 0.22; }
    if (name === 'floor') { m.roughness = 0.55; }
    if (['steel', 'steel_edge', 'steel_dark', 'alu'].includes(name)) {
      m.metalness = name === 'alu' ? 0.88 : 0.96;
      m.roughness = { steel: 0.34, steel_edge: 0.20, steel_dark: 0.44, alu: 0.38 }[name];
      m.envMapIntensity = name === 'steel_dark' ? 0.9 : 1.15;
      // Packed glTF roughness/metalness and brush normals come from build_model.py.
      for (const t of [m.roughnessMap, m.metalnessMap, m.normalMap]) if (t) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; }
    }
    if (name === 'paint') { m.color.set(0xf3ead6); m.roughness = 0.9; }
    if (name === 'glass') { m.opacity = 0.13; m.roughness = 0.06; m.metalness = 0; m.envMapIntensity = 0.7; m.color.set(0xc1dce0); }
    if (name === 'display') { m.emissive.set(0x41ccb0); m.emissiveIntensity = 0.7; }
    if (name === 'forest' || name === 'lime') { m.roughness = 0.45; }
    if (name === 'white' || name === 'poly') { m.roughness = 0.35; }
    if (name === 'black') { m.roughness = 0.35; m.metalness = 0.3; }
    if (name.startsWith('f_')) { m.roughness = 0.6; }
    matCache[name] = m;
  }
  o.material = matCache[name];
  const metres = TEX[name] ? TEX[name].userData.metres : 0;
  if (metres) worldUV(o.geometry, metres);
}
const edgeMat = new THREE.LineBasicMaterial({ color: 0x1c2620, transparent: true, opacity: 0.12 });
function addEdges(o, layer) {
  if (!['equip', 'mep', 'shelves', 'highshelf', 'front'].includes(layer)) return;
  if (o.material.transparent || /^(f_|cloth|skin|carton|t_|steel_edge)/.test(o.material.name)) return;
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 50), edgeMat);
  e.raycast = () => {}; o.add(e);
}

let camera, controls, root;
let layers = {};
const labelNodes = [];
const $ = (id) => document.getElementById(id);
const overlay = $('labels');
const offline = Boolean(window.EASYFOOD_MODELS);
let graphicsAvailable = false;
let activeDownload;
let releaseModel;
let renderPending = false;

function setControlsEnabled(enabled) {
  $('b-menu').hidden = !enabled;
  $('tour').hidden = !enabled;
  $('ui').inert = !enabled;
  $('ui').style.visibility = enabled ? '' : 'hidden';
}

function setStatus(message) {
  $('loading').classList.toggle('busy', ['loading', 'slow', 'preparing'].includes(message));
  $('status').textContent = T[message][lang];
  $('loading').hidden = false;
}

function showFailure(message, layout, retry, retryLabel = 'retry', canResume = false) {
  window.__ready = false;
  setControlsEnabled(false);
  setStatus(message);
  const base = location.protocol === 'file:'
    ? 'https://amerkallajo.github.io/easy-food/easy-food-kitchen-package/model/viewer/'
    : location.href;
  const preview = $('preview');
  // Use sibling plans online and keep the downloaded viewer self-contained.
  preview.hidden = offline || location.protocol === 'file:';
  const plan = $('preview-link');
  plan.href = new URL('../../plans/layout-' + layout + '.png', base);
  plan.textContent = T.plan[lang] + ' ' + layout;
  if (!preview.hidden) {
    preview.src = plan.href;
    preview.alt = plan.textContent;
  }
  const offlineLink = $('offline-link');
  offlineLink.hidden = offline;
  offlineLink.href = new URL('viewer-offline.html', base);
  offlineLink.textContent = T.offline[lang];
  const button = $('b-retry');
  button.hidden = !retry;
  button.onclick = retry;
  button.textContent = T[retryLabel][lang];
  const resume = $('b-resume');
  resume.hidden = !canResume;
  resume.textContent = T.resume[lang];
  resume.onclick = () => {
    window.__ready = true;
    $('loading').hidden = true;
    setControlsEnabled(true);
    $('b-menu').focus();
  };
  $('recovery').hidden = false;
}

function b64ToBuffer(b64) {
  const bin = atob(b64); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8.buffer;
}

function describeView() {
  const v = VIEWS[viewName];
  $('current-view').textContent = viewLabel(viewName);
  $('current-number').textContent = variant + '  ·  ' + String(tour.indexOf(viewName) + 1).padStart(2, '0') + ' / ' + tour.length;
  $('b-reset').setAttribute('aria-label', T.reset[lang] + ' · ' + viewLabel(viewName));
  $('b-reset').title = T.reset[lang];
  $('title').textContent = lang === 'ar' ? `إيزي فود - المخطط ${variant} - ${v.ar}` : `Easy Food - Layout ${variant} - ${v.en}`;
  document.title = $('title').textContent;
  $('note').textContent = T.note[lang];
  $('lg-raw').textContent = T.raw[lang]; $('lg-rte').textContent = T.rte[lang]; $('lg-staff').textContent = T.staff[lang];
  $('t-view').textContent = T.view[lang]; $('t-layers').textContent = T.layers[lang]; $('t-help').textContent = T.help[lang];
  buildLabels(v.labels);
  document.querySelectorAll('#views button').forEach(button => {
    const current = button.dataset.v === viewName;
    button.classList.toggle('on', current);
    button.setAttribute('aria-pressed', current);
  });
  $('legend').style.display = v.labels === 'stations' ? 'block' : 'none';
}

function applyView(name) {
  viewName = name;
  const v = VIEWS[name];
  const pos = variant === 'B' && v.posB ? v.posB : v.pos;
  const target = variant === 'B' && v.tgtB ? v.tgtB : v.tgt;
  camera = v.ortho
    ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60)
    : new THREE.PerspectiveCamera(v.fov, 1, 0.05, 80);
  camera.position.copy(pos);
  if (v.up) camera.up.set(...v.up); else camera.up.set(0, 1, 0);
  camera.lookAt(target);
  if (controls) controls.dispose();
  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target); controls.update();
  for (const [ln, objs] of Object.entries(layers)) objs.forEach(o => (o.visible = !v.hide.includes(ln)));
  markLayers();
  if (v.interior) {
    sun.intensity = 0.15; hemi.intensity = 0.24; inner.forEach(l => (l.intensity = 2.7)); strips.forEach(l => (l.intensity = 3.0)); scene.background.set(0xdfe8ee); scene.environmentIntensity = 0.8;
    sun.position.copy(P(-3, -8, 7));
  } else if (v.exterior) {
    sun.intensity = 2.7;
    hemi.intensity = 0.45;
    inner.forEach(l => (l.intensity = 4.0));
    scene.background.set(0xe4dfd5);
    scene.environmentIntensity = 0.48;
    strips.forEach(l => (l.intensity = 2.0));
    sun.position.copy(P(-5, -9, 9));
    if (name === 'storefront') scene.background.set(0xfffaef);
  } else {
    sun.intensity = 3.0; hemi.intensity = 0.42; inner.forEach(l => (l.intensity = 0)); scene.background.set(0xfffaef); scene.environmentIntensity = 0.75;
    strips.forEach(l => (l.intensity = 0));
    sun.position.copy(P(5, -5, 10));
  }
  sun.target.position.copy(P(CX, 2.5, 0));
  describeView();
  renderer.shadowMap.needsUpdate = true;
  resize();
  controls.addEventListener('change', mobileGraphics ? renderMotion : requestRender);
}

function mk(html, cls, pos, obj) {
  const el = document.createElement('div'); el.className = 'lab ' + (cls || '');
  el.dir = lang === 'ar' ? 'rtl' : 'ltr';
  el.innerHTML = html; overlay.appendChild(el);
  labelNodes.push({ el, pos, obj });
}

function buildLabels(mode) {
  overlay.innerHTML = ''; labelNodes.length = 0;
  if (mode === 'equip' || mode === 'codes') {
    root.traverse(o => {
      const e = o.userData;
      if (e && e.code && e.anchor) {
        const name = lang === 'ar' ? e.label_ar : e.label;
        mk(mode === 'codes' ? `<b>${e.code}</b>` : `<b>${e.code}</b> ${name}`, '', new THREE.Vector3(...e.anchor), o);
      }
    });
  } else if (mode === 'wc') {
    mk(lang === 'ar' ? `حمّام محفوظ · ${site.wc_w.toFixed(2)} × ${site.wc_d.toFixed(2)} م افتراضي` : `Retained WC · ${site.wc_w.toFixed(2)} × ${site.wc_d.toFixed(2)} m assumed`, 'ex', P(site.wc_w / 2, site.wc_y0 + 0.65, 1.28));
    mk(lang === 'ar' ? 'باب أكورديون · بلا قوس فتح بالممر' : 'Accordion door · no hinged aisle sweep', '', P(site.wc_w, site.wc_y0 + 0.48, 1.05));
  } else if (mode === 'stations') {
    for (const s of modelStore[variant].stations) {
      const txt = lang === 'ar' ? s[4] : s[3];
      const n = txt.split(' ')[0]; const cooked = +n >= 5;
      mk(`<i class="${cooked ? 'rte' : 'raw'}">${n}</i>${txt.slice(n.length)}`, 'st', new THREE.Vector3(s[0], s[1], s[2]));
    }
  } else if (mode === 'ext' && variant === 'A') {
    for (const e of EXT) mk(lang === 'ar' ? e[4] : e[3], 'ex', P(e[0], e[1], e[2]));
  }
}

function placeLabels() {
  if (labelsHidden || !labelNodes.length) return;
  const w = innerWidth, h = innerHeight;
  const occupied = [];
  // Batch all layout reads. Labels stay aligned to their anchors as the camera moves.
  const sizes = labelNodes.map(({ el }) => [el.offsetWidth, el.offsetHeight]);
  labelNodes.forEach(({ el, pos, obj }, index) => {
    const p = pos.clone().project(camera);
    const x = (p.x + 1) * w / 2;
    const y = (1 - p.y) * h / 2;
    const [width, height] = sizes[index];
    el.style.visibility = 'hidden';
    if (p.z >= 1 || p.z < -1 || obj?.visible === false || x < 0 || x > w || y < 0 || y > h) return;
    const left = Math.max(4, Math.min(w - width - 4, x - width / 2));
    const right = left + width;
    for (const step of [0, -1, 1, -2, 2, -3, 3]) {
      const cy = y + step * (height + 5);
      const top = cy - height / 2;
      const bottom = top + height;
      if (top < 0 || bottom > h) continue;
      if (occupied.some(b => left < b.right + 3 && right + 3 > b.left && top < b.bottom + 3 && bottom + 3 > b.top)) continue;
      occupied.push({ left, right, top, bottom });
      el.style.left = left + width / 2 + 'px';
      el.style.top = cy + 'px';
      el.style.setProperty('--leader', Math.max(0, Math.abs(y - cy) - height / 2) + 'px');
      el.classList.toggle('below', step > 0);
      el.style.visibility = 'visible';
      break;
    }
  });
}

function resize() {
  if (!camera || !graphicsAvailable) return;
  const w = innerWidth, h = innerHeight, aspect = w / h;
  const view = VIEWS[viewName];
  if (camera.isOrthographicCamera) {
    const extent = view.ortho * Math.max(1, 1.75 / aspect);
    Object.assign(camera, { left: -extent * aspect, right: extent * aspect, top: extent, bottom: -extent });
  } else {
    camera.aspect = aspect;
    // Fit the overview across a portrait screen without moving the orbit target.
    if (viewName === 'storefront') {
      // Leave room for the projecting blade sign and the step on narrow phones.
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.38, 0.29 / aspect)));
    } else if (aspect < 1 && view.fov <= 44) {
      const halfWidth = Math.tan(THREE.MathUtils.degToRad(Math.max(40, view.fov) / 2));
      camera.fov = Math.min(85, THREE.MathUtils.radToDeg(2 * Math.atan(halfWidth / aspect)));
    } else {
      camera.fov = aspect < 1 ? Math.min(75, view.fov * 1.5) : view.fov;
    }
  }
  camera.updateProjectionMatrix();
  requestRender();
}

// OrbitControls emits changes for drag, pinch and wheel. Restore detail once
// movement stops, without a permanent animation loop or new texture downloads.
let settleTimer;
let moving = false;
function renderMotion() {
  clearTimeout(settleTimer);
  moving = true;
  requestRender();
}

const bufferSize = new THREE.Vector2();
function fitDrawingBuffer() {
  const w = innerWidth, h = innerHeight;
  let ratio = Math.min(devicePixelRatio, 2);
  if (shot) ratio = 1;
  else if (mobileGraphics) {
    // Bound MSAA colour/depth memory on tablets and memory-constrained phones.
    const pixels = navigator.deviceMemory <= 2 ? 1_000_000 : 2_000_000;
    ratio = Math.min(devicePixelRatio, moving ? 1.25 : 3, Math.sqrt(pixels / (w * h)));
  }
  renderer.getSize(bufferSize);
  if (bufferSize.x !== w || bufferSize.y !== h || renderer.getPixelRatio() !== ratio) {
    renderer.setDrawingBufferSize(w, h, ratio);
  }
}

function requestRender() {
  if (renderPending || !graphicsAvailable) return;
  renderPending = true;
  requestAnimationFrame(() => {
    renderPending = false;
    if (!graphicsAvailable) return;
    try {
      fitDrawingBuffer();
      renderer.render(scene, camera);
      placeLabels();
      // Start the idle delay after the lighter frame is drawn. On slower devices
      // an animation frame can take longer to arrive than the entire delay.
      if (moving) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          moving = false;
          requestRender();
        }, 180);
      }
      if ($('loading').hidden || !$('recovery').hidden || activeDownload) return;
      $('loading').hidden = true;
      setControlsEnabled(true);
      window.__ready = true;
    } catch (error) {
      console.error('Easy Food 3D rendering failed', error);
      graphicsAvailable = false;
      activeDownload?.abort();
      showFailure('context', variant, () => location.reload(), 'reload');
    }
  });
}

function markLayers() {
  contactShadow.visible = layers.shell[0].visible && !layers.site[0].visible;
  document.querySelectorAll('#layers button').forEach(button => {
    const on = layers[button.dataset.l][0].visible;
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', on);
  });
}

function buildUi() {
  const vb = $('views'); vb.innerHTML = '';
  for (const k of tour) {
    const b = document.createElement('button'); b.textContent = viewLabel(k); b.dataset.v = k;
    b.onclick = () => {
      applyView(k);
      if (matchMedia('(max-width: 760px), (max-height: 460px)').matches) showPanel(false, true);
    };
    vb.appendChild(b);
  }
  const lb = $('layers'); lb.innerHTML = '';
  for (const k of Object.keys(layers).sort()) {
    const b = document.createElement('button'); b.textContent = layerLabels[k]?.[lang === 'ar' ? 1 : 0] || k; b.dataset.l = k;
    b.onclick = () => {
      const on = !layers[k][0].visible;
      layers[k].forEach(o => (o.visible = on));
      markLayers();
      renderer.shadowMap.needsUpdate = true;
      requestRender();
    };
    lb.appendChild(b);
  }
  $('b-lang').textContent = lang === 'ar' ? 'English' : 'العربية';
  $('b-lang').onclick = () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    updateLanguage();
    buildUi();
    markLayers();
    describeView();
    requestRender();
  };
  $('b-layout').textContent = `${T.layout[lang]} ${variant === 'A' ? 'B' : 'A'}`;
  $('b-layout').onclick = () => load(variant === 'A' ? 'B' : 'A');
}

function installModel(model, layout) {
  const materials = new Set(), geometries = new Set();
  const materialCache = Object.create(null);
  const edges = [];
  const modelLayers = {};
  model.traverse(o => {
    const layer = o.userData.layer;
    if (layer) (modelLayers[layer] ||= []).push(o);
    if (!o.isMesh) return;
    materials.add(o.material);
    geometries.add(o.geometry);
    o.castShadow = !o.material.transparent && !o.material.map;
    o.receiveShadow = true;
    if (o.material.map) o.material.map.anisotropy = 8;
    polish(o, materialCache);
    if (o.material.transparent) o.material.depthWrite = false;
    if (!mobileGraphics) {
      let parent = o;
      while (parent && !parent.userData.layer) parent = parent.parent;
      edges.push([o, parent?.userData.layer]);
    }
  });
  for (const [mesh, layer] of edges) {
    addEdges(mesh, layer);
    for (const child of mesh.children) {
      if (child.isLineSegments && child.material === edgeMat) geometries.add(child.geometry);
    }
  }
  const textures = new Set();
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value);
    }
  }

  if (root) releaseModel();
  releaseModel = () => {
    scene.remove(model);
    for (const geometry of geometries) geometry.dispose();
    for (const material of [...materials, ...Object.values(materialCache)]) material.dispose();
    const bitmaps = new Set();
    for (const texture of textures) {
      if (typeof texture.image?.close === 'function') bitmaps.add(texture.image);
      texture.dispose();
    }
    for (const bitmap of bitmaps) bitmap.close();
  };
  root = model;
  variant = layout;
  layers = modelLayers;
  scene.add(root);
  buildUi();
  applyView(viewName);
}

async function downloadModel(layout, signal) {
  const url = '../easy-food-kitchen-' + layout + '.glb';
  let response;
  if (typeof DecompressionStream === 'function') {
    response = await fetch(url + '.gz', { signal });
    if (response.ok) {
      // Some static hosts set Content-Encoding and the browser already decoded the file.
      const blob = await response.blob();
      const [a, b] = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
      if (a !== 0x1f || b !== 0x8b) return blob.arrayBuffer();
      return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
  }
  // Keep the original GLB usable on older browsers and mirrors missing the compressed file.
  if (!response || response.status === 404) response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Model download returned HTTP ' + response.status);
  return response.arrayBuffer();
}

async function load(layout) {
  if (activeDownload || !graphicsAvailable) return;
  window.__ready = false;
  setControlsEnabled(false);
  $('preview').hidden = true;
  $('recovery').hidden = true;
  setStatus(offline ? 'preparing' : 'loading');
  const controller = new AbortController();
  activeDownload = controller;
  const slow = offline ? undefined : setTimeout(() => setStatus('slow'), 12000);
  const deadline = offline ? undefined : setTimeout(() => controller.abort(), 90000);
  let gltf;
  try {
    const data = offline
      ? b64ToBuffer(modelStore[layout].glb)
      : await downloadModel(layout, controller.signal);
    clearTimeout(slow);
    clearTimeout(deadline);
    if (!graphicsAvailable) return;
    setStatus('preparing');
    gltf = await new GLTFLoader().parseAsync(data, '');
  } catch (error) {
    if (graphicsAvailable) {
      console.error('Easy Food 3D model failed to load', error);
      showFailure('failed', layout, () => load(layout), 'retry', Boolean(root));
      if (root) $('b-retry').focus();
    }
    return;
  } finally {
    clearTimeout(slow);
    clearTimeout(deadline);
    activeDownload = undefined;
  }
  if (!graphicsAvailable) return;
  try {
    installModel(gltf.scene, layout);
  } catch (error) {
    console.error('Easy Food 3D scene setup failed', error);
    graphicsAvailable = false;
    showFailure('context', layout, () => location.reload(), 'reload');
  }
}

let labelsHidden = !shot && matchMedia('(max-width: 640px)').matches;
function syncLabels() {
  document.body.classList.toggle('no-annotations', labelsHidden);
  $('b-labels').textContent = T[labelsHidden ? 'show' : 'hide'][lang];
  $('b-labels').setAttribute('aria-pressed', !labelsHidden);
}

function showPanel(open, returnFocus = false) {
  $('ui').hidden = !open;
  document.body.classList.toggle('menu-open', open);
  $('b-menu').setAttribute('aria-expanded', open);
  $('b-menu-text').textContent = T[open ? 'close' : 'controls'][lang];
  if (returnFocus) $('b-menu').focus();
}

$('b-labels').onclick = () => { labelsHidden = !labelsHidden; syncLabels(); placeLabels(); };
$('b-menu').onclick = () => showPanel($('ui').hidden);
document.addEventListener('pointerdown', event => {
  if (!$('ui').hidden && !$('ui').contains(event.target) && !$('b-menu').contains(event.target)) showPanel(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('ui').hidden) showPanel(false, true);
});

function stepView(offset) {
  applyView(tour[(tour.indexOf(viewName) + offset + tour.length) % tour.length]);
}
$('b-prev').onclick = () => stepView(-1);
$('b-next').onclick = () => stepView(1);
$('b-reset').onclick = () => applyView(viewName);

function updateLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  showPanel(!$('ui').hidden);
  syncLabels();
  $('settings-title').textContent = T.settings[lang];
  $('tour').setAttribute('aria-label', T.view[lang]);
  for (const id of ['prev', 'next']) {
    const button = $('b-' + id);
    button.title = T[id][lang];
    button.setAttribute('aria-label', button.title);
  }
  $('home-text').textContent = T.home[lang];
}

updateLanguage();
if (location.protocol === 'file:') $('home-link').href = 'https://amerkallajo.github.io/easy-food/';
document.body.classList.toggle('shot', shot);
if (!offline && location.protocol === 'file:') {
  showFailure('local', variant);
} else {
  try {
    initGraphics();
    graphicsAvailable = true;
    addEventListener('resize', resize);
    document.fonts.addEventListener('loadingdone', placeLabels);
    load(variant);
  } catch (error) {
    console.warn('Easy Food 3D graphics unavailable', error);
    showFailure('webgl', variant, () => location.reload(), 'reload');
  }
}
