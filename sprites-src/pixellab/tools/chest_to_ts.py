"""PixelLab chest (closed + open, 24x24 each) -> CHEST in src/app/game/sprites/library/landmarks.sprites.ts.
Both frames are cropped to the same box so the body lines up; the bottom row is the resting row."""
import re
from PIL import Image

RAW = 'sprites-src/pixellab/raw/props/'
FRAMES = ['chest24-closed.png', 'chest24-open.png']
TS = 'src/app/game/sprites/library/landmarks.sprites.ts'
KEYS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

imgs = [Image.open(RAW + f).convert('RGBA') for f in FRAMES]
boxes = [i.getbbox() for i in imgs]
box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
imgs = [i.crop(box) for i in imgs]

palette = {}
frames = []
for im in imgs:
  rows = []
  for y in range(im.height):
    r = ''
    for x in range(im.width):
      p = im.getpixel((x, y))
      if p[3] < 128: r += '.'; continue
      hexc = '#%02x%02x%02x' % p[:3]
      if hexc not in palette: palette[hexc] = KEYS[len(palette)]
      r += palette[hexc]
    rows.append(r)
  frames.append(rows)

pal = ',\n'.join("    %s: '%s'" % (k, c) for c, k in sorted(palette.items(), key=lambda kv: kv[1]))
body = ',\n'.join('    `\n' + '\n'.join('      ' + r for r in f) + '\n    `' for f in frames)
block = ("/** Frame 0: closed. Frame 1: open, full of glowing loot. PixelLab art, see sprites-src/pixellab/tools/chest_to_ts.py. */\n"
         "export const CHEST: PixelSpriteDef = {\n  id: 'landmark.chest',\n  group: 'landmark',\n  fps: 0,\n"
         "  palette: {\n" + pal + "\n  },\n  frames: [\n" + body + "\n  ]\n};")
s = open(TS, encoding='utf8').read()
s, n = re.subn(r"/\*\* Frame 0: closed\..*?\*/\nexport const CHEST: PixelSpriteDef = \{.*?\n\};", lambda m: block, s, flags=re.S)
assert n == 1
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print('chest', imgs[0].size, len(palette), 'colours')
