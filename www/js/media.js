/* ============================================================
   جسر Media Session: يربط محرك الصوت بالخدمة الأصلية (foreground service)
   ويزود أزرار السماعة/الإشعار: تشغيل، إيقاف، التالي، السابق.
   على الويب (بدون Capacitor) يستخدم navigator.mediaSession.
   ============================================================ */
const MediaSessionBridge = (function () {
  const cap = window.Capacitor;
  const native = (cap && cap.Plugins && cap.Plugins.AswatMedia) ? cap.Plugins.AswatMedia : null;
  const listeners = [];
  let active = false;

  if (native && native.addListener) {
    native.addListener('mediaAction', (e) => {
      const a = e && e.action;
      listeners.forEach((f) => { try { f(a); } catch (err) {} });
    });
  }

  function webSession() {
    if (!('mediaSession' in navigator)) return null;
    return navigator.mediaSession;
  }

  function start(title, subtitle) {
    active = true;
    if (native && native.start) {
      native.start({ title: title || 'صوت الصفاء', subtitle: subtitle || '', playing: true }).catch(() => {});
    }
    const ms = webSession();
    if (ms) {
      try {
        if (window.MediaMetadata) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: title || 'صوت الصفاء',
            artist: subtitle || '',
            album: 'صوت الصفاء'
          });
        }
        navigator.mediaSession.playbackState = 'playing';
      } catch (e) {}
    }
  }

  function setPlaying(playing, title, subtitle) {
    if (native && native.setState) {
      const opts = { playing: !!playing };
      if (title) opts.title = title;
      if (subtitle) opts.subtitle = subtitle;
      native.setState(opts).catch(() => {});
    }
    const ms = webSession();
    if (ms) {
      try { navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (e) {}
    }
  }

  function stop() {
    active = false;
    if (native && native.stop) native.stop().catch(() => {});
    const ms = webSession();
    if (ms) {
      try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
    }
  }

  function onAction(fn) {
    if (typeof fn === 'function') listeners.push(fn);
    /* أزرار السماعة على الويب (للتجربة في المتصفح) */
    const ms = webSession();
    if (ms) {
      try {
        ms.setActionHandler('play', () => fn('play'));
        ms.setActionHandler('pause', () => fn('pause'));
        ms.setActionHandler('stop', () => fn('stop'));
        ms.setActionHandler('nexttrack', () => fn('next'));
        ms.setActionHandler('previoustrack', () => fn('previous'));
      } catch (e) {}
    }
  }

  /* خطاف اختبار محلي فقط */
  if (location.search.indexOf('shot') >= 0) {
    window.__mediaAction = (a) => listeners.forEach((f) => { try { f(a); } catch (e) {} });
  }

  return { start, setPlaying, stop, onAction, isNative: !!native, isActive: () => active };
})();
