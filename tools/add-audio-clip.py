#!/usr/bin/env python3
"""يضيف مقطع صوتي للتطبيق: يحوّله Opus 48k مونو بمستوى موحّد،
ويحطه في www/audio/music/ ويحدّث الـmanifest.

الاستخدام:
  python3 tools/add-audio-clip.py <ملف-الصوت> <id> "<الاسم>" "<وصف قصير>"

بعد كده: npm run sync ثم بناء الـAPK.
"""
import json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'www', 'audio', 'music')
MANIFEST = os.path.join(OUT_DIR, 'manifest.json')


def convert(src, cid):
    os.makedirs(OUT_DIR, exist_ok=True)
    dst = os.path.join(OUT_DIR, cid + '.ogg')
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', src,
        '-ac', '1', '-ar', '48000',
        '-af', 'loudnorm=I=-19:TP=-3',
        '-c:a', 'libopus', '-b:a', '56k', dst
    ], check=True)
    return dst


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    src, cid = sys.argv[1], sys.argv[2]
    name = sys.argv[3] if len(sys.argv) > 3 else cid
    desc = sys.argv[4] if len(sys.argv) > 4 else ''
    dst = convert(src, cid)
    size = os.path.getsize(dst)
    data = {'clips': []}
    if os.path.exists(MANIFEST):
        try:
            data = json.load(open(MANIFEST, encoding='utf-8'))
        except Exception:
            data = {'clips': []}
    clips = [c for c in data.get('clips', []) if c.get('id') != cid]
    clips.append({
        'id': cid,
        'name': name,
        'desc': desc,
        'file': 'audio/music/' + os.path.basename(dst),
        'xfade': 1.6
    })
    data['clips'] = clips
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print('added %s (%d KB) -> %s' % (cid, size // 1024, os.path.relpath(dst, ROOT)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
