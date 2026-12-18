"""The 16x16 chest icon is the PixelLab closed chest shrunk by dropping plank columns/rows
(never resampling), so the outline, gold bands and lock stay crisp. Writes icon('chest') in icons.sprites.ts."""
import re
from PIL import Image

SRC = 'sprites-src/pixellab/raw/props/chest24-closed.png'
TS = 'src/app/game/sprites/library/icons.sprites.ts'
DROP_COLS, DROP_ROWS = {5, 14, 7, 12}, {5, 8, 14, 16}   # plank pixels only
KEYS = 'abcdefghijklmnpqrstuvwxyzABCDEFGHIJKLMNPQRSTUVWXYZ0123456789'   # no 'o' (the helper's outline)

src = Image.open(SRC).convert('RGBA')
src = src.crop(src.getbbox())
kx = [x for x in range(src.width) if x not in DROP_COLS]
ky = [y for y in range(src.height) if y not in DROP_ROWS]
icon = Image.new('RGBA', (16, 16))
ox, oy = (16 - len(kx)) // 2, 16 - len(ky) - 1
for j, y in enumerate(ky):
  for i, x in enumerate(kx): icon.putpixel((ox + i, oy + j), src.getpixel((x, y)))

pal, rows = {}, []
for y in range(16):
  r = ''
  for x in range(16):
    p = icon.getpixel((x, y))
    if p[3] < 128: r += '.'; continue
    c = '#%02x%02x%02x' % p[:3]
    if c not in pal: pal[c] = KEYS[len(pal)]
    r += pal[c]
  rows.append(r)
palette = '{ ' + ', '.join("%s: '%s'" % (k, c) for c, k in pal.items()) + ' }'
new = "  icon('chest', " + palette + ", `\n" + '\n'.join('    ' + r for r in rows) + "\n  `),"
s = open(TS, encoding='utf8').read()
s, n = re.subn(r"  icon\('chest', \{[^}]*\}, `\n.*?\n  `\),", lambda m: new, s, flags=re.S)
assert n == 1
open(TS, 'w', encoding='utf8', newline='\n').write(s)
print(len(pal), 'colours')
