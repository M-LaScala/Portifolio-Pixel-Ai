"""PixelLab fountain -> the FOUNTAIN sprite in src/app/game/sprites/library/village.sprites.ts.
The drawing is still, so the water is animated here: its blue tones are ranked by brightness and a
bright band slides down them frame by frame, so the jets and the basin seem to flow.
Usage: python sprites-src/pixellab/tools/fountain_to_ts.py"""
import colorsys, os, re
from PIL import Image
HERE = os.path.dirname(__file__)
SRC = os.path.join(HERE, '..', 'raw', 'props', 'fountain-front3.png')
TS = os.path.join(HERE, '..', '..', '..', 'src', 'app', 'game', 'sprites', 'library', 'village.sprites.ts')
KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
FRAMES = 4

im = Image.open(SRC).convert('RGBA')
im = im.crop(im.getbbox())
W, H = im.size
lum = lambda p: 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]
def water(p):
  h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in p[:3]))
  return 170 <= h * 360 <= 230 and s > 0.3
px = {(x, y): im.getpixel((x, y)) for y in range(H) for x in range(W) if im.getpixel((x, y))[3] >= 128}
ramp = sorted({p[:3] for p in px.values() if water(p)}, key=lum)

frames = []
for f in range(FRAMES):
  frame = {}
  for (x, y), p in px.items():
    c = p[:3]
    if water(p):
      i = ramp.index(c)
      phase = (y - 2 * f) % (2 * FRAMES)
      if phase == 0: i = min(len(ramp) - 1, i + 2)
      elif phase == FRAMES: i = max(0, i - 1)
      c = ramp[i]
    frame[(x, y)] = c
  frames.append(frame)

# The jet on top of the bowl: the drawing ends it with an ink cap, so open that cap and draw a
# spout above it by hand that rises and falls over the frames, with a few drops at its tip.
PAD = 7                                   # room above the drawing for the spout
JET_X = (23, 24)                          # the jet's two columns in the drawing
LIGHT, MID, TIP = (0xb8, 0xec, 0xf3), (0x6a, 0xcc, 0xd7), (0xe8, 0xf6, 0xff)
HEIGHTS = [3, 5, 6, 4]
DROPS = [[], [(-1, 1), (2, 1)], [(-1, 2), (2, 2), (-2, 4)], [(-2, 3), (3, 3)]]
for f, frame in enumerate(frames):
  moved = {(x, y + PAD): c for (x, y), c in frame.items()}
  moved[(JET_X[0], PAD)], moved[(JET_X[1], PAD)] = LIGHT, MID     # open the ink cap
  h = HEIGHTS[f]
  for k in range(1, h + 1):
    moved[(JET_X[0], PAD - k)] = LIGHT
    moved[(JET_X[1], PAD - k)] = MID
  moved[(JET_X[0], PAD - h)] = TIP
  for dx, dy in DROPS[f]:
    moved[(JET_X[0] + dx, PAD - h + dy)] = LIGHT
  frames[f] = moved
H += PAD

colors = []
for fr in frames:
  for c in fr.values():
    if c not in colors: colors.append(c)
assert len(colors) <= len(KEYS), len(colors)
key = {c: KEYS[i] for i, c in enumerate(colors)}
palette = '\n'.join(f"    {key[c]}: '#{c[0]:02x}{c[1]:02x}{c[2]:02x}'," for c in colors)
body = []
for fr in frames:
  rows = [''.join(key[fr[(x, y)]] if (x, y) in fr else '.' for x in range(W)) for y in range(H)]
  body.append('    `\n' + '\n'.join('      ' + r for r in rows) + '\n    `')

new = f"""/** Fountain by the statue, seen from the front (PixelLab; tools/fountain_to_ts.py animates its water) */
export const FOUNTAIN: PixelSpriteDef = {{
  id: 'prop.fountain',
  group: 'prop',
  // Rest on the row above the bottom one, so the basin sinks 1 px into the grass.
  anchor: [{W // 2}, {H - 1}],
  fps: 6,
  palette: {{
{palette}
  }},
  frames: [
{','.join(chr(10) + b if i else b for i, b in enumerate(body))}
  ]
}};"""
s = open(TS, encoding='utf8').read()
a = s.index('/** Fountain by the statue')
b = s.index('\n};', a) + 3
s = s[:a] + new + s[b:]
open(TS, 'w', encoding='utf8', newline='').write(s)
print(W, 'x', H, len(colors), 'colours', len(ramp), 'water tones')
