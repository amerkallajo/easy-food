(() => {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'en' ? 'en' : 'ar';
  const t = (ar, en) => lang === 'ar' ? ar : en;
  const $ = selector => document.querySelector(selector);
  const modes = [...document.querySelectorAll('[data-mode]')];
  let mode = modes.find(button => button.dataset.mode === params.get('mode'))?.dataset.mode || 'concept';
  const kitchen = 'easy-food-kitchen-package/';
  const previewDir = 'assets/img/gallery/';
  const scenes = [
    {
      file: '01-A-cutaway-3d', view: 'cutaway', image: 'cutaway-1587',
      title: t('المطبخ من الداخل', 'The kitchen in cutaway'),
      caption: t('يمتدّ خط التحضير على طول الممر، من الطبخ في الخلف إلى تجميع الوجبات عند نافذتي الخدمة.',
        'Follow the counter from the cooking station at the back to meal assembly by the two service windows.')
    },
    {
      file: '02-A-top-down-cutaway', view: 'top', image: 'topdown-1585',
      title: t('المسقط العلوي', 'From above'),
      caption: t('يظهر الشارع يمين الصورة. يفصل الممر بين خطّ العمل والبرّادات ويصل إلى الحمّام في الزاوية الخلفية.',
        'The street is on the right. The aisle separates the prep line from the refrigerators and leads to the rear restroom.')
    },
    {
      file: '03-A-interior-from-door', view: 'interior_front', image: 'interior-door-1587',
      title: t('من باب الموظفين', 'At the staff entrance'),
      caption: t('تواجه البرّادات على اليسار طاولة المكوّنات المبردة على اليمين. وفي نهاية الخط تظهر منطقة الطبخ تحت الشفّاط.',
        'Refrigerators on the left face the chilled ingredient counter. Farther down the line, the hood sits over the cooking station.')
    },
    {
      file: '04-A-interior-from-back', view: 'interior_back', image: 'interior-back-1587',
      title: t('باتجاه الشارع', 'Looking out to the street'),
      caption: t('من منطقة الطبخ يظهر مسار الوجبة نحو طاولة التجميع ثم نافذة الاستلام المطلة على الرصيف.',
        'From the cooking station, look past the assembly counter to the pickup window facing the sidewalk.')
    },
    {
      file: '05-A-exterior-signage-order-collect', view: 'exterior',
      photo: 'assets/daylight/window.webp',
      title: t('واجهة شارع البرازيل', 'Brazil Street storefront'),
      caption: t('تحت لافتة إيزي فود شبّاك للطلب والدفع وشبّاك تاني للاستلام، وعلى اليسار باب الموظفين.',
        'Below the Easy Food sign, separate order and pickup windows sit beside the staff entrance.')
    },
    {
      file: '06-A-staff-and-food-flow', view: 'flow',
      title: t('ثلاث محطات عمل', 'Three workstations'),
      caption: t('يتوزّع الفريق بين الطبخ في الخلف وتجميع الوجبات في الوسط وتسليمها عند الواجهة. يبيّن النموذج مسار المكوّنات بين المحطات.',
        'The team cooks at the back, assembles meals in the middle and serves them at the front. The model traces the ingredients along the line.')
    },
    {
      file: '07-B-cutaway-3d', view: 'cutaway',
      title: t('الطبخ عند الواجهة', 'Cooking up front'),
      caption: t('ينقل البديل موقد الطبخ والشفّاط إلى المقدمة، ويجمع الطلب والاستلام عند نافذة واحدة.',
        'The alternative layout moves the stove and hood to the front. Customers order and collect meals at a single window.')
    },
    {
      file: '08-B-staff-and-food-flow', view: 'flow',
      title: t('حركة الفريق في البديل', 'Staff movement in layout B'),
      caption: t('تبدأ التجهيزات في الخلف. تتقارب محطتا الطبخ والتسليم في المقدمة ويتشارك العاملون الممرّ بينهما.',
        'Prep starts at the back. The cooking and handoff stations sit close together up front, with staff sharing the aisle.')
    },
    {
      file: '09-A-equipment-detail', view: 'equipment', image: 'equipment-1586',
      title: t('طاولة تجميع الوجبات', 'The assembly counter'),
      caption: t('تحفظ الأحواض المبردة المكوّنات خلف حاجز زجاجي، وتترك مساحة أمامها لتجميع الوجبات وتغليفها.',
        'Chilled pans hold the ingredients behind a glass screen, leaving counter space for assembly and wrapping.')
    },
    {
      file: '10-A-hood-filters-detail', view: 'hood_detail',
      title: t('الشفّاط فوق الموقد', 'Above the cooktop'),
      caption: t('تظهر فلاتر الدهون أسفل الشفّاط. يبقى مسار مجرى الهواء وموقع مخرجه بحاجة إلى معاينة في الموقع.',
        'Grease filters line the underside of the hood. The duct route and exhaust outlet still need an on-site check.')
    },
    {
      file: '11-A-retained-wc-accordion', view: 'wc',
      title: t('الزاوية الخلفية', 'The rear corner'),
      caption: t('يبقى الحمّام في الزاوية الخلفية اليسرى، مع باب قابل للطي لتوفير مساحة في الممرّ. أبعاده مبدئية.',
        'The restroom stays in the rear-left corner. A folding door keeps the aisle clear. The dimensions are provisional.')
    }
  ];
  let index = scenes.findIndex(scene => Number(scene.file.slice(0, 2)) === Number(params.get('scene')));
  if (index < 0) index = 0;
  document.documentElement.lang = lang;
  document.documentElement.dir = t('rtl', 'ltr');
  if (lang === 'en') {
    document.querySelectorAll('[data-en]').forEach(node => { node.textContent = node.dataset.en; });
    $('meta[name=description]').content = 'Explore eleven views of Easy Food in Damascus and compare each concept with the 3D model.';
    $('.language').lang = $('.language').hreflang = 'ar';
    $('.language').textContent = 'العربية';
    $('.folio-cross').href = 'layouts.html?lang=en';
    document.querySelectorAll('.home').forEach(node => { node.href = 'index.html?lang=en#place'; });
  }

  const dialog = $('dialog');
  const detail = $('.detail');
  const fullImage = $('.detail img');
  function setZoom(full) {
    detail.classList.toggle('full', full);
    $('#scale').textContent = full ? t('ملاءمة', 'Fit') : t('تكبير', 'Zoom in');
    detail.scrollLeft = (detail.scrollWidth - detail.clientWidth) / 2;
    detail.scrollTop = (detail.scrollHeight - detail.clientHeight) / 2;
  }
  $('#scale').onclick = fullImage.onclick = () => setZoom(!detail.classList.contains('full'));
  $('#close').onclick = () => dialog.close();
  dialog.onclose = () => fullImage.removeAttribute('src');

  function frame(scene, number, isModel) {
    const button = $('#frame').content.firstElementChild.cloneNode(true);
    const label = isModel ? t('النموذج', '3D render') : t('التصوّر', 'Concept');
    const original = isModel
      ? kitchen + `renders/${lang}/${scene.file}.png`
      : scene.photo || kitchen + `visualizations/photoreal-2026-11-16/images/${scene.file}.png`;
    const image = button.querySelector('img');
    image.alt = `${label} · ${scene.title}`;
    image.fetchPriority = 'high';
    if (isModel) {
      image.src = previewDir + number + '-' + lang + '.webp';
    } else if (scene.photo) {
      image.sizes = mode === 'compare' ? '(max-width: 640px) 95vw, 45vw' : '(max-width: 920px) 95vw, 62vw';
      image.srcset = 'assets/daylight/window-760.webp 760w, assets/daylight/window.webp 1448w';
      image.src = scene.photo;
    } else {
      image.src = scene.image ? 'assets/img/' + scene.image + '.webp' : previewDir + number + '.webp';
    }
    button.querySelector('.type').textContent = label;
    button.setAttribute('aria-label', t('تكبير ', 'Enlarge ') + image.alt);
    button.onclick = () => {
      $('#detail-title').textContent = fullImage.alt = image.alt;
      $('dialog a').href = original;
      fullImage.src = image.currentSrc || image.src;
      dialog.showModal();
      setZoom(false);
      // The selected preview stays visible while the original is fetched.
      const large = new Image();
      large.onload = () => {
        if (dialog.open && $('dialog a').href === large.src) {
          fullImage.src = large.src;
          setZoom(detail.classList.contains('full'));
        }
      };
      large.src = original;
    };
    return button;
  }

  const thumbs = scenes.map((scene, i) => {
    const number = scene.file.slice(0, 2);
    const thumb = document.createElement('button');
    thumb.title = number + ' · ' + scene.title;
    thumb.setAttribute('aria-label', thumb.title);
    const image = new Image();
    image.alt = '';
    image.fetchPriority = 'low';
    image.src = previewDir + number + '-thumb.webp';
    const tag = document.createElement('span');
    tag.textContent = number;
    thumb.append(image, tag);
    thumb.onclick = () => select(i);
    $('.strip').append(thumb);
    return thumb;
  });

  function select(i) {
    index = (i + scenes.length) % scenes.length;
    const scene = scenes[index];
    const [number, layout] = scene.file.split('-');
    const frames = [];
    if (mode !== 'model') frames.push(frame(scene, number, false));
    if (mode !== 'concept') frames.push(frame(scene, number, true));
    $('.frames').replaceChildren(...frames);
    $('.stage').classList.toggle('compare', mode === 'compare');
    $('.number').textContent = number;
    $('.layout').href = `layouts.html?lang=${lang}&m=${layout}`;
    $('.layout').textContent = t('التوزيع ', 'Layout ') + layout;
    $('#scene-title').textContent = scene.title;
    $('.caption').textContent = scene.caption;
    $('#viewer').href = kitchen + `model/viewer/viewer.html?lang=${lang}&m=${layout}&view=${scene.view}`;
    modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    thumbs.forEach((button, n) => button.setAttribute('aria-current', n === index));
    $('.stage').hidden = false;
    const strip = $('.strip');
    const active = thumbs[index].getBoundingClientRect();
    const bounds = strip.getBoundingClientRect();
    strip.scrollLeft += active.left - bounds.left + (active.width - bounds.width) / 2;
    const query = `&scene=${number}&mode=${mode}`;
    $('.language').href = '?lang=' + t('en', 'ar') + query;
    if (location.protocol !== 'file:') history.replaceState(null, '', '?lang=' + lang + query);
  }

  $('.prev').setAttribute('aria-label', t('المشهد السابق', 'Previous view'));
  $('.next').setAttribute('aria-label', t('المشهد التالي', 'Next view'));
  $('.prev').onclick = () => select(index - 1);
  $('.next').onclick = () => select(index + 1);
  $('#close').setAttribute('aria-label', t('إغلاق', 'Close'));
  modes.forEach(button => {
    button.onclick = () => {
      mode = button.dataset.mode;
      select(index);
    };
  });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      select(index + (event.key === t('ArrowLeft', 'ArrowRight') ? 1 : -1));
      if ($('.strip').contains(document.activeElement)) thumbs[index].focus({ preventScroll: true });
    }
  });
  // A swipe advances once. A tap still opens the full image and pinch zoom stays native.
  let start;
  const frames = $('.frames');
  frames.addEventListener('pointerdown', event => {
    start = event.isPrimary && event.pointerType !== 'mouse' ? event.clientX : undefined;
  });
  frames.addEventListener('pointercancel', () => { start = undefined; });
  frames.addEventListener('pointerup', event => {
    if (start === undefined) return;
    const dx = event.clientX - start;
    start = undefined;
    if (Math.abs(dx) > 50) select(index + ((dx > 0) === (lang === 'ar') ? 1 : -1));
  });
  select(index);
})();
