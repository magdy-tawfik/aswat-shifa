# مكوّنات ومصادر خارجية

## كود
- **tonal** v6.19.1 — https://github.com/tonaljs/tonal — رخصة MIT، حقوق (c) 2015 danigb.
  مستخدمة في نظرية الموسيقى: السلالم والمقامات وتحويل النوتة لتردد.
  الملف: `www/js/vendor/tonal.min.js` (فيه نص الرخصة في أوله).

## تسجيلات صوتية
كلها CC0 أو ملك عام، ومضغوطة Opus 48kbps:

| الملف | المصدر | الرخصة |
|---|---|---|
| `www/audio/rain.ogg` | Wikimedia Commons — File:Rain (1).ogg | ملك عام (Public domain) |
| `www/audio/stream.ogg` | Wikimedia Commons — File:433589 jackthemurray stream-river-water-up-close.wav | CC0 |
| `www/audio/storm.ogg` | Wikimedia Commons — File:Rain thunder and birds.ogg | ملك عام (Public domain) |

كل باقي الأصوات في التطبيق (الترددات، النبضات، الطبيعة، الموسيقى، الأوعية) مولّدة رياضيًا
داخل التطبيق بـWeb Audio، ومفيش أي ملف صوتي غير الملفات التلاتة اللي فوق.

## مكتبات JavaScript مضمَّنة (vendor)
- **flubber** — morph بين مسارات SVG. MIT. https://github.com/veltman/flubber (v0.4.2)
- **bezier-easing** — منحنيات تسهيل cubic-bezier. MIT. https://github.com/gre/bezier-easing (v2.1.0)
- **vivus** — رسم الخطوط تدريجيًا. MIT. https://github.com/maxwellito/vivus (v0.4.6)
