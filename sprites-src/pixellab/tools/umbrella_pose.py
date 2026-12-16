"""The hero's rain pose, hand-tuned from the PixelLab edit raw/acc/idle-umbrella.png: the canopy keeps
its size and shape but comes down SHIFT rows (with the dev's brown tip and light grey handle), over his head (it may cover the top of his face), and the
handle, 2 px wide, is thinned to 1 px (the face under it comes back from the plain idle frame).
Usage: python sprites-src/pixellab/tools/umbrella_pose.py [OUT.png] [SHIFT]"""
import os, sys
from PIL import Image
HERE = os.path.join(os.path.dirname(__file__), '..', 'raw', 'acc')
src = Image.open(os.path.join(HERE, 'idle-umbrella.png')).convert('RGBA')
plain = Image.open(os.path.join(HERE, 'idle-padded.png')).convert('RGBA')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'idle-umbrella-final.png')
CLEAR = (0, 0, 0, 0)
KEEP_ROWS = list(range(3, 13))          # the whole canopy, tip to scalloped hem
SHIFT = int(sys.argv[2]) if len(sys.argv) > 2 else 4
CANOPY_BOTTOM = 12 + SHIFT
HANDLE_X, THIN_X = 19, 18               # the handle keeps column 19; column 18 goes back to the face

# 1) The canopy, as PixelLab drew it
can = Image.new('RGBA', (src.width, len(KEEP_ROWS)), CLEAR)
for j, y in enumerate(KEEP_ROWS):
  for x in range(src.width): can.putpixel((x, j), src.getpixel((x, y)))

# 2) The body without the old canopy, the rib tips under it, or the second column of the handle
out = src.copy()
for y in range(0, 14):
  for x in range(out.width): out.putpixel((x, y), CLEAR)
for y in range(14, 20): out.putpixel((THIN_X, y), plain.getpixel((THIN_X, y)))
# the stretch of handle between the hair and the old canopy, now hidden by it, is gone with row 13;
# draw the handle from the new canopy down to the fist (it stays drawn over the head)
top = CANOPY_BOTTOM - len(KEEP_ROWS) + 1
out.alpha_composite(can, (0, top))
print('canopy rows', top, '..', CANOPY_BOTTOM)

# 3) The dev's look, which came out better: a brown tip and a light grey handle (the hero's were black)
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
TIP = {(18, 7): H('37190d'), (19, 7): H('6e4628')}
HANDLE = {16: H('353839'), 17: H('959695'), 18: H('959695'), 19: H('8e908f'), 20: H('8e908f'), 21: H('959695')}
def dev_look(im):
  for p, c in TIP.items(): im.putpixel(p, c)
  for y, c in HANDLE.items(): im.putpixel((HANDLE_X, y), c)
  return im

dev_look(out).save(OUT)
# The PixelLab walk was made from the pose before this fix: give its frames the same tip and handle
WALK = os.path.join(HERE, '..', 'rain')
for i in range(1, 9):
  dev_look(Image.open(os.path.join(WALK, f'walk-{i}.png')).convert('RGBA')).save(os.path.join(WALK, f'walk-{i}-final.png'))

# The tired dev holds the same umbrella: a PixelLab edit of his pose holding one (raw/npc/dev-umbrella.png,
# handle in column 18), whose own canopy (rows 0-13) is swapped for the hero's, put exactly where it sits
# on the hero (moved 1 px left to meet his handle).
dev = Image.open(os.path.join(HERE, '..', 'npc', 'dev-umbrella.png')).convert('RGBA')
for y in range(0, 14):
  for x in range(dev.width): dev.putpixel((x, y), CLEAR)
hero_canopy = src.crop((0, 3, src.width, 13))
shifted = Image.new('RGBA', dev.size, CLEAR)
shifted.paste(hero_canopy, (-1, top))
dev.alpha_composite(shifted)
dev.save(os.path.join(HERE, '..', 'npc', 'dev-umbrella-final.png'))
