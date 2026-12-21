"""PixelLab guild house -> GUILD in src/app/game/sprites/library/village.sprites.ts.
Drawn from scratch for the platformer view (flat front, not 3D). The art came with blue glass:
the glass of each window is repainted warm and marked to glow at night (the banner stays blue); the
cream plaster is toned down. Its winter variant comes from winter_to_ts.py: run that one after this."""
import colorsys
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/guild/try1.png'
TS = 'src/app/game/sprites/library/village.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'
# Window glass boxes (x0, y0, x1, y1) in the cropped art: dormer, upper left, upper right, lower left, lower right.
WINDOWS = [(19, 25, 27, 32), (28, 55, 34, 61), (65, 55, 69, 62), (22, 90, 28, 98), (71, 90, 78, 98)]
LIT, LIT_HI = (0xff, 0xcf, 0x5a), (0xff, 0xf1, 0xb8)

im = Image.open(SRC).convert('RGBA')
im = im.crop(im.getbbox())
glow = {}
for x0, y0, x1, y1 in WINDOWS:
  for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
      p = im.getpixel((x, y))
      if p[3] and p[2] > p[0] + 25 and p[2] >= p[1]:
        glow[(x, y)] = LIT_HI if sum(p[:3]) > 330 else LIT
alpha = im.getchannel('A')
q = im.convert('RGB').quantize(56, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im = q.convert('RGBA'); im.putalpha(alpha)
# The cream plaster was much lighter than everything else in the village, and at dusk and night it
# glowed like a floodlit wall: it is taken one step down in value.
PLASTER = 0.86
for y in range(im.height):
  for x in range(im.width):
    p = im.getpixel((x, y))
    if not p[3] or (x, y) in glow: continue
    h, s_, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])
    if 0.06 <= h <= 0.16 and s_ < 0.42 and v > 0.78:
      im.putpixel((x, y), tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h, s_, v * PLASTER)) + (255,))

pal, rows = {}, []
for y in range(im.height):
  r = ''
  for x in range(im.width):
    p = im.getpixel((x, y))
    if p[3] < 128: r += '.'; continue
    key = (glow[(x, y)], True) if (x, y) in glow else (p[:3], False)
    if key not in pal: pal[key] = KEYS[len(pal)]
    r += pal[key]
  rows.append(r)
assert len(pal) <= len(KEYS), len(pal)

def entry(k, c, lit):
  hexc = '#%02x%02x%02x' % c
  return "    %s: { color: '%s', glow: true }" % (k, hexc) if lit else "    %s: '%s'" % (k, hexc)
palette = ',\n'.join(entry(k, c, lit) for (c, lit), k in pal.items())
block = ("/** Guild house behind the quest board (not interactive): PixelLab art, see sprites-src/pixellab/tools/guild_to_ts.py. */\n"
         "export const GUILD: PixelSpriteDef = {\n  id: 'landmark.guild',\n  group: 'landmark',\n  snow: true,\n"
         "  palette: {\n" + palette + "\n  },\n  frames: [\n    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `\n  ]\n};")
s = open(TS, encoding='utf8').read()
a = s.index('/** Guild house behind the quest board')
b = s.index('\n};', a) + 3
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(im.size, len(pal), 'colours,', len(glow), 'lit pixels')
