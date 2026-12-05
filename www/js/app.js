/* ============================================================
   صوت الصفاء — واجهة التطبيق
   ============================================================ */
(function () {
  'use strict';

  /* ============ بيانات الأصوات ============ */
  const S = [];
  const push = (o) => { S.push(o); return o; };

  /* سولفيجيو */
  [
    [174, 'التردد الأساسي', 'يُقال إنه يرتبط بالشعور بالراحة والأمان'],
    [285, 'التجدد', 'يُعتقد تقليديًا أنه مرتبط بالتجدد واستعادة التوازن'],
    [396, 'التحرر', 'يُقال إنه يرتبط بالتحرر من الخوف والذنب، ويُربط تقليديًا بجذر الشاكرات'],
    [417, 'التغيير', 'يُقال إنه يرتبط بتسهيل التغيير، ويُربط تقليديًا بالشاكرا العجزية'],
    [528, 'الحب والتحول', 'يُقال إنه مرتبط بالتحول والمحبة، ويُربط تقليديًا بالضفيرة الشمسية'],
    [639, 'الترابط', 'يُقال إنه مرتبط بالانسجام في العلاقات، ويُربط تقليديًا بشاكرا القلب'],
    [741, 'التعبير', 'يُقال إنه مرتبط بالتعبير وصفاء الذهن، ويُربط تقليديًا بشاكرا الحلق'],
    [852, 'الحدس', 'يُقال إنه مرتبط بالحدس والإحساس الداخلي، ويُربط تقليديًا بالعين الثالثة'],
    [963, 'الوعي الأعلى', 'يُقال إنه مرتبط بالوعي الروحي، ويُربط تقليديًا بشاكرا التاج']
  ].forEach(([hz, name, desc]) => push({
    id: 'f' + hz, kind: 'tone', hz, name, desc, tabs: ['solfeggio'], label: hz + ' Hz'
  }));

  /* الترددات الشفائية / الضبط الموسيقي */
  [
    [432, 'السلام والانسجام', 'ضبط موسيقي بديل شائع في مجتمعات الاسترخاء', 'هدوء عميق وتوازن داخلي'],
    [440, 'الضبط القياسي', 'معيار الضبط الموسيقي المتعارف عليه عالميًا'],
    [256, 'دو الوسطى', 'نغمة مرجعية موسيقية تقليدية'],
    [512, 'نغمة موسيقية', 'نغمة أعلى بأوكتاف من 256 هرتز'],
    [1000, 'نغمة اختبار', 'نغمة مرجعية تُستخدم في اختبارات الصوت'],
    [2000, 'نغمة اختبار عليا', 'نغمة مرجعية عالية للاختبار']
  ].forEach(([hz, name, desc, sub]) => push({
    id: 'f' + hz, kind: 'tone', hz, name, desc: sub || desc, tabs: ['healing'], label: hz + ' Hz', fullDesc: desc
  }));

  /* نطاقات المخ (دلتا/ثيتا/ألفا/بيتا/جاما)
     لكل نطاق نسختين: نبضات ثنائية الأذن (لازم سماعة ستيريو) ونبضات
     إيقاعية (isochronic) بتتسمع على أي سماعة. النغمة الحاملة ٢٠٠/٢٤٠ هرتز،
     وتردد النبض متوزع بالتساوي حوالين الحامل. */
  const BANDS = [
    ['delta', 2, 'دلتا', '0.5–4 هرتز', 'يُقال للنوم العميق'],
    ['theta', 6, 'ثيتا', '4–8 هرتز', 'يُقال للتأمل'],
    ['alpha', 10, 'ألفا', '8–13 هرتز', 'يُقال للاسترخاء'],
    ['beta', 16, 'بيتا', '13–30 هرتز', 'يُقال للتركيز'],
    ['gamma', 40, 'جاما', '30–50 هرتز', 'يُقال للانتباه']
  ];
  BANDS.forEach(([id, beat, name, range, desc]) => {
    push({
      id: 'b' + id, kind: 'binaural', hz: beat, beat, carrier: 200, unit: 'نبض',
      name: name + ' ثنائية', desc, tabs: ['bands', 'other'],
      label: beat + ' نبض/ثانية', stereo: true,
      fullDesc: 'نبضات ثنائية الأذن ' + range + ' · تحتاج سماعة ستيريو'
    });
    push({
      id: 'i' + id, kind: 'isochronic', hz: beat, beat, carrier: 240, unit: 'نبض',
      name: name + ' إيقاعية', desc, tabs: ['bands', 'other'],
      label: beat + ' نبض/ثانية',
      fullDesc: 'نبضات إيقاعية ' + range + ' · تشتغل على أي سماعة'
    });
  });

  /* رنين شومان: التردد الأساسي ٧.٨٣ هرتز وتوابعه المتعارف عليها */
  const SCHUMANN = [
    [7.83, 'الأساسي'],
    [14.3, 'التابع الأول'],
    [20.8, 'التابع الثاني'],
    [27.3, 'التابع الثالث'],
    [33.8, 'التابع الرابع']
  ];
  SCHUMANN.forEach(([hz, ord]) => {
    const key = String(hz).replace('.', '_');
    push({
      id: 'bsch' + key, kind: 'binaural', hz, beat: hz, carrier: 200, unit: 'نبض',
      name: 'شومان ' + hz + ' ثنائية', desc: 'رنين الأرض',
      tabs: ['bands', 'other'], label: hz + ' نبض/ثانية', stereo: true,
      fullDesc: 'رنين شومان ' + ord + ' · ثنائي الأذن · يحتاج سماعة ستيريو'
    });
    push({
      id: 'isch' + key, kind: 'isochronic', hz, beat: hz, carrier: 240, unit: 'نبض',
      name: 'شومان ' + hz + ' إيقاعية', desc: 'رنين الأرض',
      tabs: ['bands', 'other'], label: hz + ' نبض/ثانية',
      fullDesc: 'رنين شومان ' + ord + ' · نبضات إيقاعية · تشتغل على أي سماعة'
    });
  });

  /* تدرّج بطيء من نطاق لنطاق (فكرة تسلسلات Gnaural وSBaGen) */
  push({
    id: 'balpha2theta', kind: 'binaural', hz: 10, beat: 10, carrier: 200, unit: 'نبض',
    beatTo: 6, beatSec: 900, name: 'تدرّج ألفا إلى ثيتا',
    desc: 'ينزل من ١٠ لـ٦ في ١٥ دقيقة',
    tabs: ['bands'], label: '10 ← 6 نبض', stereo: true, fullDesc: 'ثنائية الأذن · تدرّج'
  });
  push({
    id: 'btheta2delta', kind: 'binaural', hz: 6, beat: 6, carrier: 200, unit: 'نبض',
    beatTo: 2, beatSec: 900, name: 'تدرّج ثيتا إلى دلتا',
    desc: 'ينزل من ٦ لـ٢ في ١٥ دقيقة',
    tabs: ['bands', 'sleep'], label: '6 ← 2 نبض', stereo: true, fullDesc: 'ثنائية الأذن · تدرّج'
  });
  push({
    id: 'ialpha2theta', kind: 'isochronic', hz: 10, beat: 10, carrier: 240, unit: 'نبض',
    rateTo: 6, beatSec: 900, name: 'تدرّج إيقاعي ألفا إلى ثيتا',
    desc: 'ينزل من ١٠ لـ٦ في ١٥ دقيقة',
    tabs: ['bands'], label: '10 ← 6 نبض', fullDesc: 'نبضات إيقاعية · تدرّج'
  });

  /* الضوضاء الملونة */
  [
    ['white', 'الضوضاء البيضاء', 'صوت واسع الترددات يُستخدم لإخفاء الأصوات المحيطة', ['other', 'sleep']],
    ['pink', 'الضوضاء الوردية', 'توزيع طاقة أكثر نعومة من البيضاء', ['other', 'sleep']],
    ['brown', 'الضوضاء البنية', 'صوت منخفض وعميق وناعم نسبيًا', ['other', 'sleep']],
    ['blue', 'الضوضاء الزرقاء', 'طاقتها تزيد مع الترددات العالية', ['other']]
  ].forEach(([id, name, desc, tabs]) => push({
    id: 'n' + id, kind: 'noise', noise: id, name, desc, tabs, label: 'ضوضاء'
  }));

  /* أصوات الطبيعة */
  [
    ['rain', 'المطر الهادئ', 'محاكاة صوتية للمطر من ضوضاء مفلترة', ['nature', 'sleep']],
    ['wind', 'نسيم الرياح', 'رياح متدرجة من ضوضاء بنية منخفضة', ['nature']],
    ['fire', 'موقد النار', 'خشخشة نار مع فرقعات عشوائية', ['nature', 'sleep']],
    ['ocean', 'أمواج البحر', 'مد وجزر بطيء من ضوضاء مفلترة', ['nature', 'sleep']],
    ['stream', 'جريان الماء', 'جدول ماء رقيق متغير الشدة', ['nature']],
    ['forest', 'أجواء الغابة', 'خلفية هادئة مع زقزقة متقطعة', ['nature']],
    ['night', 'أصوات الليل', 'ليل هادئ مع صرير الحشرات', ['nature', 'sleep']],
    ['bowl', 'وعاء تبتي', 'رنين أوعية صوتية بتضاؤل طويل', ['nature']],
    ['bells', 'أجراس هادئة', 'أجراس ناعمة متباعدة', ['nature']],
    ['thunder', 'عاصفة رعدية', 'مطر مع رعد بعيد', ['nature']]
  ].forEach(([id, name, desc, tabs]) => push({
    id: 's' + id, kind: 'nature', name, desc, tabs, label: 'طبيعة'
  }));

  /* موسيقى توليدية وأوعية غنائية — كلها مولّدة بالكود، مفيش أي ملف صوت */
  [
    ['gmusic', 'موسيقى هادية', 'بيانو وطبقات', { scale: 'D major pentatonic', root: 'D3' }],
    ['gpad', 'باد هادي', 'طبقات نغمية بطيئة', { scale: 'A minor pentatonic', root: 'A2', padOnly: true }],
    ['gpiano', 'بيانو هادي', 'نغمات متباعدة', { scale: 'D major pentatonic', root: 'D4', notesOnly: true, gapMin: 3.5, gapMax: 9 }]
  ].forEach(([id, name, desc, extra]) => push(Object.assign({
    id, kind: 'music', name, desc, tabs: ['music', 'other'], label: 'مولّد'
  }, extra)));
  push({
    id: 'gbowl', kind: 'modal', name: 'أوعية غنائية', desc: 'رنين بطيء',
    scale: 'D minor pentatonic', root: 'C3',
    tabs: ['music', 'other'], label: 'modal'
  });

  /* تسجيلات حقيقية — CC0 / ملك عام، مضغوطة Opus جوه التطبيق */
  [
    ['xrain', 'مطر حقيقي', 'تسجيل مطر', 'audio/rain.ogg'],
    ['xstream', 'جدول ماء حقيقي', 'تسجيل جدول', 'audio/stream.ogg'],
    ['xstorm', 'عاصفة حقيقية', 'مطر ورعد وعصافير', 'audio/storm.ogg']
  ].forEach(([id, name, desc, url]) => push({
    id, kind: 'sample', name, desc, url, tabs: ['nature', 'sleep'], label: 'تسجيل'
  }));

  /* مقاطع موسيقية جاهزة (لو فيه ملفات في audio/music + manifest)
     بتتحمّل عند الفتح، واللوب بيتعمل بـcrossfade. */
  function loadMusicClips() {
    fetch('audio/music/manifest.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const clips = (d && d.clips) || [];
        let added = 0;
        clips.forEach((c) => {
          if (!c || !c.id || !c.file || byId(c.id)) return;
          push({
            id: c.id, kind: 'sample', name: c.name || 'مقطع', desc: c.desc || '',
            url: c.file, xfade: c.xfade || 1.6, tabs: ['music'], label: 'مقطع'
          });
          added++;
        });
        if (added) { renderLib(); }
      })
      .catch(() => {});
  }

  /* جلسات جاهزة (تُفتح في الميكسر) */
  const SESSIONS = [
    { id: 'ses1', name: 'استرخاء عميق', desc: '432 هرتز + مطر هادئ', layers: [['f432', 0.55], ['srain', 0.5]], tabs: ['sessions'] },
    { id: 'ses2', name: 'مساء هادئ', desc: '174 هرتز + نسيم رياح', layers: [['f174', 0.5], ['swind', 0.45]], tabs: ['sessions'] },
    { id: 'ses3', name: 'ليلة ممطرة', desc: 'ضوضاء بنية + مطر + نار', layers: [['nbrown', 0.45], ['srain', 0.5], ['sfire', 0.3]], tabs: ['sessions', 'sleep'] },
    { id: 'ses4', name: 'تركيز وصفاء', desc: '528 هرتز + ضوضاء وردية', layers: [['f528', 0.5], ['npink', 0.35]], tabs: ['sessions'] },
    { id: 'ses5', name: 'تأمل وسكينة', desc: '963 هرتز + وعاء تبتي', layers: [['f963', 0.45], ['sbowl', 0.4]], tabs: ['sessions'] },
    { id: 'ses6', name: 'نوم عميق', desc: 'ضوضاء بنية + أمواج', layers: [['nbrown', 0.5], ['socean', 0.45]], tabs: ['sessions', 'sleep'] },
    { id: 'ses7', name: 'ثيتا ومطر', desc: 'ثيتا إيقاعية + مطر هادئ', layers: [['itheta', 0.55], ['srain', 0.5]], tabs: ['sessions', 'bands'] },
    { id: 'ses8', name: 'ألفا ونار', desc: 'ألفا ثنائية + موقد نار', layers: [['balpha', 0.5], ['sfire', 0.35]], tabs: ['sessions', 'bands'] },
    { id: 'ses9', name: 'نوم وثيتا', desc: 'ثيتا إيقاعية + مطر', layers: [['itheta', 0.5], ['srain', 0.45]], tabs: ['sessions', 'sleep', 'bands'] },
    { id: 'ses10', name: 'تركيز وبيتا', desc: 'بيتا ثنائية + موسيقى', layers: [['bbeta', 0.45], ['gmusic', 0.4]], tabs: ['sessions'] },
    { id: 'ses11', name: 'استرخاء وأوعية', desc: 'ألفا + أوعية غنائية', layers: [['balpha', 0.45], ['gbowl', 0.4]], tabs: ['sessions', 'sleep'] },
    { id: 'ses12', name: 'تأمل عميق', desc: 'ثيتا + أوعية + موسيقى', layers: [['itheta', 0.45], ['gbowl', 0.35], ['gmusic', 0.3]], tabs: ['sessions'] },
    { id: 'ses13', name: 'نوم بمطر حقيقي', desc: 'ثيتا + مطر مسجّل', layers: [['itheta', 0.45], ['xrain', 0.55]], tabs: ['sessions', 'sleep'] },
    { id: 'ses14', name: 'مطر وأوعية وثيتا', desc: 'ثيتا إيقاعية + أوعية + مطر مسجّل', layers: [['itheta', 0.45], ['gbowl', 0.35], ['xrain', 0.5]], tabs: ['sessions', 'sleep', 'bands'] },
    { id: 'ses15', name: 'نوم عميق ثقيل', desc: 'دلتا إيقاعية + ضوضاء بنية + مطر مسجّل', layers: [['idelta', 0.4], ['nbrown', 0.5], ['xrain', 0.45]], tabs: ['sessions', 'sleep', 'bands'] },
    { id: 'ses16', name: 'تركيز طويل', desc: 'بيتا إيقاعية + باد هادي + جدول ماء', layers: [['ibeta', 0.3], ['gpad', 0.4], ['xstream', 0.25]], tabs: ['sessions', 'bands'] },
    { id: 'ses17', name: 'شومان وأوعية', desc: '٧٫٨٣ هرتز إيقاعية + أوعية غنائية', layers: [['isch7_83', 0.45], ['gbowl', 0.35]], tabs: ['sessions', 'bands'] }
  ];
  SESSIONS.forEach((s) => push({ id: s.id, kind: 'session', name: s.name, desc: s.desc, tabs: s.tabs, layers: s.layers, label: 'جلسة' }));

  const byId = (id) => S.find((s) => s.id === id);

  /* ============ الحالة المحفوظة ============ */
  const LS = {
    favs: 'sawt.favs.v1',
    settings: 'sawt.settings.v1',
    last: 'sawt.last.v1',
    mix: 'sawt.mix.v1',
    mixes: 'sawt.mixes.v1',
    breath: 'sawt.breath.v1',
    holds: 'sawt.holds.v1',
    rest: 'sawt.rest.v1',
    pick: 'sawt.breathpick.v1'
  };
  const readJSON = (k, d) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const settings = Object.assign(
    { volume: 0.35, restore: true, motion: true, voice: true, voiceMode: 'files' },
    readJSON(LS.settings, {})
  );
  let favs = readJSON(LS.favs, ['f432', 'srain']);
  let mix = readJSON(LS.mix, [{ id: 'srain', vol: 0.7, on: true }, { id: 'swind', vol: 0.5, on: true }, { id: 'sfire', vol: 0.3, on: true }]);
  let savedMixes = readJSON(LS.mixes, []);
  let lastSession = readJSON(LS.last, { id: 'f432', at: 0 });

  /* ============ عناصر ============ */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = {
    app: $('#app'),
    screens: $$('.screen'),
    tabs: $$('.tab'),
    libList: $('#libList'),
    favList: $('#favList'),
    mixList: $('#mixList'),
    sheet: $('#sheet'),
    sheetBody: $('#sheetBody'),
    sheetTitle: $('#sheetTitle'),
    backdrop: $('#sheetBackdrop'),
    toast: $('#toast')
  };

  /* ============ أدوات ============ */
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    document.body.classList.add('toast-on');
    requestAnimationFrame(() => el.toast.classList.add('show'));
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.toast.classList.remove('show');
      document.body.classList.remove('toast-on');
      setTimeout(() => { el.toast.hidden = true; }, 260);
    }, 2200);
  }

  const arNum = (n) => String(n);
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return arNum(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  }
  function pct(v) { return '\u2066' + Math.round(v * 100) + '%\u2069'; }

  /* زخرفة دائرية (ماندالا) لكل بطاقة */
  function mandala(seed, hue) {
    const petals = 8 + (seed % 5) * 2;
    const col = hue || '#e8cb8f';
    let paths = '';
    for (let i = 0; i < petals; i++) {
      const a = (360 / petals) * i;
      paths += `<ellipse cx="32" cy="18" rx="5" ry="12" transform="rotate(${a} 32 32)" fill="none" stroke="${col}" stroke-width="0.9" opacity=".85"/>`;
    }
    return `<svg class="mandala${seed % 2 ? ' rev' : ''}" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="none" stroke="${col}" stroke-width="0.7" opacity=".5"/>
      <circle cx="32" cy="32" r="19" fill="none" stroke="${col}" stroke-width="0.7" opacity=".45"/>
      ${paths}
      <circle cx="32" cy="32" r="6" fill="none" stroke="${col}" stroke-width="1.1"/>
      <circle cx="32" cy="32" r="1.6" fill="${col}"/>
    </svg>`;
  }

  const ICON = {
    play: '<svg viewBox="0 0 24 24" class="ic-sm"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg viewBox="0 0 24 24" class="ic-sm"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/></svg>',
    heart: '<svg viewBox="0 0 24 24" class="ic-sm"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.6 4.1 4.1 0 0 1 19 10.6C19 15.6 12 20 12 20Z"/></svg>'
  };

  /* ============ التنقل ============ */
  const stack = ['home'];
  function nav(name, opts) {
    opts = opts || {};
    const target = $('#screen-' + name);
    if (!target) return;
    el.screens.forEach((s) => s.classList.toggle('active', s === target));
    document.body.dataset.screen = name;
    el.tabs.forEach((t) => t.classList.toggle('active', t.dataset.nav === name));
    if (opts.push !== false) {
      if (stack[stack.length - 1] !== name) stack.push(name);
    }
    if (opts.tab) setLibTab(opts.tab);
    target.scrollTop = 0;
    const body = $('.scroll-body', target);
    if (body) body.scrollTop = 0;
    if (name === 'mixer') renderMix();
    if (name === 'favorites') renderFavs();
    if (name === 'breath') { renderBreathPatterns(); renderBreathHistory(); renderVoiceModes(); mountGuideRive(); }
  }
  function back() {
    stack.pop();
    const prev = stack[stack.length - 1] || 'home';
    nav(prev, { push: false });
  }

  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) { nav(navBtn.dataset.nav, { tab: navBtn.dataset.tab }); return; }
    if (e.target.closest('[data-back]')) { back(); return; }
  });

  /* ============ المكتبة ============ */
  let libTab = 'solfeggio';
  let libQuery = '';

  function setLibTab(tab) {
    if (!tab) return;
    libTab = tab;
    $$('#libChips .chip').forEach((c) => c.classList.toggle('active', c.dataset.tab === tab));
    renderLib();
  }

  function listFor(tab, q) {
    let items = S.filter((s) => s.tabs.indexOf(tab) >= 0);
    if (q) {
      const t = q.trim();
      items = S.filter((s) => (s.name + ' ' + (s.label || '') + ' ' + (s.hz || '') + ' ' + s.desc).indexOf(t) >= 0);
    }
    return items;
  }

  function freqCardHTML(s, idx) {
    const playing = player.id === s.id && player.playing;
    const isFav = favs.indexOf(s.id) >= 0;
    const hz = s.hz ? `<span class="fc-hz">${arNum(s.hz)} <small>${s.unit || 'Hz'}</small></span>` : `<span class="fc-hz">${s.name}</span>`;
    return `<div class="freq-card${playing ? ' playing' : ''}" data-id="${s.id}">
      ${mandala(idx + (s.hz || 7), s.kind === 'nature' ? '#a8d9c8' : '#e8cb8f')}
      <div class="fc-txt">
        ${hz}
        <div class="fc-desc">${s.hz ? s.name + ' · ' : ''}${s.desc}</div>
      </div>
      <div class="fc-actions">
        <button class="fc-btn${isFav ? ' fav' : ''}" data-fav="${s.id}" aria-label="مفضلة">${ICON.heart}</button>
        <button class="fc-btn" data-play="${s.id}" aria-label="تشغيل">${playing ? ICON.pause : ICON.play}</button>
      </div>
    </div>`;
  }

  function renderLib() {
    const items = listFor(libTab, libQuery);
    if (!items.length) {
      el.libList.innerHTML = `<div class="empty">لا يوجد نتائج في هذا القسم</div>`;
      return;
    }
    el.libList.innerHTML = items.map((s, i) => freqCardHTML(s, i)).join('');
  }

  el.libList.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) { toggleFav(favBtn.dataset.fav); return; }
    const playBtn = e.target.closest('[data-play]');
    if (playBtn) { playFrom(playBtn.dataset.play); return; }
    const card = e.target.closest('.freq-card');
    if (card) { openPlayer(card.dataset.id); }
  });

  $('#libChips').addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (c) setLibTab(c.dataset.tab);
  });

  $('#searchToggle').addEventListener('click', () => {
    const w = $('#searchWrap');
    w.hidden = !w.hidden;
    if (!w.hidden) $('#searchInput').focus();
    else { libQuery = ''; $('#searchInput').value = ''; renderLib(); }
  });
  $('#searchInput').addEventListener('input', (e) => { libQuery = e.target.value; renderLib(); });

  /* ============ المفضلة ============ */
  function toggleFav(id) {
    const i = favs.indexOf(id);
    if (i >= 0) { favs.splice(i, 1); toast('اتشال من المفضلة'); }
    else { favs.push(id); toast('اتضاف للمفضلة'); }
    writeJSON(LS.favs, favs);
    renderLib();
    renderFavs();
    updatePlayerUI();
  }

  function renderFavs() {
    const items = favs.map(byId).filter(Boolean);
    if (!items.length) {
      el.favList.innerHTML = `<div class="empty">
        <svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.6 4.1 4.1 0 0 1 19 10.6C19 15.6 12 20 12 20Z"/></svg>
        لسه مفيش حاجة في المفضلة.<br>اضغط القلب على أي تردد أو صوت وهيتحفظ هنا.</div>`;
      return;
    }
    el.favList.innerHTML = items.map((s, i) => freqCardHTML(s, i)).join('');
  }

  el.favList.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) { toggleFav(favBtn.dataset.fav); return; }
    const playBtn = e.target.closest('[data-play]');
    if (playBtn) { playFrom(playBtn.dataset.play); return; }
    const card = e.target.closest('.freq-card');
    if (card) openPlayer(card.dataset.id);
  });

  /* ============ المشغل ============ */
  const player = {
    id: 'f432',
    playing: false,
    duration: 600,
    startedAt: 0,
    elapsed: 0,
    wave: 'sine',
    loop: false,
    shuffle: false,
    sleepAt: 0
  };

  function soundFor(s) {
    const base = {
      kind: s.kind, id: s.id, hz: s.hz, beat: s.beat, noise: s.noise,
      carrier: s.carrier, depth: s.depth, beatTo: s.beatTo, beatSec: s.beatSec, rateTo: s.rateTo,
      root: s.root, padOnly: s.padOnly, notesOnly: s.notesOnly,
      gapMin: s.gapMin, gapMax: s.gapMax, wet: s.wet, irSec: s.irSec, scale: s.scale,
      url: s.url, xfade: s.xfade
    };
    if (s.kind === 'tone') base.wave = player.wave;
    return base;
  }

  function openPlayer(id) {
    const s = byId(id);
    if (!s) return;
    if (s.kind === 'session') { loadSession(s); return; }
    const wasPlaying = player.playing;
    const changed = player.id !== id;
    player.id = id;
    if (wasPlaying && changed) {
      /* لو في صوت شغال وفتحنا صوت تاني، بنبدّل الصوت فورًا
         عشان اللي مكتوب على الشاشة هو اللي بيتسمع */
      player.elapsed = 0;
      startPlayback();
      renderLib();
      renderFavs();
    }
    updatePlayerUI();
    nav('player');
  }

  function playFrom(id) {
    const s = byId(id);
    if (!s) return;
    if (s.kind === 'session') { loadSession(s); return; }
    if (player.id === id && player.playing) { pause(); return; }
    player.id = id;
    startPlayback();
    updatePlayerUI();
    renderLib();
    renderFavs();
  }

  /* ---- ساعة الجلسة: AudioContext.currentTime هو المرجع، وساعة الجهاز احتياطي ---- */
  function ctxClock() {
    const c = SA.getCtx();
    return (c && c.state === 'running') ? c.currentTime : null;
  }
  function elapsedNow() {
    const t = ctxClock();
    if (t != null && player.startedAtCtx != null) return Math.max(0, t - player.startedAtCtx);
    return Math.max(0, (Date.now() - player.startedAt) / 1000);
  }
  function markStart() {
    player.startedAt = Date.now() - player.elapsed * 1000;
    const t = ctxClock();
    player.startedAtCtx = t != null ? t - player.elapsed : null;
  }
  /* خفض الصوت مجدول على ساعة الـAudioContext: بينفذ حتى لو الشاشة مقفولة والـJS اتبطأ.
     لو مؤقت النوم ومدة الجلسة شغالين مع بعض، بنمشي على أقرب وقت فيهم
     بدل ما كل واحد يلغي جدولة التاني. */
  function fadeLeft() {
    const t = ctxClock();
    const parts = [];
    if (player.duration) parts.push(player.duration - player.elapsed);
    if (player.sleepAtCtx != null && t != null) parts.push(player.sleepAtCtx - t);
    else if (player.sleepAt) parts.push((player.sleepAt - Date.now()) / 1000);
    const live = parts.filter((v) => v > 0.5);
    return live.length ? Math.min.apply(null, live) : 0;
  }
  function scheduleSessionFade() {
    const left = fadeLeft();
    if (left > 0.5) SA.fadeOutIn(left);
    else SA.resetMaster();
  }

  function startPlayback() {
    const s = byId(player.id);
    if (!s) return;
    if (mixPlaying) {
      /* المشغل والمزيج مش بيشتغلوا مع بعض، فبنقفل المزيج قبل ما نبدأ */
      mix.forEach((l) => SA.stop('mix:' + l.id));
      mixPlaying = false;
      renderMix();
    }
    SA.setMasterVolume(settings.volume);
    SA.resetMaster();
    SA.play('player', soundFor(s), 1);
    player.playing = true;
    markStart();
    scheduleSessionFade();
    lastSession = { id: s.id, at: Date.now() };
    writeJSON(LS.last, lastSession);
    MediaSessionBridge.start(s.name, s.hz ? s.hz + ' Hz' : (s.desc || ''));
    updateOrb();
    if (s.stereo) toast('استخدم سماعة ستيريو للنبضات الثنائية');
    else if (s.kind === 'isochronic') toast('النغمات الإيقاعية تشتغل على أي سماعة');
  }

  function pause() {
    player.elapsed = elapsedNow();
    SA.stop('player');
    SA.resetMaster();
    player.playing = false;
    MediaSessionBridge.setPlaying(false);
    updatePlayerUI();
    renderLib();
    renderFavs();
  }

  function stopPlayback() {
    SA.stop('player');
    SA.resetMaster();
    player.playing = false;
    player.elapsed = 0;
    player.sleepAt = 0;
    player.sleepAtCtx = null;
    MediaSessionBridge.stop();
    updatePlayerUI();
    renderLib();
    renderFavs();
  }

  function updateOrb() {
    $('#orb').classList.toggle('playing', player.playing);
    $('#playIcon').innerHTML = player.playing
      ? '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>'
      : '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>';
  }

  function updatePlayerUI() {
    const s = byId(player.id) || byId('f432');
    $('#pHz').textContent = s.hz ? arNum(s.hz) : arNum(s.beat || '—');
    const unitEl = $('#pHz').nextElementSibling;
    if (unitEl) unitEl.textContent = s.unit || 'Hz';
    $('#pName').textContent = s.hz ? s.name : s.name;
    $('#tTotal').textContent = player.duration ? fmt(player.duration) : '∞';
    $('#sessionLabel').textContent = player.duration ? arNum(player.duration / 60) + ' دقائق' : 'بدون حد';
    const fv = $('#favToggle');
    fv.classList.toggle('on', favs.indexOf(s.id) >= 0);
    fv.querySelector('svg').style.fill = favs.indexOf(s.id) >= 0 ? 'var(--gold)' : 'none';
    updateOrb();
    $('#volLabel').textContent = 'الصوت ' + pct(settings.volume);
    $('#sleepLabel').textContent = player.sleepAt ? 'نوم ' + fmt(Math.max(0, (player.sleepAt - Date.now()) / 1000)) : 'مؤقت النوم';
    $$('.w-chip').forEach((c) => c.classList.toggle('active', c.dataset.wave === player.wave));
    $('#loopBtn').classList.toggle('on', player.loop);
    $('#shuffleBtn').classList.toggle('on', player.shuffle);
    $('#progress').max = player.duration || 1;
    $('#progress').value = Math.min(player.elapsed, player.duration || 1);
    $('#tCur').textContent = fmt(player.elapsed);
  }

  $('#playBtn').addEventListener('click', () => {
    if (player.playing) pause(); else startPlayback();
    updatePlayerUI();
    renderLib();
    renderFavs();
  });

  $('#favToggle').addEventListener('click', () => toggleFav(player.id));

  function step(dir) {
    const list = listFor(libTab).filter((s) => s.kind !== 'session');
    if (!list.length) return;
    let i = list.findIndex((s) => s.id === player.id);
    if (player.shuffle) i = Math.floor(Math.random() * list.length);
    else i = (i + dir + list.length) % list.length;
    player.id = list[i].id;
    player.elapsed = 0;
    if (player.playing) startPlayback();
    updatePlayerUI();
    renderLib();
  }
  $('#nextBtn').addEventListener('click', () => step(1));
  $('#prevBtn').addEventListener('click', () => step(-1));

  $('#progress').addEventListener('input', (e) => {
    if (!player.duration) return;
    player.elapsed = Number(e.target.value);
    markStart();
    if (player.playing) { SA.resetMaster(); scheduleSessionFade(); }
    $('#tCur').textContent = fmt(player.elapsed);
  });

  $('#loopBtn').addEventListener('click', () => { player.loop = !player.loop; updatePlayerUI(); toast(player.loop ? 'التكرار شغال' : 'التكرار مقفول'); });
  $('#shuffleBtn').addEventListener('click', () => { player.shuffle = !player.shuffle; updatePlayerUI(); toast(player.shuffle ? 'العشوائي شغال' : 'العشوائي مقفول'); });

  $$('.w-chip').forEach((c) => c.addEventListener('click', () => {
    player.wave = c.dataset.wave;
    if (player.playing) startPlayback();
    updatePlayerUI();
  }));

  /* ============ الألواح ============ */
  function openSheet(title, html) {
    el.sheetTitle.textContent = title;
    el.sheetBody.innerHTML = html;
    el.sheet.hidden = false;
    el.backdrop.hidden = false;
    document.body.classList.add('sheet-open');
  }
  function closeSheet() {
    el.sheet.hidden = true;
    el.backdrop.hidden = true;
    document.body.classList.remove('sheet-open');
  }
  $('#sheetClose').addEventListener('click', closeSheet);
  el.backdrop.addEventListener('click', closeSheet);

  /* مدة الجلسة */
  $('#sessionRow').addEventListener('click', () => {
    const opts = [5, 10, 15, 30, 60, 0];
    openSheet('مدة الجلسة', opts.map((m) => `
      <button class="opt${player.duration === m * 60 ? ' sel' : ''}" data-dur="${m}">
        <span>${m ? arNum(m) + ' دقائق' : 'بدون حد'}</span>
        ${player.duration === m * 60 ? '<span class="chev">✓</span>' : ''}
      </button>`).join(''));
  });

  el.sheetBody.addEventListener('click', (e) => {
    const d = e.target.closest('[data-dur]');
    if (d) {
      player.duration = Number(d.dataset.dur) * 60;
      player.elapsed = 0;
      markStart();
      SA.resetMaster();
      if (player.playing) scheduleSessionFade();
      closeSheet();
      updatePlayerUI();
      return;
    }
    const sv = e.target.closest('[data-sleep]');
    if (sv) {
      const m = Number(sv.dataset.sleep);
      const t = ctxClock();
      player.sleepAt = m ? Date.now() + m * 60000 : 0;
      player.sleepAtCtx = m && t != null ? t + m * 60 : null;
      scheduleSessionFade();
      closeSheet();
      updatePlayerUI();
      toast(m ? 'مؤقت النوم: ' + arNum(m) + ' دقيقة' : 'المؤقت اتقفل');
      return;
    }
    const v = e.target.closest('[data-setvol]');
    if (v) {
      settings.volume = Number(v.dataset.setvol);
      SA.setMasterVolume(settings.volume);
      writeJSON(LS.settings, settings);
      syncSettingsUI();
      closeSheet();
      updatePlayerUI();
      return;
    }
    const snd = e.target.closest('[data-add]');
    if (snd) {
      addLayer(snd.dataset.add);
      closeSheet();
      return;
    }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      removeLayer(rm.dataset.rm);
      closeSheet();
      return;
    }
    const sm = e.target.closest('[data-loadmix]');
    if (sm) {
      loadSavedMix(Number(sm.dataset.loadmix));
      closeSheet();
    }
  });

  /* مؤقت النوم */
  $('#sleepBtn').addEventListener('click', () => {
    const opts = [5, 15, 30, 45, 60, 0];
    openSheet('مؤقت النوم', `<p class="muted" style="font-size:12px;color:#9db6ae;margin:0 0 12px">الصوت هيخف بالتدريج ويقف لوحده.</p>` +
      opts.map((m) => `<button class="opt" data-sleep="${m}"><span>${m ? arNum(m) + ' دقيقة' : 'إلغاء المؤقت'}</span></button>`).join(''));
  });

  /* مستوى الصوت */
  $('#volBtn').addEventListener('click', () => {
    const opts = [0.15, 0.25, 0.35, 0.5, 0.7];
    openSheet('مستوى الصوت', `<p style="font-size:12px;color:#9db6ae;margin:0 0 12px">المستوى الافتراضي منخفض للأمان. ابدأ دايمًا بهدوء.</p>` +
      opts.map((v) => `<button class="opt${Math.abs(settings.volume - v) < 0.01 ? ' sel' : ''}" data-setvol="${v}">
        <span>${pct(v)}${v === 0.35 ? ' (الافتراضي)' : ''}</span>${Math.abs(settings.volume - v) < 0.01 ? '<span class="chev">✓</span>' : ''}
      </button>`).join(''));
  });

  /* ============ الميكسر ============ */
  let mixPlaying = false;

  function mixSound(id) { return soundFor(byId(id) || { kind: 'noise', noise: 'pink' }); }

  function renderMix() {
    if (!mix.length) {
      el.mixList.innerHTML = `<div class="empty">المزيج فاضي.<br>اضغط «إضافة صوت جديد» وابدأ تركّب طبقاتك.</div>`;
    } else {
      el.mixList.innerHTML = mix.map((l, i) => {
        const s = byId(l.id) || { name: l.id, desc: '', kind: 'noise' };
        return `<div class="layer${l.on ? '' : ' off'}" data-layer="${l.id}">
          <div class="thumb" style="background:linear-gradient(140deg,#0a5a52,#06383a)">
            ${mandala(i + 3, '#bfe6d6')}
          </div>
          <div class="l-main">
            <div class="l-top">
              <span class="l-name">${s.name}</span>
              <span class="l-val">${pct(l.vol)}</span>
            </div>
            <div class="l-row">
              <label class="switch">
                <input type="checkbox" data-toggle="${l.id}" ${l.on ? 'checked' : ''}>
                <i class="sw"></i>
              </label>
              <input type="range" class="slider" min="0" max="100" value="${Math.round(l.vol * 100)}" data-vol="${l.id}">
            </div>
          </div>
        </div>`;
      }).join('');
    }
    const names = mix.filter((l) => l.on).map((l) => (byId(l.id) || {}).name).filter(Boolean);
    $('#mixSummary').textContent = names.length ? names.join(' + ') : 'لا يوجد أصوات بعد';
    $('#playMixLabel').textContent = mixPlaying ? 'إيقاف المزيج' : 'تشغيل المزيج';
    writeJSON(LS.mix, mix);
  }

  el.mixList.addEventListener('input', (e) => {
    const v = e.target.closest('[data-vol]');
    if (!v) return;
    const l = mix.find((x) => x.id === v.dataset.vol);
    if (!l) return;
    l.vol = Number(v.value) / 100;
    const card = v.closest('.layer');
    card.querySelector('.l-val').textContent = pct(l.vol);
    if (mixPlaying && l.on) SA.setLayerVolume('mix:' + l.id, l.vol);
    writeJSON(LS.mix, mix);
  });

  el.mixList.addEventListener('change', (e) => {
    const t = e.target.closest('[data-toggle]');
    if (!t) return;
    const l = mix.find((x) => x.id === t.dataset.toggle);
    if (!l) return;
    l.on = t.checked;
    renderMix();
    if (mixPlaying) syncMixAudio();
  });

  function syncMixAudio() {
    if (player.playing) {
      /* المزيج بيقفل المشغل: بنظبط حالة المشغل وشاشته كمان
         بدل ما يفضل معلّم «شغال» وهو ساكت */
      player.elapsed = elapsedNow();
      player.playing = false;
      SA.stop('player');
      updatePlayerUI();
      renderLib();
      renderFavs();
    }
    mix.forEach((l) => SA.stop('mix:' + l.id));
    SA.resetMaster();
    mixPlaying = false;
    if (!mix.length) return;
    SA.setMasterVolume(settings.volume);
    const active = mix.filter((l) => l.on);
    if (!active.length) return;
    active.forEach((l) => SA.play('mix:' + l.id, mixSound(l.id), l.vol));
    mixPlaying = true;
    const names = active.map((l) => (byId(l.id) || {}).name).filter(Boolean).join(' + ');
    MediaSessionBridge.start('مزيج الأصوات', names);
  }

  function addLayer(id) {
    if (mix.some((l) => l.id === id)) { toast('الصوت موجود بالفعل في المزيج'); return; }
    if (mix.length >= 6) { toast('الحد الأقصى ٦ طبقات'); return; }
    mix.push({ id, vol: 0.5, on: true });
    renderMix();
    if (mixPlaying) syncMixAudio();
  }

  function removeLayer(id) {
    mix = mix.filter((l) => l.id !== id);
    if (mixPlaying) {
      SA.stop('mix:' + id);
      if (!mix.some((l) => l.on)) { mixPlaying = false; MediaSessionBridge.stop(); }
    }
    renderMix();
  }

  $('#addLayer').addEventListener('click', () => {
    const pool = S.filter((s) => s.kind !== 'session' && !mix.some((l) => l.id === s.id));
    openSheet('إضافة صوت', pool.length
      ? pool.map((s) => `<button class="opt" data-add="${s.id}">
          <span>${s.name}</span><small>${s.hz ? arNum(s.hz) + ' Hz' : (s.label || '')}</small>
        </button>`).join('')
      : `<p style="color:#9db6ae;font-size:13px">كل الأصوات مضافة بالفعل.</p>`);
  });

  $('#playMix').addEventListener('click', () => {
    if (mixPlaying) {
      SA.stopAll();
      SA.resetMaster();
      mixPlaying = false;
      MediaSessionBridge.stop();
      renderMix();
      return;
    }
    if (!mix.length) { toast('أضف صوت واحد على الأقل'); return; }
    syncMixAudio();
    renderMix();
    if (mixPlaying) toast('المزيج شغال — ' + mix.filter((l) => l.on).length + ' طبقات');
  });

  $('#mixOptions').addEventListener('click', () => {
    if (!mix.length) { toast('المزيج فاضي'); return; }
    openSheet('خيارات المزيج', `<button class="opt" data-act="clear"><span>تفريغ المزيج</span></button>`);
  });

  el.sheetBody.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && a.dataset.act === 'clear') {
      SA.stopAll();
      SA.resetMaster();
      mixPlaying = false;
      MediaSessionBridge.stop();
      mix = [];
      renderMix();
      closeSheet();
    }
  });

  $('#saveMix').addEventListener('click', () => {
    if (!mix.length) { toast('المزيج فاضي'); return; }
    const name = 'مزيج ' + arNum(savedMixes.length + 1);
    savedMixes.push({ name, layers: JSON.parse(JSON.stringify(mix)), at: Date.now() });
    writeJSON(LS.mixes, savedMixes);
    renderSavedMixes();
    toast('اتحفظ: ' + name);
  });

  function renderSavedMixes() {
    const box = $('#savedMixes');
    if (!savedMixes.length) { box.innerHTML = `<p class="muted" style="font-size:12px;color:#9db6ae">مفيش مزيج محفوظ لسه.</p>`; return; }
    box.innerHTML = savedMixes.map((m, i) => `<div class="saved-mix">
        <span>${m.name}</span>
        <button data-loadmix="${i}">تشغيل</button>
      </div>`).join('');
  }

  function loadSavedMix(i) {
    const m = savedMixes[i];
    if (!m) return;
    mix = JSON.parse(JSON.stringify(m.layers));
    SA.stopAll();
    mixPlaying = false;
    renderMix();
    nav('mixer');
    toast('اتحمّل: ' + m.name);
  }

  function loadSession(s) {
    if (mix.length) {
      const same = mix.length === s.layers.length &&
        mix.every((l) => s.layers.some(([id, vol]) => id === l.id && Math.abs(vol - l.vol) < 0.001));
      if (!same) {
        /* الجلسة بتحل محل المزيج اللي في الميكسر، فبنحفظ نسخة منه
           في «المزائج المحفوظة» عشان مفيش حاجة تضيع */
        savedMixes.push({ name: 'قبل جلسة ' + s.name, layers: JSON.parse(JSON.stringify(mix)), at: Date.now() });
        if (savedMixes.length > 12) savedMixes = savedMixes.slice(-12);
        writeJSON(LS.mixes, savedMixes);
        renderSavedMixes();
      }
    }
    mix = s.layers.map(([id, vol]) => ({ id, vol, on: true }));
    SA.stopAll();
    mixPlaying = false;
    renderMix();
    nav('mixer');
    setTimeout(() => {
      syncMixAudio();
      renderMix();
      toast('تم تشغيل: ' + s.name);
    }, 120);
  }

  /* ============ الرئيسية ============ */
  function renderHome() {
    const s = byId(lastSession.id) || byId('f432');
    if (s && s.hz) {
      $('#featHz').textContent = arNum(s.hz);
      $('#featName').textContent = s.name;
      $('#featDesc').textContent = s.desc;
    } else if (s) {
      $('#featHz').textContent = '♪';
      $('#featName').textContent = s.name;
      $('#featDesc').textContent = s.desc;
    }
    const ls = $('#lastSession');
    if (lastSession.at) {
      const mins = Math.max(1, Math.round((Date.now() - lastSession.at) / 60000));
      const when = mins < 60 ? 'من ' + arNum(mins) + ' دقيقة' : 'من ' + arNum(Math.round(mins / 60)) + ' ساعة';
      $('#lsName').textContent = s ? s.name : '';
      $('#lsTime').textContent = when;
      ls.hidden = false;
    } else {
      ls.hidden = true;
    }
  }

  $('#homePlay').addEventListener('click', () => {
    const s = byId(lastSession.id) || byId('f432');
    if (!s) return;
    if (s.kind === 'session') { loadSession(s); return; }
    if (player.playing && player.id === s.id) { pause(); nav('player'); return; }
    player.id = s.id;
    player.elapsed = 0;
    startPlayback();
    nav('player');
    updatePlayerUI();
  });

  $('#lastSession').addEventListener('click', () => {
    const s = byId(lastSession.id);
    if (!s) return;
    if (s.kind === 'session') loadSession(s); else openPlayer(s.id);
  });

  /* ============ المزيد ============ */
  function syncSettingsUI() {
    $('#defaultVol').value = Math.round(settings.volume * 100);
    $('#defaultVolLabel').textContent = pct(settings.volume);
    $('#autoplayChk').checked = !!settings.restore;
    $('#motionChk').checked = !!settings.motion;
    document.body.classList.toggle('no-motion', !settings.motion);
  }

  $('#defaultVol').addEventListener('input', (e) => {
    settings.volume = Number(e.target.value) / 100;
    $('#defaultVolLabel').textContent = pct(settings.volume);
    SA.setMasterVolume(settings.volume);
    writeJSON(LS.settings, settings);
  });
  $('#autoplayChk').addEventListener('change', (e) => {
    settings.restore = e.target.checked;
    writeJSON(LS.settings, settings);
  });
  $('#motionChk').addEventListener('change', (e) => {
    settings.motion = e.target.checked;
    document.body.classList.toggle('no-motion', !settings.motion);
    writeJSON(LS.settings, settings);
  });

  /* ============ حلقة الوقت ============ */
  function tick() {
    if (player.playing) {
      player.elapsed = elapsedNow();
      if (player.duration && player.elapsed >= player.duration) {
        if (player.loop) {
          player.elapsed = 0;
          markStart();
          SA.resetMaster();
          scheduleSessionFade();
        } else {
          stopPlayback();
          toast('خلصت الجلسة — استريح شوية');
        }
      }
      $('#tCur').textContent = fmt(player.elapsed);
      $('#progress').value = Math.min(player.elapsed, player.duration || 1);
    }
    const tNow = ctxClock();
    const sleepDone = player.sleepAt && (player.sleepAtCtx != null && tNow != null
      ? tNow >= player.sleepAtCtx
      : Date.now() >= player.sleepAt);
    if (sleepDone) {
      player.sleepAt = 0;
      player.sleepAtCtx = null;
      SA.stopAll();
      SA.resetMaster();
      mixPlaying = false;
      player.playing = false;
      MediaSessionBridge.stop();
      renderMix();
      updatePlayerUI();
      renderLib();
      toast('مؤقت النوم خلص — الصوت وقف');
    } else if (player.sleepAt) {
      $('#sleepLabel').textContent = 'نوم ' + fmt(Math.max(0, (player.sleepAt - Date.now()) / 1000));
    }
  }
  setInterval(tick, 500);

  /* ============ تنفس وتأمل ============ */
  const BREATH = [
    { id: 'box', name: 'تنفس الصندوق', desc: '4 شهيق · 4 حبس · 4 زفير · 4 حبس',
      steps: [{ d: 4, phase: 'in' }, { d: 4, phase: 'hold' }, { d: 4, phase: 'out' }, { d: 4, phase: 'hold2' }] },
    { id: '478', name: '4-7-8 للنوم', desc: '4 شهيق · 7 حبس · 8 زفير',
      steps: [{ d: 4, phase: 'in' }, { d: 7, phase: 'hold' }, { d: 8, phase: 'out' }] },
    { id: '55', name: '5-5 متساوي', desc: '5 شهيق · 5 زفير',
      steps: [{ d: 5, phase: 'in' }, { d: 5, phase: 'out' }] },
    { id: 'wim', name: 'ويم هوف', desc: '30 نفس سريع · حبس · نفس استرداد', program: true,
      steps: [{ d: 2.2, phase: 'fin' }, { d: 1.8, phase: 'fout' }] },
    { id: 'body', name: 'مسح الجسم', desc: 'تنفس 4-2-6 هادي مع توجيه كل شوية',
      steps: [{ d: 4, phase: 'in' }, { d: 2, phase: 'hold' }, { d: 6, phase: 'out' }],
      cue: { every: 3, url: 'audio/voice/relax.ogg' } },
    { id: 'compassion', name: 'تأمل الرحمة', desc: '5 شهيق · 5 زفير + توجيه',
      steps: [{ d: 5, phase: 'in' }, { d: 5, phase: 'out' }],
      cue: { every: 4, url: 'audio/voice/relax.ogg' } },
    { id: 'sleepmed', name: 'تأمل النوم', desc: '4-7-8 بطيء + استرخاء',
      steps: [{ d: 4, phase: 'in' }, { d: 7, phase: 'hold' }, { d: 8, phase: 'out' }],
      cue: { every: 2, url: 'audio/voice/relax.ogg' } },
    { id: 'focusmed', name: 'تأمل التركيز', desc: 'تنفس الصندوق مع توجيه',
      steps: [{ d: 4, phase: 'in' }, { d: 4, phase: 'hold' }, { d: 4, phase: 'out' }, { d: 4, phase: 'hold2' }],
      cue: { every: 6, url: 'audio/voice/relax.ogg' } }
  ];
  const PHASE_AR = {
    in: 'شهيق', hold: 'احبس', out: 'زفير', hold2: 'احبس',
    fin: 'شهيق سريع', fout: 'زفير سريع', deep: 'احبس', peak: 'نفس استرداد'
  };
  /* تسجيلات الإرشاد الصوتي (بصوت مصري) — ملفات Opus جوه التطبيق */
  const VOICE = {
    intro: 'audio/voice/intro.ogg', inhale: 'audio/voice/inhale.ogg', exhale: 'audio/voice/exhale.ogg',
    hold: 'audio/voice/hold.ogg', bigbreath: 'audio/voice/bigbreath.ogg',
    inhale4: 'audio/voice/inhale4.ogg', hold4: 'audio/voice/hold4.ogg', exhale4: 'audio/voice/exhale4.ogg',
    hold7: 'audio/voice/hold7.ogg', exhale8: 'audio/voice/exhale8.ogg',
    relax: 'audio/voice/relax.ogg', eyesclosed: 'audio/voice/eyesclosed.ogg', return: 'audio/voice/return.ogg'
  };
  /* كل نمط وليه جُملته المسجّلة لكل مرحلة */
  const PATTERN_VOICE = {
    box: { in: VOICE.inhale4, hold: VOICE.hold4, out: VOICE.exhale4, hold2: VOICE.hold4 },
    '478': { in: VOICE.inhale4, hold: VOICE.hold7, out: VOICE.exhale8 },
    '55': { in: VOICE.inhale, out: VOICE.exhale },
    wim: { fin: VOICE.inhale, fout: VOICE.exhale, peak: VOICE.bigbreath },
    body: { in: VOICE.inhale4, hold: VOICE.hold4, out: VOICE.exhale4 },
    compassion: { in: VOICE.inhale, out: VOICE.exhale },
    sleepmed: { in: VOICE.inhale4, hold: VOICE.hold7, out: VOICE.exhale8 },
    focusmed: { in: VOICE.inhale4, hold: VOICE.hold4, out: VOICE.exhale4, hold2: VOICE.hold4 }
  };
  /* اهتزاز مربوط بالمراحل — بيشتغل حتى لو الصوت مقفول */
  function buzz(kind) {
    const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    try {
      if (P && P.impact) {
        if (kind === 'double') {
          P.impact({ style: 'MEDIUM' });
          setTimeout(() => { try { P.impact({ style: 'MEDIUM' }); } catch (e) {} }, 150);
        } else if (kind === 'strong') {
          P.impact({ style: 'HEAVY' });
          setTimeout(() => { try { P.impact({ style: 'HEAVY' }); } catch (e) {} }, 170);
        } else {
          P.impact({ style: 'LIGHT' });
        }
        return;
      }
    } catch (e) {}
    if (navigator.vibrate) {
      navigator.vibrate(kind === 'double' ? [35, 90, 35] : kind === 'strong' ? [70, 120, 70] : 28);
    }
  }
  /* منع قفل الشاشة أثناء الجلسة */
  let wakeSentinel = null;
  function keepAwake(on) {
    const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.KeepAwake;
    try {
      if (P && P.keepAwake) { on ? P.keepAwake() : P.allowSleep(); return; }
    } catch (e) {}
    if (navigator.wakeLock) {
      if (on) {
        navigator.wakeLock.request('screen').then((s) => { wakeSentinel = s; }).catch(() => {});
      } else if (wakeSentinel) {
        try { wakeSentinel.release(); } catch (e) {}
        wakeSentinel = null;
      }
    }
  }

  function voiceMode() {
    const m = settings.voiceMode;
    if (m === 'files' || m === 'tts' || m === 'off') return m;
    return settings.voice === false ? 'off' : 'files';
  }

  /* كلام الجهاز كاحتياطي: بلجن TextToSpeech، ولو مش موجود speechSynthesis */
  function speak(text) {
    if (!text || voiceMode() !== 'tts') return;
    if (SA.duck) SA.duck(Math.max(1.2, text.length * 0.09));
    const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
    try {
      if (P && P.speak) {
        P.speak({ text: text, lang: 'ar-EG', rate: 0.95, pitch: 1, volume: 1, category: 'ambient' });
        return;
      }
    } catch (e) {}
    const ss = window.speechSynthesis;
    if (ss && window.SpeechSynthesisUtterance) {
      try {
        ss.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-EG';
        u.rate = 0.95;
        ss.speak(u);
      } catch (e) {}
    }
  }
  const PHASE_SAY = { in: 'شهيق', hold: 'احبس', out: 'زفير', hold2: 'احبس', fin: 'شهيق', fout: 'زفير', deep: 'احبس', peak: 'نفس كامل' };

  const PHASE_BUZZ = { in: 'tap', fin: 'tap', out: 'tap', fout: 'tap', hold: 'double', hold2: 'double', deep: 'double', peak: 'strong' };

  /* سلسلة الأيام: يوم راحة واحد بين الجلسات ميكسرش السلسلة */
  function dayKey(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function streakInfo() {
    const done = {};
    breathHistory.forEach((h) => { done[dayKey(h.at)] = true; });
    restDays.forEach((k) => { done[k] = true; });
    const DAY = 86400000;
    let streak = 0;
    let misses = 0;
    for (let i = 0; i < 400; i++) {
      const k = dayKey(Date.now() - i * DAY);
      if (done[k]) { streak += 1; misses = 0; }
      else if (i === 0) { /* اليوم لسه مفتوح */ }
      else {
        misses += 1;
        if (misses >= 2) break;
      }
    }
    return streak;
  }
  function renderBreathStreak() {
    const box = $('#breathStreak');
    if (!box) return;
    const done = {}, rest = {};
    breathHistory.forEach((h) => { done[dayKey(h.at)] = true; });
    restDays.forEach((k) => { rest[k] = true; done[k] = true; });
    const DAY = 86400000;
    let dots = '';
    for (let i = 6; i >= 0; i--) {
      const k = dayKey(Date.now() - i * DAY);
      dots += '<i class="sdot' + (rest[k] ? ' rest' : (done[k] ? ' on' : '')) + '"></i>';
    }
    const canRest = !done[dayKey(Date.now())];
    box.innerHTML = '<div class="streak-top"><b>' + arNum(streakInfo()) + '</b><span>يوم متواصل</span></div>'
      + '<div class="streak-dots">' + dots + '</div>'
      + (canRest ? '<button class="rest-btn" id="restBtn">أخدت يوم راحة النهاردة</button>' : '');
  }

  const PHASE_HINT = {
    in: 'شهيق هادي من الأنف',
    hold: 'احبس النفس براحة',
    out: 'زفير طويل من الفم',
    hold2: 'احبس تاني',
    fin: 'شهيق قوي من الأنف',
    fout: 'زفير مرتاح من الفم',
    deep: 'احبس لحد ما تحتاج تتنفس',
    peak: 'نفس كامل، وبعدين احبس 15 ثانية'
  };
  const breath = { id: 'box', chosen: false, running: false, stage: 0, breaths: 0, lastCyc: 0, counting: true, startedAt: 0, lastPhase: '', round: 1, rounds: 3, holds: [] };
  let breathHistory = readJSON(LS.breath, []);
  const savedPick = readJSON(LS.pick, null);
  if (savedPick && BREATH.some((x) => x.id === savedPick)) { breath.id = savedPick; breath.chosen = true; }
  let restDays = readJSON(LS.rest, []);

  function breathPattern() { return BREATH.find((p) => p.id === breath.id) || BREATH[0]; }

  function updateOrbState() {
    const stage = $('.breath-stage');
    const phase = $('#breathPhase');
    const sec = $('#breathSec');
    if (!stage || !phase || !sec || breath.running) return;
    const ok = !!breath.chosen;
    stage.classList.toggle('disabled', !ok);
    stage.classList.toggle('ready', ok);
    phase.textContent = ok ? 'ابدأ' : 'جاهز';
    sec.textContent = ok ? breathPattern().name + ' — دوس هنا' : 'اختار نمط الأول من تحت';
  }

  function renderBreathPatterns() {
    const box = $('#breathPatterns');
    if (!box) return;
    box.innerHTML = BREATH.map((p) =>
      `<button class="bp${breath.chosen && p.id === breath.id ? ' active' : ''}" data-bp="${p.id}">
        <b>${p.name}</b><small>${p.desc}</small>
      </button>`).join('');
    const lbl = $('#breathCtaLabel');
    if (lbl) lbl.textContent = breath.chosen ? 'النمط المختار: ' + breathPattern().name : 'اختار نمط من تحت الأول';
    updateOrbState();
    const cta = $('#breathCta');
    if (cta) cta.classList.toggle('running', !!breath.running);
  }

  function renderVoiceModes() {
    const box = $('#voiceModes');
    if (!box) return;
    const m = voiceMode();
    box.querySelectorAll('[data-vm]').forEach((b) => b.classList.toggle('active', b.dataset.vm === m));
  }

  function renderBreathHistory() {
    renderBreathStreak();
    const box = $('#breathHistory');
    if (!box) return;
    if (!breathHistory.length) {
      box.innerHTML = `<p style="font-size:12px;color:#9db6ae;margin:6px 0 0">لسه مفيش جلسات محفوظة. أول ما تخلص جلسة هتتحفظ هنا.</p>`;
      return;
    }
    box.innerHTML = breathHistory.slice(0, 5).map((h) => {
      const d = new Date(h.at);
      const holdTxt = (h.holds && h.holds.length) ? ' · حبس ' + h.holds.map((x) => arNum(x) + 'ث').join('/') : '';
      return `<div class="saved-mix"><span>${h.name} · ${arNum(h.breaths)} نفس · ${fmt(h.sec)}${holdTxt}</span>
        <small style="color:#9db6ae;font-size:10.5px">${arNum(d.getDate())}/${arNum(d.getMonth() + 1)}</small></div>`;
    }).join('');
  }


  /* ============ الشرح المتحرك: إزاي تعمل التمرين ============ */
  const GUIDE_STEPS = {
    box: [
      '<b>شهيق</b> من الأنف 4 ثواني — البطن بتطلع لبره، والصدر بيفضل هادي.',
      '<b>احبس</b> 4 ثواني من غير ما تشد كتافك.',
      '<b>زفير</b> هادي من الفم 4 ثواني — البطن بترجع لتحت.',
      '<b>احبس</b> 4 ثواني والرئتين فاضية، وبعدها كرر.'
    ],
    '478': [
      '<b>شهيق</b> من الأنف 4 ثواني والبطن بتتوسع.',
      '<b>احبس</b> 7 ثواني براحة.',
      '<b>زفير</b> طويل من الفم 8 ثواني — أطول من الشهيق، وده اللي بيريّح.',
      'مفيش حبس في الآخر — ابدأ الشهيق اللي بعده على طول.'
    ],
    '55': [
      '<b>شهيق</b> 5 ثواني من الأنف والبطن بتتوسع.',
      '<b>زفير</b> 5 ثواني من الفم.',
      'من غير حبس — إيقاع متساوي زي الموجة.'
    ],
    wim: [
      '<b>النفس السريع من البطن:</b> شهيق قوي من الأنف والبطن بتطلع لبره، وزفير مرتاح من الفم. 30 نفس ورا بعض من غير حبس بينهم.',
      '<b>الحبس والرئتين فاضية:</b> بعد آخر زفير مفيش هوا في صدرك ولا بطنك — ده مش زي الحبس اللي بعد الشهيق، وبيطول مع التمرين من 30 لحد 90 ثانية.',
      '<b>نفس الاسترداد:</b> نفس كبير من الأنف بيملا الصدر، وبعده حبس 15 ثانية، وبعدها زفير وترجع للجولة اللي بعدها (3 جولات).',
      '<b>الفرق باختصار:</b> في النفس السريع بطنك هي اللي شغالة؛ وفي الحبس بطنك وصدرك فاضيين — مش بتشد، بس بتستنى.'
    ]
  };

  function guidePlanFor(p) {
    if (p.program) {
      const pl = [];
      for (let i = 0; i < 3; i++) pl.push({ d: 1.6, phase: 'fin' }, { d: 1.4, phase: 'fout' });
      pl.push({ d: 3.5, phase: 'deep', note: 'الرئتين فاضية' });
      pl.push({ d: 2.2, phase: 'in', note: 'نفس استرداد' }, { d: 2.2, phase: 'hold', note: 'احبس 15 ث' }, { d: 2.2, phase: 'out' });
      return pl;
    }
    const out = [];
    for (let i = 0; i < 2; i++) p.steps.forEach((st) => out.push({ d: Math.min(st.d, 6), phase: st.phase }));
    return out;
  }

  let guideRAF = 0, guideStartAfter = false;

  // ---- الرسمة المتحركة: جذع Rive بيتنفس (progress من 0 لـ100) ----
  let riveInst = null, riveInput = null, riveMountedAt = 0, riveState = 'idle';
  function mountGuideRive() {
    if (riveState !== 'idle') return;
    const canvas = document.getElementById('guideRiveCanvas');
    if (!canvas) return;
    riveState = 'loading';
    const start = function () {
      if (!window.rive) { riveState = 'failed'; return; }
      riveMountedAt = performance.now();
      try {
        riveInst = new window.rive.Rive({
        src: 'js/vendor/breath-torso.riv',
        canvas: canvas,
        autoplay: true,
        stateMachines: 'Breath',
        layout: new window.rive.Layout({ fit: 'contain', alignment: 'center' }),
        onLoad: function () {
          const sm = riveInst.stateMachineInputs('Breath') || [];
          riveInput = sm.filter(function (i) { return i.name === 'progress'; })[0] || null;
          riveState = 'ready';
        },
          onLoadError: function () { riveState = 'failed'; }
        });
      } catch (e) { riveState = 'failed'; }
    };
    if (window.rive) { start(); return; }
    const s = document.createElement('script');
    s.src = 'js/vendor/rive.js';
    s.onload = start;
    s.onerror = function () { riveState = 'failed'; };
    document.head.appendChild(s);
  }
  function setGuideProgress(v) {
    if (riveInput) riveInput.value = Math.max(0, Math.min(1, v)) * 100;
  }
  function revealGuideRive() {
    const wrap = document.getElementById('guideRive');
    if (!wrap) return;
    let tries = 0;
    const tick = function () {
      if (riveState === 'ready' && performance.now() - riveMountedAt > 2800) { wrap.classList.add('on'); return; }
      if (riveState === 'failed' || tries++ > 50) return;
      setTimeout(tick, 200);
    };
    tick();
  }

  function closeGuide() {
    $('#guide').hidden = true;
    cancelAnimationFrame(guideRAF);
    guideRAF = 0;
    if (riveInst) { try { riveInst.pause(); } catch (e) {} }
  }

  function openGuide(willStart) {
    const p = breathPattern();
    guideStartAfter = !!willStart;
    $('#guideSub').textContent = p.name + ' — ' + p.desc;
    let bullets = GUIDE_STEPS[p.id];
    if (!bullets) {
      bullets = p.steps.map((st) => '<b>' + (PHASE_AR[st.phase] || '') + '</b> ' + arNum(st.d) + ' ثواني.');
      bullets.push('الشهيق من الأنف والزفير من الفم، والبطن هي اللي بتتحرك مش الكتاف.');
    }
    $('#guideSteps').innerHTML = bullets.map((b) => '<div class="gstep"><i></i><span>' + b + '</span></div>').join('');
    $('#guideGo').textContent = guideStartAfter ? 'فهمت، ابدأ' : 'تمام';
    $('#guideSkip').hidden = !guideStartAfter;
    $('#guide').hidden = false;
    mountGuideRive();
    revealGuideRive();
    if (riveInst) { try { riveInst.play(); } catch (e) {} }
    setTimeout(() => { if (!$('#guide').hidden) startGuideLoop(p); }, 260);
  }

  function startGuideLoop(p) {
    cancelAnimationFrame(guideRAF);
    const plan = guidePlanFor(p);
    let acc = 0;
    const segs = plan.map((sg) => { const o = { d: sg.d, phase: sg.phase, note: sg.note || '', from: acc }; acc += sg.d; return o; });
    const total = acc;
    const t0 = performance.now();
    const inA = $('#gIn'), outA = $('#gOut');
    const phEl = $('#gPhase'), secEl = $('#gSecs'), noteEl = $('#gNote');
    const smooth = (x) => x * x * (3 - 2 * x);
    const ease = window.BezierEasing ? window.BezierEasing(0.45, 0, 0.22, 1) : smooth;
    const easeOut = window.BezierEasing ? window.BezierEasing(0.38, 0, 0.25, 1) : smooth;
    function frame() {
      if ($('#guide').hidden) { guideRAF = 0; return; }
      const el = ((performance.now() - t0) / 1000) % total;
      let seg = segs[segs.length - 1];
      for (let i = 0; i < segs.length; i++) { if (el < segs[i].from + segs[i].d) { seg = segs[i]; break; } }
      const pr = Math.min(1, Math.max(0, (el - seg.from) / seg.d));
      let v;
      if (seg.phase === 'in' || seg.phase === 'fin') v = ease(pr);
      else if (seg.phase === 'out' || seg.phase === 'fout') v = 1 - easeOut(pr);
      else v = seg.phase === 'hold' ? 1 : 0;
      const vv = Math.max(0, Math.min(1, v));
      setGuideProgress(vv);
      const inOn = seg.phase === 'in' || seg.phase === 'fin';
      const outOn = seg.phase === 'out' || seg.phase === 'fout';
      if (inA) {
        inA.style.opacity = inOn ? '0.92' : '0';
        inA.style.transform = inOn ? 'translateY(' + (6 - 10 * pr).toFixed(2) + 'px)' : '';
      }
      if (outA) {
        outA.style.opacity = outOn ? '0.92' : '0';
        outA.style.transform = outOn ? 'translateY(' + (-6 + 10 * pr).toFixed(2) + 'px)' : '';
      }
      phEl.textContent = PHASE_AR[seg.phase] || '';
      secEl.textContent = arNum(Math.max(1, Math.ceil(seg.d - pr * seg.d))) + ' ث';
      noteEl.textContent = seg.note;
      guideRAF = requestAnimationFrame(frame);
    }
    frame();
  }

  function breathStageSteps(stage) {
    const p = breathPattern();
    if (!p.program) return { steps: p.steps, cycles: 0 };
    if (stage === 0) return { steps: p.steps, cycles: 30 };
    if (stage === 1) return { steps: [{ d: 15, phase: 'deep' }], cycles: 0 };
    return { steps: [{ d: 3, phase: 'in' }, { d: 15, phase: 'hold' }, { d: 5, phase: 'out' }], cycles: 1 };
  }

  function startBreathStage(stage, startAt) {
    breath.stage = stage;
    breath.lastCyc = 0;
    breath.lastPhase = '';
    breath.counting = !(breathPattern().program && stage === 1);
    const cfg = breathStageSteps(stage);
    const p = breathPattern();
    const voiceMap = voiceMode() === 'files' && stage !== 1 ? (PATTERN_VOICE[breath.id] || {}) : {};
    SA.setMasterVolume(settings.volume);
    SA.play('breath', {
      kind: 'pacer', steps: cfg.steps, cycles: cfg.cycles,
      voice: voiceMap, voiceGain: 0.95, startAt: startAt,
      cue: voiceMode() === 'files' ? (p.cue || null) : null
    }, 0.9);
    $('#breathDone').hidden = !(p.program && stage === 1);
    if (p.program) {
      const names = ['30 نفس سريع', 'حبس والرئتين فاضية', 'نفس الاسترداد'];
      $('#breathStageLabel').textContent = 'الجولة ' + breath.round + ' من ' + breath.rounds + ' — ' + names[stage];
    } else {
      $('#breathStageLabel').textContent = p.desc;
    }
    if (p.program && stage === 1 && voiceMode() === 'files') {
      SA.play('voice', { kind: 'clip', url: VOICE.hold }, 0.95);
    }
    buzz(stage === 1 ? 'strong' : 'tap');
  }


  function startBreath() {
    keepAwake(true);
    breath.running = true;
    breath.breaths = 0;
    breath.round = 1;
    breath.rounds = 3;
    breath.lastPhase = '';
    breath.startedAt = Date.now();
    $('#breathStart').hidden = true;
    $('#breathStop').hidden = false;
    $('#breathCta').classList.add('running');
    $('#breathCount').textContent = arNum(0);
    $('#breathTime').textContent = fmt(0);
    $('#breathHint').textContent = '';
    const p = breathPattern();
    const c = SA.getCtx();
    const t0 = (c ? c.currentTime : 0) + 0.12;
    breath.holds = [];
    if (voiceMode() === 'off') { startBreathStage(0); toast('ابدأ التنفس من أنفك بهدوء'); return; }
    if (voiceMode() === 'tts') {
      speak(p.program ? 'تمرين ويم هوف. ثلاثين نفس عميق، وبعدها حبس، وبعدها نفس استرداد. اقعد أو ارقد.' : p.name + '. اقفل عينيك وخد نفس عميق.');
      startBreathStage(0, t0 + 3.5);
      $('#breathStageLabel').textContent = p.desc;
      return;
    }
    if (p.program) {
      /* المقدمة والتحذير بصوت مسجّل، والإيقاع يبدأ بعدها على نفس الساعة */
      $('#breathPhase').textContent = 'استمع';
      $('#breathSec').textContent = 'المقدمة والتحذير';
      $('#breathStageLabel').textContent = 'مقدمة قصيرة قبل التمرين';
      SA.play('voice', { kind: 'clip', url: VOICE.intro, at: t0 }, 0.95);
      SA.clipDuration(VOICE.intro).then((d) => {
        if (breath.running) startBreathStage(0, t0 + d + 0.25);
      }).catch(() => { if (breath.running) startBreathStage(0); });
      return;
    }
    /* بداية جلسة تأمل: اقفل عينيك + استرخي، وبعدهم يبدأ الإيقاع */
    $('#breathPhase').textContent = 'استمع';
    $('#breathSec').textContent = 'اقفل عينيك واسترخي';
    SA.play('voice', { kind: 'clip', url: VOICE.eyesclosed, at: t0 }, 0.95);
    Promise.all([SA.clipDuration(VOICE.eyesclosed), SA.clipDuration(VOICE.relax)]).then((ds) => {
      if (!breath.running) return;
      const d1 = ds[0] || 0;
      const d2 = ds[1] || 0;
      SA.play('voice2', { kind: 'clip', url: VOICE.relax, at: t0 + d1 + 0.1 }, 0.95);
      startBreathStage(0, t0 + d1 + d2 + 0.35);
    }).catch(() => { if (breath.running) startBreathStage(0); });
  }


  function stopBreath(save) {
    if (!breath.running) return;
    breath.running = false;
    SA.stop('breath');
    SA.stop('voice');
    SA.stop('voice2');
    /* جملة الرجوع للأنفاس الطبيعية في آخر الجلسة */
    if (voiceMode() === 'files') SA.play('voice', { kind: 'clip', url: VOICE.return }, 0.95);
    else speak('خلي نفسك هادي، وارجع للأنفاس الطبيعية.');
    keepAwake(false);
    const sec = Math.round((Date.now() - breath.startedAt) / 1000);
    if (save && breath.breaths > 0 && sec > 15) {
      breathHistory.unshift({ id: breath.id, name: breathPattern().name, breaths: breath.breaths, sec, holds: breath.holds.slice(), at: Date.now() });
      breathHistory = breathHistory.slice(0, 40);
      writeJSON(LS.breath, breathHistory);
      renderBreathHistory();
      toast('الجلسة اتحفظت — ' + arNum(breath.breaths) + ' نفس');
      const holdsTxt = breath.holds.length
        ? '<div class="gstep"><i></i><span>مدة الحبس: ' + breath.holds.map((x) => arNum(x) + ' ث').join(' · ') + '</span></div>'
        : '';
      openSheet('خلصت الجلسة', `
        <div class="guide-steps" style="margin-top:2px">
          <div class="gstep"><i></i><span><b>${breathPattern().name}</b></span></div>
          <div class="gstep"><i></i><span>${arNum(breath.breaths)} نفس في ${fmt(sec)}</span></div>
          ${holdsTxt}
          <div class="gstep"><i></i><span>سلسلتك بقت ${arNum(streakInfo())} يوم متواصل</span></div>
        </div>
        <p style="font-size:11.5px;color:#9db6ae;line-height:1.7;margin:0 0 10px">خلي نفسك هادي دقيقة قبل ما تقوم.</p>
        <button class="opt" data-sumclose="1"><span>تم</span><span class="chev">‹</span></button>`);
    }
    $('#breathStart').hidden = false;
    $('#breathStop').hidden = true;
    $('#breathDone').hidden = true;
    $('#breathCta').classList.remove('running');
    $('#breathPhase').textContent = 'جاهز';
    $('#breathSec').textContent = 'اختار نمط واضغط ابدأ';
    updateOrbState();
    $('#breathHint').textContent = '';
    $('#breathStageLabel').textContent = '';
    $('#breathOrb').style.transform = 'scale(0.6)';
  }

  /* الحركة والعدّاد بيقروا من ساعة الـAudioContext، فلو الشاشة قفلت
     أو الـJS اتوقف، الأصوات بتكمل والعدّاد بيلحق نفسه لما يرجع. */
  function breathTick() {
    if (!breath.running) return;
    const info = SA.pacerInfo();
    const c = SA.getCtx();
    if (!info || !c) return;
    const el = c.currentTime - info.t0;
    const total = info.maxCycles ? info.maxCycles * info.cycle : 0;
    const cyclesDone = el > 0 ? Math.max(0, Math.floor(el / info.cycle)) : 0;
    if (breath.counting && cyclesDone > breath.lastCyc) {
      breath.breaths += cyclesDone - breath.lastCyc;
      breath.lastCyc = cyclesDone;
      $('#breathCount').textContent = arNum(breath.breaths);
      if (breathPattern().program && breath.stage === 0 && breath.breaths >= 25 && breath.breaths <= 30) {
        buzz(breath.breaths >= 30 ? 'strong' : 'double');
        if (breath.breaths === 25) speak('فاضل خمس أنفاس');
      }
    }
    /* نهاية البرنامج بتتحسب من ساعة الصوت نفسها (مش من جدولة المجدول
       اللي بيحجز لقدام ١٢ ثانية) */
    if (total && el >= total) {
      const p = breathPattern();
      if (p.program && breath.stage === 0) {
        breath.lastCyc = 0;
        $('#breathCount').textContent = arNum(breath.breaths);
        buzz('strong');
        startBreathStage(1);
        toast('احبس والرئتين فاضية — اضغط «خلصت» لما تحتاج تتنفس');
      } else if (p.program && breath.stage === 2) {
        if (breath.round < breath.rounds) {
          breath.round += 1;
          buzz('strong');
          startBreathStage(0);
          toast('جولة ' + arNum(breath.round) + ' — ابدأ الـ30 نفس');
        } else {
          buzz('strong');
          stopBreath(true);
          toast('خلصت جلسة ويم هوف — ارتاح دقيقة');
        }
      }
      return;
    }
    if (el < 0) {
      $('#breathPhase').textContent = 'استمع';
      $('#breathSec').textContent = 'للتعليمات';
      return;
    }
    const pos = el % info.cycle;
    let acc = 0;
    let step = info.steps[0];
    for (let k = 0; k < info.steps.length; k++) {
      if (pos < acc + info.steps[k].d) { step = info.steps[k]; break; }
      acc += info.steps[k].d;
    }
    const inStep = pos - acc;
    const prog = Math.min(1, Math.max(0, inStep / step.d));
    let scale = 0.6;
    if (step.phase === 'in' || step.phase === 'fin') scale = 0.6 + 0.4 * prog;
    else if (step.phase === 'out' || step.phase === 'fout') scale = 1 - 0.4 * prog;
    else if (step.phase === 'hold' || step.phase === 'deep' || step.phase === 'peak') scale = 1;
    $('#breathOrb').style.transform = 'scale(' + scale.toFixed(3) + ')';
    if (step.phase !== breath.lastPhase) {
      breath.lastPhase = step.phase;
      if (!(breathPattern().program && breath.stage === 1)) {
        $('#breathHint').textContent = PHASE_HINT[step.phase] || '';
      }
      buzz(PHASE_BUZZ[step.phase] || 'tap');
      if (!(breathPattern().program && breath.stage === 0)) speak(PHASE_SAY[step.phase]);
    }
    $('#breathPhase').textContent = PHASE_AR[step.phase] || '';
    if (breathPattern().program && breath.stage === 1) {
      const target = Math.min(90, 30 + 15 * (breath.round - 1));
      $('#breathSec').textContent = fmt(Math.round(el)) + ' / ' + arNum(target) + ' ث';
      $('#breathHint').textContent = 'لو حسّيت بدوخة أو طنين، خفّف ووقف';
    } else {
      $('#breathSec').textContent = arNum(Math.ceil(step.d - inStep)) + ' ث';
    }
    $('#breathTime').textContent = fmt(Math.round((Date.now() - breath.startedAt) / 1000));
  }

  $('#breathPatterns').addEventListener('click', (e) => {
    const b = e.target.closest('[data-bp]');
    if (!b) return;
    if (breath.running) stopBreath(true);
    breath.id = b.dataset.bp;
    breath.chosen = true;
    writeJSON(LS.pick, breath.id);
    renderBreathPatterns();
    toast('النمط: ' + breathPattern().name);
  });

  const breathStageEl = $('.breath-stage');
  if (breathStageEl) {
    breathStageEl.addEventListener('click', () => {
      if (breath.running) return;
      if (!breath.chosen) {
        toast('اختار نمط الأول');
        breathStageEl.classList.add('nudge');
        setTimeout(() => breathStageEl.classList.remove('nudge'), 420);
        return;
      }
      $('#breathStart').click();
    });
  }

  $('#breathStart').addEventListener('click', () => {
    const p = breathPattern();
    const hasHold = p.program || p.steps.some((s) => s.phase === 'hold' || s.phase === 'hold2');
    const holdTxt = p.program
      ? '<b>ويم هوف:</b> 30 نفس عميق متتابع، وبعدها <b>حبس والرئتين فاضية</b>، وبعدها نفس استرداد كبير مع حبس 15 ثانية — 3 جولات.'
      : (hasHold
        ? 'النمط ده فيه <b>حبس نفس</b> بين الشهيق والزفير.'
        : 'النمط ده تنفس بطيء متساوي من غير حبس.');
    openSheet('قبل ما تبدأ', `
      <p style="font-size:12.5px;color:#cfe0d9;line-height:1.9;margin:0 0 10px">${holdTxt}</p>
      <p style="font-size:12.5px;color:#e8cb8f;line-height:1.9;margin:0 0 12px">
      <b>ممنوع في الماء أو جنبه، وممنوع أثناء السواقة، وممنوع واقف — اقعد أو ارقد.</b>
      وممنوع لو عندك حالة قلبية أو ضغط أو صرع أو حمل أو مشكلة تنفسية.
      لو حسّيت بدوخة أو طنين أو ضيق نفس: خفّف ووقف فورًا وارجع لتنفسك الطبيعي.</p>
      <button class="opt" data-breathstart="1"><span>فاهم، ابدأ</span><span class="chev">‹</span></button>`);
  });

  $('#breathStop').addEventListener('click', () => stopBreath(true));
  $('#breathEyes').addEventListener('click', () => {
    $('#eyesVeil').hidden = false;
    if (!breath.running) toast('ابدأ الجلسة الأول، وبعدها الشاشة هتفضل مقفولة');
  });
  $('#eyesVeil').addEventListener('click', () => { $('#eyesVeil').hidden = true; });
  $('#breathDone').addEventListener('click', () => {
    const info = SA.pacerInfo();
    const c = SA.getCtx();
    if (info && c) {
      const sec = Math.max(0, Math.round(c.currentTime - info.t0));
      breath.holds.push(sec);
      const prev = readJSON(LS.holds, []);
      prev.unshift({ at: Date.now(), holds: breath.holds.slice() });
      writeJSON(LS.holds, prev.slice(0, 20));
    }
    startBreathStage(2);
  });
  $('#breathStreak').addEventListener('click', (e) => {
    if (!e.target.closest('#restBtn')) return;
    const k = dayKey(Date.now());
    if (restDays.indexOf(k) < 0) restDays.unshift(k);
    restDays = restDays.slice(0, 120);
    writeJSON(LS.rest, restDays);
    renderBreathStreak();
    toast('اتسجّل يوم راحة — السلسلة مش هتتكسر');
  });
  el.sheetBody.addEventListener('click', (e) => {
    if (e.target.closest('[data-sumclose]')) closeSheet();
  });
  $('#guideOpen').addEventListener('click', () => openGuide(false));
  $('#guideGo').addEventListener('click', () => { const st = guideStartAfter; closeGuide(); if (st) startBreath(); });
  $('#guideSkip').addEventListener('click', () => { closeGuide(); startBreath(); });
  $('#guideClose').addEventListener('click', () => { const st = guideStartAfter; closeGuide(); if (st) startBreath(); });
  $('#voiceModes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vm]');
    if (!b) return;
    settings.voiceMode = b.dataset.vm;
    writeJSON(LS.settings, settings);
    renderVoiceModes();
    if (settings.voiceMode === 'files') SA.play('voice', { kind: 'clip', url: VOICE.relax }, 0.95);
    else if (settings.voiceMode === 'tts') speak('الإرشاد الصوتي بكلام الجهاز شغال');
    else if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (err) {} }
  });
  el.sheetBody.addEventListener('click', (e) => {
    if (!e.target.closest('[data-breathstart]')) return;
    closeSheet();
    openGuide(true);
  });

  /* ============ الرسم الموجي ============ */
  const canvas = $('#viz');
  const cctx = canvas.getContext('2d');
  function draw() {
    breathTick();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = canvas.clientWidth || 290;
    if (canvas.width !== Math.round(size * dpr)) {
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    const w = canvas.width, h = canvas.height;
    cctx.clearRect(0, 0, w, h);
    const an = SA.getAnalyser();
    if (!an) { requestAnimationFrame(draw); return; }
    const cx = w / 2, cy = h / 2;
    const min = Math.min(w, h);
    const baseR = min * 0.30;

    /* نبض هادئ مع شدة الصوت */
    const td = new Float32Array(an.fftSize);
    an.getFloatTimeDomainData(td);
    let sum = 0;
    for (let i = 0; i < td.length; i++) sum += td[i] * td[i];
    const rms = Math.sqrt(sum / td.length);
    const pulse = Math.min(1, rms * 5);

    /* حلقة ذهبية رقيقة */
    cctx.beginPath();
    cctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    cctx.strokeStyle = 'rgba(232,203,143,' + (0.28 + pulse * 0.45) + ')';
    cctx.lineWidth = Math.max(1.2, min / 240);
    cctx.stroke();

    /* هالة ناعمة */
    const halo = cctx.createRadialGradient(cx, cy, baseR * 0.6, cx, cy, baseR * 1.12);
    halo.addColorStop(0, 'rgba(232,203,143,0)');
    halo.addColorStop(0.75, 'rgba(232,203,143,' + (0.05 + pulse * 0.14) + ')');
    halo.addColorStop(1, 'rgba(232,203,143,0)');
    cctx.fillStyle = halo;
    cctx.beginPath();
    cctx.arc(cx, cy, baseR * 1.12, 0, Math.PI * 2);
    cctx.fill();

    const data = new Uint8Array(an.frequencyBinCount);
    an.getByteFrequencyData(data);
    const bars = 64;
    for (let i = 0; i < bars; i++) {
      const v = data[Math.floor((i / bars) * (data.length * 0.42))] / 255;
      const vv = Math.max(v, pulse * 0.32);
      const len = 3 + vv * min * 0.115;
      const a = (Math.PI * 2 * i) / bars - Math.PI / 2;
      const x1 = cx + Math.cos(a) * (baseR + min * 0.035);
      const y1 = cy + Math.sin(a) * (baseR + min * 0.035);
      const x2 = cx + Math.cos(a) * (baseR + min * 0.035 + len);
      const y2 = cy + Math.sin(a) * (baseR + min * 0.035 + len);
      cctx.strokeStyle = 'rgba(232,203,143,' + (0.22 + v * 0.62) + ')';
      cctx.lineWidth = Math.max(1.4, min / 190);
      cctx.beginPath();
      cctx.moveTo(x1, y1);
      cctx.lineTo(x2, y2);
      cctx.stroke();
    }
    requestAnimationFrame(draw);
  }

  /* ============ التشغيل ============ */
  function boot() {
    if (location.search.indexOf('shot') >= 0) document.body.classList.add('shot');
    MediaSessionBridge.onAction((action) => {
      if (action === 'play') {
        if (!player.playing) { startPlayback(); updatePlayerUI(); renderLib(); renderFavs(); }
        else if (!mixPlaying && mix.length) { syncMixAudio(); renderMix(); }
      } else if (action === 'pause') {
        if (player.playing) { pause(); updatePlayerUI(); }
        if (mixPlaying) { SA.stopAll(); SA.resetMaster(); mixPlaying = false; MediaSessionBridge.setPlaying(false); renderMix(); }
      } else if (action === 'next') {
        step(1);
      } else if (action === 'previous') {
        step(-1);
      } else if (action === 'stop') {
        stopPlayback();
        if (mixPlaying) { SA.stopAll(); SA.resetMaster(); mixPlaying = false; MediaSessionBridge.stop(); renderMix(); }
      }
    });
    SA.setMasterVolume(settings.volume);
    syncSettingsUI();
    renderHome();
    renderLib();
    renderFavs();
    renderMix();
    renderSavedMixes();
    loadMusicClips();
    updatePlayerUI();
    draw();
    /* استرجاع آخر جلسة عند الفتح */
    if (settings.restore && lastSession.id) {
      const s = byId(lastSession.id);
      if (s && s.kind !== 'session') player.id = s.id;
      updatePlayerUI();
    }
    /* hash routing مفيد للاختبار والروابط */
    const h = (location.hash || '').replace('#', '');
    if (h && $('#screen-' + h)) nav(h);
  }

  /* خطاف اختبار محلي فقط (يُفعّل مع ?shot) */
  if (location.search.indexOf('shot') >= 0) {
    window.__dbg = { player, getMix: () => mix, getFavs: () => favs, settings, SA, breath, startBreathStage, stopBreath };
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();

  /* الصوت بيفضل شغال لما التطبيق يروح للخلفية أو الشاشة تقفل:
     خدمة التشغيل الأمامية في أندرويد هي اللي بتحافظ عليه،
     فمبنوقفش المحرك هنا إلا لو الصفحة بتتقفل خلاص في المتصفح. */
  window.addEventListener('pagehide', (e) => {
    const native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    if (native || e.persisted) return;
    try { SA.suspend(); } catch (err) {}
  });
  window.addEventListener('pageshow', () => { try { SA.unsuspend(); } catch (e) {} });
})();
