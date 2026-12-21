"""Winter variants for the PixelLab sprites, painted by hand-written rules (no generation).

The engine's automatic snow (snow: true) only dusts the top pixel of each surface: on a roof seen
face-on that is a thin line on the ridge. This script writes a `seasonal.winter` block into a sprite
of a .ts library, in place of any it had, with the recipe of RECIPES[sprite id]:
 - roof: a blanket of snow over the red tiles inside `boxes` (minus `skip`, a brick chimney), down to
   a ragged edge a few rows above the eaves, so a strip of tiles still shows under it; icicles hang
   from the eaves here and there; `pile` rows more of snow sit on a roof seen edge-on (the chalet);
 - flowers: the window boxes inside `boxes` lose their flowers and leaves, and get a little snow;
 - caps: a thicker cap of snow on every top surface above row `above` (head, shoulders, pedestal);
 - ice: the blues turn to ice and only the listed `frames` stay (the fountain stops flowing).
Run it after the sprite's own converter, which writes the block without a winter variant:
  python -I sprites-src/pixellab/tools/winter_to_ts.py [sprite id ...]"""
import colorsys, re, sys

SNOW, SHADE, ICE = '*', '+', '~'       # palette keys of their own, outside the converters' KEYS
ICE_COLOR = '#cfe6f2'
# Frozen water, dark to light (keys outside the converters' KEYS too)
ICE_KEYS, ICE_TONES = 'o!#%', ['#7fa6c0', '#a9cadc', '#d4e8f2', '#f6fbff']
VILLAGE = 'src/app/game/sprites/library/village.sprites.ts'
LANDMARKS = 'src/app/game/sprites/library/landmarks.sprites.ts'

RECIPES = {
  'landmark.guild': {'ts': VILLAGE, 'roof': {'boxes': [(0, 0, 128, 48), (100, 48, 128, 84)], 'skip': [(84, 0, 102, 30)], 'keep': (2, 4)},
                     'flowers': {'boxes': [(15, 31, 32, 37), (23, 61, 39, 67), (60, 61, 75, 67), (17, 96, 33, 103), (67, 97, 83, 103)]}},
  'landmark.statue': {'ts': LANDMARKS, 'caps': {'above': 64}},
  'prop.fountain': {'ts': VILLAGE, 'ice': True, 'frames': [0]},
  'prop.tower': {'ts': VILLAGE, 'roof': {'boxes': [(0, 0, 46, 52)], 'skip': [], 'keep': (1, 3)}},
  'landmark.cabin': {'ts': LANDMARKS, 'roof': {'boxes': [(0, 0, 98, 60)], 'skip': [], 'keep': (0, 1), 'pile': 2},
                     'flowers': {'boxes': [(18, 74, 33, 80), (64, 74, 81, 80)]}},
}


def hsv(hexc):
  return colorsys.rgb_to_hsv(*(int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)))


def is_roof(hexc):
  h, s, v = hsv(hexc)
  return (h <= 0.062 or h >= 0.95) and s > 0.6 and v > 0.22


def is_dark_red(hexc):
  h, s, v = hsv(hexc)
  return (h <= 0.07 or h >= 0.95) and v < 0.3


def rnd(x, y, seed):
  """A stable pseudo-random number in [0, 1) for a pixel."""
  n = (x * 374761393 + y * 668265263 + seed * 2147483647) & 0xFFFFFFFF
  n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
  return ((n ^ (n >> 16)) & 0xFFFF) / 65536


def inside(x, y, boxes):
  return any(x0 <= x < x1 and y0 <= y < y1 for x0, y0, x1, y1 in boxes)


