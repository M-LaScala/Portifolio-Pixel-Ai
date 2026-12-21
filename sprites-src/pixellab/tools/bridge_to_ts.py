"""PixelLab fishing bridge -> BRIDGE in src/app/game/sprites/library/village.sprites.ts.
An edit of the old bridge (raw/props/bridge/old-norod.png), so it keeps its size and its deck on
row 37 (the sprite's anchor). Frame 0 has the rod leaning on the railing (raw/props/bridge/old-rod.png,
its line cut short); frame 1 is without it (the hero holds the rod). The lanterns glow at night."""
import colorsys
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/bridge/edit1.png'
ROD = 'sprites-src/pixellab/raw/props/bridge/old-rod.png'
TS = 'src/app/game/sprites/library/village.sprites.ts'
KEYS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz0123456789'   # no 'o'
LANTERNS = [(10, 10, 13, 14), (119, 10, 121, 14)]

s = open(TS, encoding='utf8').read()
a = s.index('/** Fishing bridge (east).')
b = s.index('\n};', a) + 3

# The rod leaning on the railing: the old bridge's frame 0 minus its frame 1, saved once as
# raw/props/bridge/old-rod.png. Its line hung from the tip through the deck down into the river and
# read as a stray thread left behind, so it is cut short above the railing with the float dangling.
OUTLINE, FLOAT = '#2a1d1a', '#bf5a3a'
LINE_X, FLOAT_Y = (79, 80), 26
rod_im = Image.open(ROD).convert('RGBA')
rod = {(x, y): '#%02x%02x%02x' % rod_im.getpixel((x, y))[:3]
       for y in range(rod_im.height) for x in range(rod_im.width)
       if rod_im.getpixel((x, y))[3] >= 128 and not (x in LINE_X and y >= FLOAT_Y)}
rod.update({(78, FLOAT_Y): OUTLINE, (79, FLOAT_Y): FLOAT, (80, FLOAT_Y): OUTLINE, (79, FLOAT_Y + 1): OUTLINE})

im = Image.open(SRC).convert('RGBA').crop((0, 0, 132, 58))
alpha = im.getchannel('A')
q = im.convert('RGB').quantize(48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im = q.convert('RGBA'); im.putalpha(alpha)

def lit(c, x, y):
  h, s_, v = colorsys.rgb_to_hsv(*[q / 255 for q in c])
  return any(x0 <= x <= x1 and y0 <= y <= y1 for x0, y0, x1, y1 in LANTERNS) and 0.08 <= h <= 0.2 and v > 0.75

pal, glow = {}, set()
def key(c):
  if c not in pal: pal[c] = KEYS[len(pal)]
  return pal[c]
bare, rodded = [], []
for y in range(im.height):
  r = w = ''
  for x in range(im.width):
    p = im.getpixel((x, y))
    k = '.'
    if p[3] >= 128:
      k = key(p[:3])
      if lit(p[:3], x, y): glow.add(k)
    r += k
    if (x, y) in rod:
      hx = rod[(x, y)]
      w += key(tuple(int(hx[i:i + 2], 16) for i in (1, 3, 5)))
    else: w += k
  bare.append(r); rodded.append(w)
assert len(pal) <= len(KEYS), len(pal)

def frame(rows): return "    `\n" + '\n'.join('      ' + r for r in rows) + "\n    `"
palette = ',\n'.join(("    %s: { color: '#%02x%02x%02x', glow: true }" if k in glow else "    %s: '#%02x%02x%02x'") % ((k,) + c)
                     for c, k in pal.items())
block = ("/** Fishing bridge (east). Its anchor is the deck. PixelLab art, see sprites-src/pixellab/tools/bridge_to_ts.py.\n"
         " * Frames: 0 with the rod leaning on the railing, 1 without it (the hero holds it). */\n"
         "export const BRIDGE: PixelSpriteDef = {\n  id: 'landmark.bridge',\n  group: 'landmark',\n  anchor: [66, 37],\n"
         "  snow: true,\n  snowAbove: 38,\n  palette: {\n" + palette + "\n  },\n  frames: [\n" + frame(rodded) + ",\n" + frame(bare) + "\n  ]\n};")
s = s[:a] + block + s[b:]
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(im.size, len(pal), 'colours', len(glow), 'glowing', len(rod), 'rod pixels')
