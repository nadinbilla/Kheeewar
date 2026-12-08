"""Generate MP3 assets for every Arabic destination object. Requires internet and edge-tts."""
import asyncio
import json
import pathlib
import sys
import os

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'audio' / 'arabic'
ROWS = json.loads((ROOT / 'scripts' / 'arabic-lines.json').read_text(encoding='utf-8'))
VOICE = os.environ.get('KHEEWAR_TTS_VOICE', 'ar-SA-ZariyahNeural')

def valid(path):
    if not path.is_file() or path.stat().st_size < 1024:
        return False
    with path.open('rb') as f:
        h = f.read(3)
    return h == b'ID3' or (len(h) >= 2 and h[0] == 255 and h[1] & 224 == 224)

async def generate():
    import edge_tts
    OUT.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(3)
    async def one(row):
        target = OUT / row['file']
        if valid(target):
            print(f'OK (existing): {target.name}', flush=True)
            return True
        tmp = target.with_suffix('.tmp')
        async with semaphore:
            for attempt in range(3):
                try:
                    voice = VOICE if attempt < 2 else 'ar-EG-SalmaNeural'
                    await asyncio.wait_for(edge_tts.Communicate(row['text'], voice, rate='-15%').save(str(tmp)), timeout=24)
                    if not valid(tmp): raise RuntimeError('Invalid or empty MP3')
                    tmp.replace(target)
                    print(f'OK: {target.name}', flush=True)
                    return True
                except Exception as e:
                    tmp.unlink(missing_ok=True)
                    print(f'Retry {attempt+1}/3 {target.name}: {e}', file=sys.stderr, flush=True)
                    if attempt < 2: await asyncio.sleep(1 + attempt)
        return False
    return all(await asyncio.gather(*(one(row) for row in ROWS)))

if __name__ == '__main__':
    if '--check' in sys.argv:
        missing = [r['file'] for r in ROWS if not valid(OUT / r['file'])]
        print(f'{len(ROWS)-len(missing)}/{len(ROWS)} MP3 present')
        sys.exit(bool(missing))
    sys.exit(0 if asyncio.run(generate()) else 1)
