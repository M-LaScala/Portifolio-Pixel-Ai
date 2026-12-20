"""PixelLab quest board -> QUEST_BOARD in src/app/game/sprites/library/village.sprites.ts.
Drawn from scratch for the platformer view (flat front, not 3D)."""
import re
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/board/try1.png'
TS = 'src/app/game/sprites/library/village.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'

im = Image.open(SRC).convert('RGBA')
im = im.crop(im.getbbox())
alpha = im.getchannel('A')
q = im.convert('RGB').quantize(55, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im = q.convert('RGBA'); im.putalpha(alpha)

pal, rows = {}, []
for y in range(im.height):
  r = ''
  for x in range(im.width):
    p = im.getpixel((x, y))
    if p[3] < 128: r += '.'; continue
    c = p[:3]
    if c not in pal: pal[c] = KEYS[len(pal)]
    r += pal[c]
  rows.append(r)
assert len(pal) <= len(KEYS), len(pal)

palette = ',\n'.join("    %s: '#%02x%02x%02x'" % ((k,) + c) for c, k in pal.items())
block = ("/** Quest board (projects): PixelLab art, see sprites-src/pixellab/tools/board_to_ts.py. */\n"
         "export const QUEST_BOARD: PixelSpriteDef = {\n  id: 'landmark.board',\n  group: 'landmark',\n  snow: true,\n"
         "  palette: {\n" + palette + "\n  },\n  frames: [\n    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `\n  ]\n};")
s = open(TS, encoding='utf8').read()
a = s.index('/** Quest board (projects)')
b = s.index('\n};', a) + 3
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(im.size, len(pal), 'colours')
