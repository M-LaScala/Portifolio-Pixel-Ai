"""Hand-drawn village lamp post, all wood: the old lamp's lantern shape, framed in dark wood, on a slim wooden pole, in three
variants (A classic vine, B full bloom, C wooden bands and moss). Writes raw/props/lamp-<v>.png.
Usage: python tools/lamp_hand.py            (all variants)"""
import math
from PIL import Image

PAL = {
  'o': '#2a1d1a',                                          # outline (@outline in summer)
  'I': '#8a5434', 'i': '#5e3420', 'k': '#3e2214',          # the lantern's frame and roof: dark wood
  'G': '#fff1b8', 'g': '#ffcf5a', 'd': '#e0952a',          # lit glass (glow), from the old lamp
  'L': '#a86742', 'M': '#874e30', 'D': '#633425', 'K': '#4a2a1a',   # wood + knot
  'v': '#5f8a1f', 'V': '#7fae2c', 'n': '#31460f',          # vine: stem, light leaf, dark leaf
  'f': '#e09095', 'F': '#e1485e', 'Y': '#ffd36b',          # flowers
  'm': '#6f8f2a', 'S': '#8a8a94', 's': '#5e5e68',          # moss, stones
}
# The old lamp's lantern (rows 0-12), unchanged.
TOP = [
  '.....o.....',
  '....oIo....',
  '...oIiko...',
  '..oIIiiko..',
  'ooIiiiiikoo',
  '.oiiiiiiio.',
  '.oiGGiggio.',
  '.oiGgiggio.',
  '.oiggiggio.',
  '.oiggigdio.',
  '.oiiiiiiko.',
  '..oIiiiko..',
  '...ooIoo...',
]
COLLAR = ['..oLLMDDo..', '...oLMDo...']
FOOT = ['..oLLMDDo..', '...oLMDo...', '..oLLMDDo..', '.oLLLMMDDo.', 'oLLLLMMMDDo', 'ooooooooooo']
HEIGHT = 43
POLE_ROWS = HEIGHT - len(TOP) - len(COLLAR) - len(FOOT)
POLE = '...oLMDo...'
KNOTS = {4: 'K', 13: 'K', 20: 'K'}                # a few knots and grain lines in the wood

def pole():
  rows = []
  for i in range(POLE_ROWS):
    r = list(POLE)
    if i in KNOTS: r[5] = 'D'; r[6] = KNOTS[i]
    if i % 7 == 2: r[4] = 'M'                     # grain
    rows.append(r)
  return rows

def vine(rows, start, end, flowers, both_sides=False, amp=2.6, period=2.6):
  for i in range(start, end):
    r = rows[i]
    x = 5 + round(amp * math.sin(i / period))
    r[x] = 'v'
    out = x - 1 if x <= 5 else x + 1
    if 0 <= out < 11 and r[out] == '.': r[out] = 'V' if i % 2 else 'n'
    if both_sides and i % 3 == 0:
      other = 2 if x > 5 else 8
      if r[other] == '.': r[other] = 'n'
    if i in flowers and 0 <= out < 11:
      r[out] = flowers[i]                         # the flower blooms where the leaf was

def build(variant):
  body = pole()
  foot = [list(r) for r in FOOT]
  if variant == 'A':
    vine(body, 2, POLE_ROWS, {5: 'F', 12: 'f', 19: 'F'})
  elif variant == 'B':
    vine(body, 0, POLE_ROWS, {2: 'F', 6: 'Y', 9: 'f', 13: 'F', 16: 'Y', 19: 'f', 22: 'F'}, both_sides=True)
  elif variant == 'C':
    for i in (3, 15):                             # two wooden bands round the pole
      body[i] = list('..oIIIIko..')
    vine(body, 10, POLE_ROWS, {14: 'F', 19: 'f'})
    foot[4] = list('oSLLLMMMDso')                 # stones and moss at the foot
    foot[3] = list('.mLLLMMDDm.')
    foot[5] = list('oooooooooooo'[:11])
  rows = TOP + [''.join(r) for r in [list(c) for c in COLLAR] + body + foot]
  rows = [''.join(r) if isinstance(r, list) else r for r in rows]
  return rows

def render(rows):
  im = Image.new('RGBA', (11, len(rows)))
  for y, r in enumerate(rows):
    for x, c in enumerate(r):
      if c != '.': im.putpixel((x, y), tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
  return im

if __name__ == '__main__':
  for v in 'ABC':
    rows = build(v)
    assert all(len(r) == 11 for r in rows), v
    render(rows).save('raw/props/lamp-%s.png' % v)
    print(v, len(rows)); print('\n'.join(rows))
