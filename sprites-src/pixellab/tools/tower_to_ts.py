"""PixelLab watchtower -> WATCHTOWER in src/app/game/sprites/library/village.sprites.ts.
The lit window's warm yellows are marked as glow, so it shines at night and casts light.
The drawing faces right; the west tower is mirrored in layout.ts so both face out of the village."""
import colorsys, re
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/tower-tall/try3.png'
TS = 'src/app/game/sprites/library/village.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'

im = Image.open(SRC).convert('RGBA')
im = im.crop(im.getbbox())
# The two lit windows (gable and side), as (x0, y0, x1, y1). Only their brightest warm pixels glow,
# and they get keys of their own: the wood's orange shares colours with them, and a glowing
# palette key lights every pixel that uses it (the whole tower lit up at night).
WINDOWS = [(21, 37, 29, 45), (11, 50, 16, 59)]
def lit(c):
  h, s, v = colorsys.rgb_to_hsv(*(x / 255 for x in c))
  return 25 <= h * 360 <= 65 and s > 0.5 and v > 0.9
orig = im.copy()
# PixelLab uses more shades than the sprite format has keys: merge the closest ones,
# then put the window's lit pixels back exactly (merging would dim them).
q = im.convert('RGB').quantize(55, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
alpha = im.getchannel('A')
im = q.convert('RGBA'); im.putalpha(alpha)
GLOW = set()   # (x, y) of the glowing pixels
for x0, y0, x1, y1 in WINDOWS:
  for y in range(y0, y1):
    for x in range(x0, x1):
      p = orig.getpixel((x, y))
      if p[3] >= 128 and lit(p[:3]):
        im.putpixel((x, y), p); GLOW.add((x, y))

pal, rows = {}, []
for y in range(im.height):
  r = ''
  for x in range(im.width):
    p = im.getpixel((x, y))
    if p[3] < 128: r += '.'; continue
    c = (p[:3], (x, y) in GLOW)
    if c not in pal: pal[c] = KEYS[len(pal)]
    r += pal[c]
  rows.append(r)
assert len(pal) <= len(KEYS), len(pal)

def entry(c):
  hx = '#%02x%02x%02x' % c[0]
  return "{ color: '%s', glow: true }" % hx if c[1] else "'%s'" % hx
palette = ',\n'.join('    %s: %s' % (k, entry(c)) for c, k in pal.items())
block = ("/** Watchtower at each end of the village (PixelLab art, see sprites-src/pixellab/tools/tower_to_ts.py). */\n"
         "export const WATCHTOWER: PixelSpriteDef = {\n  id: 'prop.tower',\n  group: 'prop',\n  snow: true,\n"
         "  palette: {\n" + palette + "\n  },\n  frames: [\n    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `\n  ]\n};")
s = open(TS, encoding='utf8').read()
a = s.index('/** Watchtower at each end of the village')
b = s.index('\n};', a) + 3
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(im.size, len(pal), 'colours', sum(c[1] for c in pal), 'glow')
