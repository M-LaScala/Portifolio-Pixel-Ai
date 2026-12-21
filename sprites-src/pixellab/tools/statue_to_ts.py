"""PixelLab statue (a medieval scholar with an abacus) -> landmark.statue in
src/app/game/sprites/library/landmarks.sprites.ts. Drawn from scratch for the platformer view.
Retouches: the scholar's own pedestal came in perspective, so he stands on the flat front pedestal of
try 2 instead; the wooden abacus becomes rubbed, golden bronze (it is a statue); the green patina is
dulled; </> is engraved on the pedestal's panel. Its winter variant comes from winter_to_ts.py."""
import colorsys
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/statue/try3.png'     # the scholar
PEDESTAL = 'sprites-src/pixellab/raw/props/statue/try2.png'  # its pedestal, from row PEDESTAL_TOP down
PEDESTAL_TOP = 50
BOOTS = (0x2a, 0x4b, 0x44)   # try 2's brown boots peeking under the robe become bronze
TS = 'src/app/game/sprites/library/landmarks.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'
# Each wood colour of the abacus -> a golden bronze of the same lightness, so beads and frame keep their contrast.
GOLD = {(0x40, 0x17, 0x0f): (0x4a, 0x34, 0x18), (0x74, 0x2a, 0x0e): (0x7a, 0x5c, 0x2a), (0x9c, 0x43, 0x0f): (0xa8, 0x80, 0x3a),
        (0xc5, 0x66, 0x12): (0xd4, 0xb0, 0x58), (0xee, 0x93, 0x1e): (0xf0, 0xdc, 0x8a), (0xff, 0xca, 0x4e): (0xff, 0xf0, 0xb0)}
ABACUS_MAX_Y = 50                      # the orange below this is the plaque, which stays
ENGRAVE = (0xc8, 0xc8, 0xcc)
# '</>' on the plaque, from its top-left glass corner (x, y).
GLYPHS = [(1, 0), (0, 1), (1, 2), (4, 0), (4, 1), (3, 2), (6, 0), (7, 1), (6, 2)]
PLAQUE_AT = (11, 64)

def load(path):
  im = Image.open(path).convert('RGBA')
  return im.crop(im.getbbox())
scholar, base = load(SRC), load(PEDESTAL)
im = Image.new('RGBA', (base.width, base.height), (0, 0, 0, 0))
im.alpha_composite(base.crop((0, PEDESTAL_TOP, base.width, base.height)), (0, PEDESTAL_TOP))
im.alpha_composite(scholar.crop((0, 0, base.width, PEDESTAL_TOP)), (0, 0))
for y in range(PEDESTAL_TOP - 4, PEDESTAL_TOP + 1):
  for x in range(im.width):
    p = im.getpixel((x, y))
    if p[3] and p[0] > p[2] + 20 and p[0] > p[1]:
      im.putpixel((x, y), BOOTS + (255,))
for y in range(min(ABACUS_MAX_Y, im.height)):
  for x in range(im.width):
    p = im.getpixel((x, y))
    if not p[3]: continue
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])
    if 0.02 <= h <= 0.14 and s > 0.45:
      im.putpixel((x, y), GOLD.get(p[:3], (0xa8, 0x80, 0x3a)) + (255,))
# The green patina was the most saturated colour on screen (jade, almost neon in the winter light):
# it is dulled and darkened into the family of the moss and the pines.
PATINA_SAT, PATINA_VAL = 0.6, 0.88
for y in range(im.height):
  for x in range(im.width):
    p = im.getpixel((x, y))
    if not p[3]: continue
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])
    if 0.25 <= h <= 0.5 and s > 0.2:
      im.putpixel((x, y), tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h, s * PATINA_SAT, v * PATINA_VAL)) + (255,))
for dx, dy in GLYPHS:
  im.putpixel((PLAQUE_AT[0] + dx, PLAQUE_AT[1] + dy), ENGRAVE + (255,))
alpha = im.getchannel('A')
q = im.convert('RGB').quantize(50, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im = q.convert('RGBA'); im.putalpha(alpha)

pal, rows = {}, []
for y in range(im.height):
  r = ''
  for x in range(im.width):
    p = im.getpixel((x, y))
    if p[3] < 128: r += '.'; continue
    if p[:3] not in pal: pal[p[:3]] = KEYS[len(pal)]
    r += pal[p[:3]]
  rows.append(r)

palette = ',\n'.join("    %s: '#%02x%02x%02x'" % ((k,) + c) for c, k in pal.items())
block = ("/** Bronze statue of a medieval scholar with an abacus on a stone pedestal (career: the journey is written\n"
         " * on its plaques). PixelLab art, see sprites-src/pixellab/tools/statue_to_ts.py. */\n"
         "export const STATUE: PixelSpriteDef = {\n  id: 'landmark.statue',\n  group: 'landmark',\n  snow: true,\n"
         "  palette: {\n" + palette + "\n  },\n  frames: [\n    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `\n  ]\n};")
s = open(TS, encoding='utf8').read()
a = s.index('/** Bronze statue of ')
b = s.index('\n};', a) + 3
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(im.size, len(pal), 'colours')
