"""The hero's rain pose, hand-tuned from the PixelLab edit raw/acc/idle-umbrella.png: the canopy keeps
its size and shape but comes down SHIFT rows, over his head (it may cover the top of his face), and the
handle, 2 px wide, is thinned to 1 px (the face under it comes back from the plain idle frame).
Usage: python sprites-src/pixellab/tools/umbrella_pose.py [OUT.png] [SHIFT]"""
import os, sys
from PIL import Image
HERE = os.path.join(os.path.dirname(__file__), '..', 'raw', 'acc')
src = Image.open(os.path.join(HERE, 'idle-umbrella.png')).convert('RGBA')
plain = Image.open(os.path.join(HERE, 'idle-padded.png')).convert('RGBA')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'idle-umbrella-final.png')
CLEAR = (0, 0, 0, 0)
OUTLINE = (0, 0, 0, 255)
KEEP_ROWS = list(range(3, 13))          # the whole canopy, tip to scalloped hem
SHIFT = int(sys.argv[2]) if len(sys.argv) > 2 else 4
CANOPY_BOTTOM = 12 + SHIFT
HANDLE_X, THIN_X = 19, 18               # the handle keeps column 19; column 18 goes back to the face

# 1) The squashed canopy, re-outlined where the skipped rows left its edge open
can = Image.new('RGBA', (src.width, len(KEEP_ROWS)), CLEAR)
for j, y in enumerate(KEEP_ROWS):
  for x in range(src.width): can.putpixel((x, j), src.getpixel((x, y)))
solid = lambda im, x, y: 0 <= x < im.width and 0 <= y < im.height and im.getpixel((x, y))[3] >= 128
edge = [(x, y) for y in range(can.height - 1) for x in range(can.width)
        if solid(can, x, y) and can.getpixel((x, y))[:3] != (0, 0, 0)
        and any(not solid(can, x + dx, y + dy) for dx, dy in ((-1, 0), (1, 0), (0, -1)))]
for p in edge: can.putpixel(p, OUTLINE)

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
out.save(OUT)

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