def roof(grid, pal, cfg):
  """Covers the tiles down to a ragged edge `keep` rows above each column's lowest tile."""
  H, W = len(grid), len(grid[0])
  lo, hi = cfg['keep']
  tile = lambda x, y: 0 <= x < W and 0 <= y < H and grid[y][x] in pal and is_roof(pal[grid[y][x]]) \
      and inside(x, y, cfg['boxes']) and not inside(x, y, cfg['skip'])
  eaves = []
  for x in range(W):
    ys = [y for y in range(H) if tile(x, y)]
    if not ys: continue
    top, bottom = ys[0], ys[-1]
    cut = bottom - (lo + int(rnd(x // 2, 0, 7) * (hi - lo + 1)))
    for y in range(top, cut + 1):
      ch = grid[y][x]
      if ch not in pal: continue
      if is_roof(pal[ch]):
        grid[y][x] = SHADE if y == cut or hsv(pal[ch])[2] < 0.42 and rnd(x, y, 3) < 0.5 else SNOW
      elif is_dark_red(pal[ch]) and tile(x, y + 1) and y > top:
        # The lines between the tile rows disappear under the blanket (the roof's outline stays).
        grid[y][x] = SHADE if rnd(x, y, 5) < 0.6 else SNOW
    eaves.append((x, bottom))
    # A thicker layer piles up on top of the roof's outline, outside the old silhouette.
    if cfg.get('pile'):
      y = next(y for y in range(H) if grid[y][x] in pal or grid[y][x] in (SNOW, SHADE))
      for k in range(1, cfg['pile'] + 1 - (rnd(x // 3, 1, 19) < 0.3)):
        if y - k < 0 or grid[y - k][x] in pal: break
        grid[y - k][x] = SNOW
  # Icicles under the eaves, one every few columns, 1-3 px long.
  for x, bottom in eaves:
    if rnd(x, bottom, 11) > 0.22: continue
    for k in range(1, 2 + int(rnd(x, bottom, 13) * 3)):
      y = bottom + k
      if y >= H or (grid[y][x] in pal and is_roof(pal[grid[y][x]])): break
      grid[y][x] = ICE


def flowers(grid, pal, cfg):
  """Window boxes in winter: the flowers and leaves are gone (what was behind them shows again) and
  a line of snow lies on the soil."""
  def bloom(ch):
    if ch not in pal: return False
    h, s, v = hsv(pal[ch])
    return s > 0.3 and (h <= 0.06 or h >= 0.7) and v > 0.3 or s > 0.5 and 0.2 <= h <= 0.42
  for x0, y0, x1, y1 in cfg['boxes']:
    for x in range(x0, x1):
      ys = [y for y in range(y0, y1) if bloom(grid[y][x])]
      if not ys: continue
      behind = next((grid[y][x] for y in range(ys[0] - 1, -1, -1) if not bloom(grid[y][x])), None)
      for y in ys:
        grid[y][x] = behind
      grid[ys[-1]][x] = SNOW if rnd(x, ys[-1], 17) < 0.8 else SHADE


def caps(grid, pal, cfg):
  """Snow on every top surface above row `above`: 1 px on slopes, 2 px on flat runs (head, shoulders,
  the scholar's arm, the pedestal's ledges)."""
  H, W = len(grid), len(grid[0])
  solid = lambda x, y: 0 <= x < W and 0 <= y < H and grid[y][x] != '.'
  tops = [(x, y) for x in range(W) for y in range(min(H, cfg['above'])) if solid(x, y) and not solid(x, y - 1)]
  for x, y in tops:
    flat = (solid(x - 1, y) and not solid(x - 1, y - 1)) or (solid(x + 1, y) and not solid(x + 1, y - 1))
    grid[y][x] = SNOW
    if flat and solid(x, y + 1) and rnd(x, y, 23) < 0.8:
      grid[y + 1][x] = SHADE


def ice(grid, pal):
  """Frozen water: every blue turns to an ice tone of about its lightness, and the jets stand still."""
  for row in grid:
    for x, ch in enumerate(row):
      if ch not in pal: continue
      h, s, v = hsv(pal[ch])
      if 0.45 < h < 0.62 and s > 0.25:
        row[x] = ICE_KEYS[min(3, int((v - 0.5) / 0.12))] if v >= 0.5 else ICE_KEYS[0]


def apply(sid):
  cfg = RECIPES[sid]
  ts = cfg['ts']
  s = open(ts, encoding='utf8').read()
  a = s.index("id: '%s'" % sid)
  b = s.index('\n};', a)
  blk = re.sub(r"\n  seasonal: \{ winter: \{.*?\n  \} \},", '', s[a:b], flags=re.S)
  pal = dict(re.findall(r"\n    (\S): (?:\{ color: )?'(#[0-9a-f]{6})'", blk))
  parts = blk.split('`')
  frames = []
  for n, i in enumerate(range(1, len(parts), 2)):
    if 'frames' in cfg and n not in cfg['frames']: continue
    grid = [list(r.strip()) for r in parts[i].strip().split('\n')]
    if cfg.get('ice'): ice(grid, pal)
    if 'caps' in cfg: caps(grid, pal, cfg['caps'])
    if 'flowers' in cfg: flowers(grid, pal, cfg['flowers'])
    if 'roof' in cfg: roof(grid, pal, cfg['roof'])
    frames.append([''.join(r) for r in grid])
  extra = ''.join(", '%s': '%s'" % kv for kv in zip(ICE_KEYS, ICE_TONES)) if cfg.get('ice') else ''
  winter = ("\n  seasonal: { winter: {\n    palette: { '%s': '@snow1', '%s': '@snow0', '%s': '%s'%s },\n    frames: [\n" % (SNOW, SHADE, ICE, ICE_COLOR, extra)
            + ',\n'.join("      `\n" + '\n'.join('        ' + r for r in f) + "\n      `" for f in frames)
            + "\n    ]\n  } },")
  i = blk.index('\n  frames: [')
  blk = blk[:i] + winter + blk[i:]
  s = s[:a] + blk + s[b:]
  open(ts, 'w', encoding='utf8', newline='\n').write(s)
  n = sum(r.count(SNOW) + r.count(SHADE) + r.count(ICE) for f in frames for r in f)
  print(sid, len(frames), 'frames', n, 'winter pixels')


if __name__ == '__main__':
  for sid in sys.argv[1:] or RECIPES:
    apply(sid)
