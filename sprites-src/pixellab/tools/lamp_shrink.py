"""Shrinks the PixelLab lamp post to the village's scale without resampling: plain rows of the
shaft (under the lantern) and the patch of soil under the stones are taken out, so the lantern,
the arm and the mossy stones stay pixel-exact."""
from PIL import Image

SRC, OUT = 'raw/props/lamp-wood.png', 'raw/props/lamp-wood-small.png'
DROP_ROWS = set(range(31, 41)) | {53, 54, 55}      # 10 rows of bare shaft + the soil patch
im = Image.open(SRC).convert('RGBA')
keep = [y for y in range(im.height) if y not in DROP_ROWS]
out = Image.new('RGBA', (im.width, len(keep)))
for j, y in enumerate(keep):
  for x in range(im.width):
    p = im.getpixel((x, y))
    if y == 52 and p[:3] in {(0x5b, 0x8a, 0x2c)}: p = (0, 0, 0, 0)
    out.putpixel((x, j), p)
out = out.crop(out.getbbox())
out.save(OUT)
print(out.size)
