"""PixelLab alpine chalet -> CABIN (landmark.cabin, the "Sobre" house) in
src/app/game/sprites/library/landmarks.sprites.ts. Drawn from scratch for the platformer view.
Frame 0 is the art; frame 1 is the door swung open (drawn here), while the hero goes in or out.
The lit window glass is marked to glow at night."""
import colorsys
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/cabin/try1.png'
TS = 'src/app/game/sprites/library/landmarks.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'
# Window glass boxes (x0, y0, x1, y1) in the cropped art: upper floor, left, right, the door's own pane.
WINDOWS = [(44, 35, 53, 43), (21, 67, 30, 75), (67, 67, 76, 75), (47, 69, 50, 71)]
DOOR = (43, 65, 54, 86)          # the door leaf, inside its frame
INSIDE, INSIDE_LIT = (0x24, 0x18, 0x1c), (0x4a, 0x30, 0x22)

def lit(p):
  h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])
  return 0.11 <= h <= 0.2 and 0.12 <= s <= 0.5 and v > 0.82

im = Image.open(SRC).convert('RGBA')
im = im.crop(im.getbbox())
alpha = im.getchannel('A')
q = im.convert('RGB').quantize(56, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
art = q.convert('RGBA'); art.putalpha(alpha)
glow = set()
for x0, y0, x1, y1 in WINDOWS:
  for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
      if im.getpixel((x, y))[3] and lit(im.getpixel((x, y))): glow.add((x, y))

# Frame 1: the door swings in: the doorway goes dark, warm light on the floor, the leaf's edge on the left.
opened = art.copy()
x0, y0, x1, y1 = DOOR
leaf = art.getpixel((x0 + 2, (y0 + y1) // 2))[:3]
for y in range(y0, y1 + 1):
  for x in range(x0, x1 + 1):
    opened.putpixel((x, y), (leaf if x <= x0 + 1 else INSIDE_LIT if y >= y1 - 2 else INSIDE) + (255,))

pal, frames = {}, []
for f, img in enumerate((art, opened)):
  rows = []
  for y in range(img.height):
    r = ''
    for x in range(img.width):
      p = img.getpixel((x, y))
      if p[3] < 128: r += '.'; continue
      g = (x, y) in glow and not (f == 1 and x0 <= x <= x1 and y0 <= y <= y1)
      key = (p[:3], g)
      if key not in pal: pal[key] = KEYS[len(pal)]
      r += pal[key]
    rows.append(r)
  frames.append(rows)
assert len(pal) <= len(KEYS), len(pal)

def entry(k, c, g):
  hexc = '#%02x%02x%02x' % c
  return "    %s: { color: '%s', glow: true }" % (k, hexc) if g else "    %s: '%s'" % (k, hexc)
palette = ',\n'.join(entry(k, c, g) for (c, g), k in pal.items())
body = ',\n'.join("    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `" for rows in frames)
block = ("/** The \"Sobre\" house, an alpine chalet (PixelLab art, see sprites-src/pixellab/tools/cabin_to_ts.py).\n"
         " * Frame 1 is the door swung open, while the hero goes in or out. */\n"
         "export const CABIN: PixelSpriteDef = {\n  id: 'landmark.cabin',\n  group: 'landmark',\n  snow: true,\n"
         "  palette: {\n" + palette + "\n  },\n  frames: [\n" + body + "\n  ]\n};")
s = open(TS, encoding='utf8').read()
a = s.index("id: 'landmark.cabin'")
a = s.rfind('/**', 0, a)
b = s.index('\n};', a) + 3
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(art.size, len(pal), 'colours,', len(glow), 'lit pixels')
