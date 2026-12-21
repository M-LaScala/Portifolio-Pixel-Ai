"""PixelLab coffee stall -> STALL in src/app/game/sprites/library/village.sprites.ts.
Drawn from scratch for the platformer view (flat front, not 3D): a village stand with a moss green
awning, copper pot and lantern. Frame 0 is the whole stall (drawn behind the vendor); frame 1 is
only its counter and what stands on it, drawn over him. The chalkboard is widened and lettered
CAFE by hand, the lantern glows at night, and in winter the mossy roof board is under snow."""
import colorsys
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/stall/try1.png'
TS = 'src/app/game/sprites/library/village.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'
COUNTER_FROM = 32            # rows from here down are the counter, its posts and the pot: over the vendor
LANTERN = (44, 21, 53, 32)   # x0, y0, x1, y1
ROOF_ROWS = 8                # the mossy board on top of the awning
BOARD = (16, 46, 36, 53)     # the chalkboard, frame included
CHALK, SLATE, FRAME = (232, 228, 214), (44, 58, 54), (150, 96, 52)
LETTERS = ['XXX X.. X.. XXX', '.X. X.X XXX X.X', 'XXX X.. XX. X..', 'XXX XX. X.. XXX']   # C A F E

im = Image.open(SRC).convert('RGBA')
im = im.crop(im.getbbox())
alpha = im.getchannel('A')
q = im.convert('RGB').quantize(44, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im = q.convert('RGBA'); im.putalpha(alpha)

# The chalkboard: a wooden frame round a slate, CAFE in chalk.
x0, y0, x1, y1 = BOARD
for y in range(y0, y1 + 1):
  for x in range(x0, x1 + 1):
    edge = y in (y0, y1) or x in (x0, x1)
    im.putpixel((x, y), (FRAME if edge else SLATE) + (255,))
for i, letter in enumerate(LETTERS):
  for dy, row in enumerate(letter.split()):
    for dx, c in enumerate(row):
      if c == 'X': im.putpixel((x0 + 3 + i * 4 + dx, y0 + 2 + dy), CHALK + (255,))

def lit(c, x, y):
  lx0, ly0, lx1, ly1 = LANTERN
  h, s, v = colorsys.rgb_to_hsv(*[q / 255 for q in c])
  return lx0 <= x <= lx1 and ly0 <= y <= ly1 and 0.08 <= h <= 0.2 and v > 0.75

def snowy(c, y):
  r, g, b = c
  return y < ROOF_ROWS and g > r and g > b

pal, glow = {}, set()
def key(c):
  if c not in pal: pal[c] = KEYS[len(pal)]
  return pal[c]
whole, winter = [], []
for y in range(im.height):
  r = w = ''
  for x in range(im.width):
    p = im.getpixel((x, y))
    if p[3] < 128: r += '.'; w += '.'; continue
    c = p[:3]
    k = key(c)
    if lit(c, x, y): glow.add(k)
    r += k
    if snowy(c, y): w += '*' if colorsys.rgb_to_hsv(*[q / 255 for q in c])[2] > 0.45 else '+'
    else: w += k
  whole.append(r); winter.append(w)
counter = [r if y >= COUNTER_FROM else '.' * len(r) for y, r in enumerate(whole)]
assert len(pal) <= len(KEYS), len(pal)

def frame(rows): return "    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `"
palette = ',\n'.join(("    %s: { color: '#%02x%02x%02x', glow: true }" if k in glow else "    %s: '#%02x%02x%02x'") % ((k,) + c)
                     for c, k in pal.items())
block = ("/** The vendor's coffee stall: PixelLab art, see sprites-src/pixellab/tools/stall_to_ts.py.\n"
         " * Frames: 0 the whole stall (behind the vendor), 1 its counter (drawn over him). */\n"
         "export const STALL: PixelSpriteDef = {\n  id: 'prop.stall',\n  group: 'prop',\n  fps: 0,\n  snow: true,\n"
         "  palette: {\n" + palette + "\n  },\n"
         "  seasonal: {\n    winter: {\n      palette: { '*': '@snow1', '+': '@snow0' },\n      frames: [\n"
         + frame(winter).replace('\n', '\n    ') + ",\n" + frame(counter).replace('\n', '\n    ') + "\n      ]\n    }\n  },\n"
         "  frames: [\n" + frame(whole) + ",\n" + frame(counter) + "\n  ]\n};")
s = open(TS, encoding='utf8').read()
a = s.index("/** The vendor's coffee stall.")
b = s.index('\n};', a) + 3
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(im.size, len(pal), 'colours', len(glow), 'glowing')
