"""Matheus, the backpacker by the campfire, made from the PixelLab hero's frames (free, no generation):
the purple hoodie becomes an olive jacket, the jeans khaki trousers, and a leather backpack with a red
bedroll goes on his back. Writes raw/matheus/*.png (also the rain frames, holding the umbrella), which hero_to_ts.py --matheus turns into pixel maps.
Usage: python sprites-src/pixellab/tools/matheus.py"""
import colorsys, os
from PIL import Image
HERE = os.path.join(os.path.dirname(__file__), '..')
RAW = os.path.join(HERE, 'raw')
FRAMES = {'idle-0': 'idle/0.png', 'walk-%d': 'walk/%d.png', 'jump': 'pose/jump2-clean.png'}

def recolor(p):
  r, g, b, a = p
  if a < 128: return p
  h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
  deg = h * 360
  if s > 0.18 and 260 <= deg <= 335:          # hoodie purple -> olive jacket
    h2, s2, v2 = 85 / 360, min(1, s * 1.0 + 0.1), v * 0.95
  elif s > 0.18 and 195 <= deg < 260:         # jeans blue -> khaki
    h2, s2, v2 = 40 / 360, s * 0.75, min(1, v * 1.15)
  else:
    return p
  r2, g2, b2 = colorsys.hsv_to_rgb(h2, s2, v2)
  return (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)

PACK = ['.yyyy.', 'oYYYYo', 'oaaaao', 'oaAAao', 'oaaaao', 'oaaaAo', 'oaaaao', 'oooooo']
PACK_COLORS = {'o': (16, 10, 18), 'y': (200, 74, 58), 'Y': (143, 47, 36), 'a': (138, 90, 50), 'A': (92, 58, 33)}

def pack_on(im, top=None):
  """`top` is the top of the head; given for the rain frames, whose first rows are the umbrella."""
  if top is None:
    top = next(y for y in range(im.height) if any(im.getpixel((x, y))[3] >= 128 for x in range(im.width)))
  # the back of the torso: the leftmost drawn pixel a little under the head
  torso = [min(x for x in range(im.width) if im.getpixel((x, y))[3] >= 128) for y in range(top + 9, top + 13)]
  px, py = min(torso) - 4, top + 8
  for j, line in enumerate(PACK):
    for i, ch in enumerate(line):
      if ch != '.': im.putpixel((px + i, py + j), PACK_COLORS[ch] + (255,))
  return im

def make(src, top=None):
  im = Image.open(os.path.join(RAW, src)).convert('RGBA')
  im.putdata([recolor(p) for p in im.get_flattened_data()])
  return pack_on(im, top)

def breathe(im, waist=16):
  out = Image.new('RGBA', im.size, (0, 0, 0, 0))
  out.paste(im.crop((0, 0, im.width, waist)), (0, 1))
  out.paste(im.crop((0, waist + 1, im.width, im.height)), (0, waist + 1))
  return out

out = os.path.join(RAW, 'matheus')
idle = make('idle/0.png'); idle.save(os.path.join(out, 'idle-0.png'))
breathe(idle).save(os.path.join(out, 'idle-1.png'))
for i in range(1, 9): make(f'walk/{i}.png').save(os.path.join(out, f'walk-{i}.png'))
make('pose/jump2-clean.png').save(os.path.join(out, 'jump.png'))
# In the rain, holding the umbrella (36x40 frames, the body 12 rows down: his head starts at row 13)
rain = make('acc/idle-umbrella-final.png', 13); rain.save(os.path.join(out, 'rain-idle-0.png'))
breathe(rain, 28).save(os.path.join(out, 'rain-idle-1.png'))
for i in range(1, 9): make(f'rain/walk-{i}-final.png', 13).save(os.path.join(out, f'rain-walk-{i}.png'))
print('ok')
