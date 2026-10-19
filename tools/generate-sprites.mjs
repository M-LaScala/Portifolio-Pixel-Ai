// Generates the placeholder pixel-art sprite sheets used by the canvas scene.
// Run with: npm run sprites
// Replace any PNG in public/assets/sprites with your own art (same grid layout, see README there).
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'sprites');
mkdirSync(OUT, { recursive: true });

/* ---------- PNG encoder ---------- */
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(w, h, rgba) {
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

/* ---------- drawing helpers ---------- */
function parse(color) {
  const hex = color.slice(1);
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

const hash = (x, y, s = 0) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

class Sheet {
  constructor(name, cols, rows, cw, ch) {
    Object.assign(this, { name, cols, rows, cw, ch, w: cols * cw, h: rows * ch });
    this.data = Buffer.alloc(this.w * this.h * 4);
  }

  cell(col, row) {
    const s = this;
    const ox = col * s.cw;
    const oy = row * s.ch;
    const api = {
      w: s.cw,
      h: s.ch,
      set(x, y, color, alpha = 1) {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= s.cw || y >= s.ch) return;
        const [r, g, b] = parse(color);
        const i = ((oy + y) * s.w + ox + x) * 4;
        s.data[i] = r;
        s.data[i + 1] = g;
        s.data[i + 2] = b;
        s.data[i + 3] = Math.round(255 * alpha);
      },
      rect(x, y, w, h, color, alpha = 1) {
        for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) api.set(x + xx, y + yy, color, alpha);
      },
      disc(cx, cy, r, color, alpha = 1) {
        for (let y = 0; y < s.ch; y++)
          for (let x = 0; x < s.cw; x++)
            if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) api.set(x, y, color, alpha);
      },
      line(x0, y0, x1, y1, color, alpha = 1) {
        x0 = Math.round(x0);
        y0 = Math.round(y0);
        x1 = Math.round(x1);
        y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0);
        const dy = -Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1;
        const sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        const points = [];
        for (;;) {
          api.set(x0, y0, color, alpha);
          points.push([x0, y0]);
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) {
            err += dy;
            x0 += sx;
          }
          if (e2 <= dx) {
            err += dx;
            y0 += sy;
          }
        }
        return points;
      },
      // Paints every pixel where inMask is true; colorAt receives whether it is on the silhouette edge.
      mask(inMask, colorAt) {
        for (let y = 0; y < s.ch; y++)
          for (let x = 0; x < s.cw; x++) {
            if (!inMask(x, y)) continue;
            const edge = !inMask(x - 1, y) || !inMask(x + 1, y) || !inMask(x, y - 1) || !inMask(x, y + 1);
            const color = colorAt(x, y, edge);
            if (color) api.set(x, y, color);
          }
      }
    };
    return api;
  }

  save() {
    writeFileSync(join(OUT, `${this.name}.png`), encodePng(this.w, this.h, this.data));
    console.log(`${this.name}.png  ${this.w}x${this.h}  (cell ${this.cw}x${this.ch}, ${this.cols}x${this.rows})`);
  }
}

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const circlesMask = (circles) => (x, y) => circles.some(([cx, cy, r]) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r);

/* ---------- sun: 4 frames, 32x32 ---------- */
{
  const sheet = new Sheet('sun', 4, 1, 32, 32);
  for (let f = 0; f < 4; f++) {
    const c = sheet.cell(f, 0);
    for (let k = 0; k < 8; k++) {
      const cardinal = k % 2 === 0;
      const len = cardinal === (f % 2 === 0) ? 4 : 2;
      const angle = (k * Math.PI) / 4;
      for (let d = 10; d <= 10 + len; d++) {
        c.rect(Math.round(16 + Math.cos(angle) * d - 1), Math.round(16 + Math.sin(angle) * d - 1), 2, 2, '#ffe27a');
      }
    }
    c.disc(16, 16, 8, '#f2a516');
    c.disc(16, 16, 7, '#ffd23f');
    c.disc(14, 14, 3.5, '#ffe97a');
    c.disc(13, 13, 1.5, '#fff7c2');
  }
  sheet.save();
}

/* ---------- moon: 2 frames, 32x32 ---------- */
{
  const sheet = new Sheet('moon', 2, 1, 32, 32);
  for (let f = 0; f < 2; f++) {
    const c = sheet.cell(f, 0);
    c.disc(16, 16, 10, '#aab2cf');
    c.disc(16, 16, 9, '#e6e9f5');
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++)
        if ((x + 0.5 - 16) ** 2 + (y + 0.5 - 16) ** 2 <= 81 && x + y > 38) c.set(x, y, '#c9cfe4');
    c.disc(12, 12, 2.2, '#c3c9e0');
    c.disc(20, 19, 2.8, '#c3c9e0');
    c.disc(14, 21, 1.6, '#c3c9e0');
    c.disc(21, 11, 1.6, '#c3c9e0');
    if (f === 1) {
      for (const [sx, sy] of [[5, 6], [27, 25]]) {
        c.set(sx, sy, '#ffffff');
        c.set(sx - 1, sy, '#ffffff', 0.6);
        c.set(sx + 1, sy, '#ffffff', 0.6);
        c.set(sx, sy - 1, '#ffffff', 0.6);
        c.set(sx, sy + 1, '#ffffff', 0.6);
      }
    }
  }
  sheet.save();
}

/* ---------- stars: 4 twinkle frames x 2 colours (rows), 8x8 ---------- */
{
  const sheet = new Sheet('stars', 4, 2, 8, 8);
  ['#ffffff', '#ffe9a8'].forEach((color, row) => {
    sheet.cell(0, row).set(3, 3, color, 0.45);
    sheet.cell(1, row).set(3, 3, color, 0.9);
    const f2 = sheet.cell(2, row);
    f2.set(3, 3, color);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) f2.set(3 + dx, 3 + dy, color, 0.8);
    sheet.cell(3, row).set(3, 3, color, 0.9);
  });
  sheet.save();
}

/* ---------- clouds: 3 shapes (cols) x day/night/rain (rows), 64x32 ---------- */
{
  const sheet = new Sheet('clouds', 3, 3, 64, 32);
  const shapes = [
    [[16, 19, 8], [28, 14, 11], [42, 18, 9], [53, 21, 6]],
    [[13, 20, 7], [25, 16, 9], [38, 12, 10], [51, 19, 8]],
    [[20, 19, 9], [34, 16, 10], [47, 20, 7]]
  ];
  const palettes = [
    { hi: '#ffffff', base: '#eef4fb', sh: '#c3d3e8' },
    { hi: '#6b7aa6', base: '#46557f', sh: '#323d62' },
    { hi: '#b4bec9', base: '#919eae', sh: '#6f7d90' }
  ];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++) {
      const c = sheet.cell(col, row);
      const base = circlesMask(shapes[col]);
      const inMask = (x, y) => y >= 0 && y <= 25 && base(x, y);
      const p = palettes[row];
      c.mask(inMask, (x, y) => {
        if (!inMask(x, y - 1)) return p.hi;
        if (!inMask(x, y + 2)) return p.sh;
        if (!inMask(x, y + 3) && (x + y) % 2 === 0) return p.sh;
        return p.base;
      });
    }
  sheet.save();
}

/* ---------- rain: drops (row 0, 3 lengths) + splash (row 1, 4 frames), 16x16 ---------- */
{
  const sheet = new Sheet('rain', 4, 2, 16, 16);
  [5, 7, 9].forEach((len, col) => {
    const c = sheet.cell(col, 0);
    for (let i = 0; i < len; i++) {
      c.set(8, 14 - i, i === 0 ? '#d9efff' : '#9fd0f0', i === 0 ? 1 : Math.max(0.25, 0.85 - i * 0.09));
    }
  });
  const splash = [
    [[7, 14], [8, 14]],
    [[5, 14], [10, 14], [7, 13], [8, 13]],
    [[4, 13], [11, 13], [6, 12], [9, 12]],
    [[3, 14], [12, 14], [5, 12], [10, 12]]
  ];
  splash.forEach((points, f) => {
    const c = sheet.cell(f, 1);
    for (const [x, y] of points) c.set(x, y, '#cfe8fa', f === 3 ? 0.4 : 0.85);
  });
  sheet.save();
}

/* ---------- snow: 4 flake variants, 8x8 ---------- */
{
  const sheet = new Sheet('snow', 4, 1, 8, 8);
  sheet.cell(0, 0).set(3, 3, '#ffffff');
  sheet.cell(1, 0).rect(3, 3, 2, 2, '#ffffff');
  const plus = sheet.cell(2, 0);
  for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) plus.set(3 + dx, 3 + dy, '#ffffff');
  const big = sheet.cell(3, 0);
  for (let i = -2; i <= 2; i++) {
    big.set(3 + i, 3, '#ffffff');
    big.set(3, 3 + i, '#ffffff');
  }
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) big.set(3 + dx, 3 + dy, '#dbeeff');
  sheet.save();
}

/* ---------- leaves: 4 spin frames (cols) x colours (rows: green, orange, red, yellow, petal), 8x8 ---------- */
{
  const sheet = new Sheet('leaves', 4, 5, 8, 8);
  const frames = [
    ['........', '..2111..', '.211111.', '.111111.', '.111112.', '..1112..', '...22...', '........'],
    ['........', '...21...', '..2111..', '..1111..', '..1111..', '..2111..', '...21...', '........'],
    ['........', '........', '...1....', '..121...', '...12...', '...2....', '........', '........'],
    ['........', '..1112..', '.111112.', '.111111.', '.211111.', '..2111..', '...22...', '........']
  ];
  const palettes = [
    ['#6bbf4a', '#3f8a35'],
    ['#e8892b', '#b5571a'],
    ['#c9402c', '#8a2a1e'],
    ['#e8c53a', '#b8921f'],
    ['#f7b8d1', '#d77fa3']
  ];
  palettes.forEach(([main, dark], row) =>
    frames.forEach((lines, col) => {
      const c = sheet.cell(col, row);
      lines.forEach((line, y) => {
        for (let x = 0; x < 8; x++) {
          if (line[x] === '1') c.set(x, y, main);
          else if (line[x] === '2') c.set(x, y, dark);
        }
      });
    })
  );
  sheet.save();
}

/* ---------- trees: oak (cols 0-1) + pine (cols 2-3), 2 sway frames each, rows = seasons, 48x64 ---------- */
{
  const sheet = new Sheet('trees', 4, 4, 48, 64);
  const trunk = { main: '#6b4a2b', dark: '#4a3322', light: '#8a6238' };
  const oakPalettes = {
    spring: { hi: '#8fdc78', mid: '#58b158', lo: '#3a8445', out: '#256036', fleck: '#f7b8d1' },
    summer: { hi: '#6fc055', mid: '#43963f', lo: '#2c7032', out: '#1b4d25' },
    autumn: { hi: '#f5b84a', mid: '#d9742c', lo: '#a8451f', out: '#6e2a14' }
  };
  const pine = { hi: '#4f9d62', mid: '#357a4b', lo: '#245a38', out: '#173c26' };
  const snow = '#ffffff';
  const snowShade = '#d3e3ee';

  const drawTrunk = (c, x0, width, top) => {
    c.rect(x0, top, width, 64 - top, trunk.main);
    c.rect(x0, top, 1, 64 - top, trunk.light);
    c.rect(x0 + width - 1, top, 1, 64 - top, trunk.dark);
    c.rect(x0 - 1, 61, 1, 3, trunk.dark);
    c.rect(x0 + width, 61, 1, 3, trunk.dark);
  };

  const band = (t, p, x, y, salt) => {
    const v = t + (hash(x, y, salt) - 0.5) * 0.14;
    return v < 0.3 ? p.hi : v < 0.65 ? p.mid : p.lo;
  };

  SEASONS.forEach((season, row) => {
    for (let f = 0; f < 2; f++) {
      // Oak
      const oak = sheet.cell(f, row);
      if (season === 'winter') {
        oak.rect(21, 28, 6, 36, trunk.main);
        oak.rect(21, 28, 1, 36, trunk.light);
        oak.rect(26, 28, 1, 36, trunk.dark);
        oak.rect(20, 61, 1, 3, trunk.dark);
        oak.rect(27, 61, 1, 3, trunk.dark);
        const branches = [
          [24, 36, 12, 24], [24, 32, 36, 20], [24, 28, 16, 14], [24, 26, 30, 10],
          [12, 24, 8, 18], [36, 20, 40, 14], [16, 14, 14, 8], [30, 10, 34, 6]
        ];
        for (const [x0, y0, x1, y1] of branches) {
          const sway = (y) => (y <= 24 ? f : 0);
          const points = oak.line(x0 + sway(y0), y0, x1 + sway(y1), y1, trunk.main);
          for (const [px, py] of points) {
            oak.set(px + 1, py, trunk.dark);
            if (hash(px, py, 5) > 0.45) oak.set(px, py - 1, snow);
          }
        }
      } else {
        drawTrunk(oak, 21, 6, 34);
        const sway = [0, 0, 0, 1, 1, 1].map((d) => d * f);
        const circles = [[24, 24, 12], [13, 31, 9], [35, 31, 9], [24, 13, 9], [17, 18, 8], [31, 18, 8]].map(
          ([cx, cy, r], i) => [cx + sway[i], cy, r]
        );
        const inMask = circlesMask(circles);
        const p = oakPalettes[season];
        oak.mask(inMask, (x, y, edge) => {
          if (edge) return p.out;
          const t = (y - 4) / 36 + ((x - 4) / 40) * 0.35 - 0.05;
          if (p.fleck && hash(x, y, 9) > 0.93) return p.fleck;
          return band(t, p, x, y, 3);
        });
      }

      // Pine
      const pn = sheet.cell(2 + f, row);
      drawTrunk(pn, 22, 4, 50);
      const tiers = [
        { apex: 4, h: 18, hw: 10, shift: f },
        { apex: 16, h: 20, hw: 14, shift: 0 },
        { apex: 30, h: 22, hw: 18, shift: 0 }
      ];
      for (let k = 2; k >= 0; k--) {
        const { apex, h, hw, shift } = tiers[k];
        const cx = 24 + shift;
        const halfAt = (y) => ((y - apex + 1) / h) * hw + 0.5;
        const inTier = (x, y) => y >= apex && y < apex + h && Math.abs(x + 0.5 - cx) <= halfAt(y);
        pn.mask(inTier, (x, y, edge) => {
          const rel = y - apex;
          const half = halfAt(y);
          if (season === 'winter') {
            const cap = rel < 3 + (k === 0 ? 2 : 0);
            const rim = rel < h * 0.65 && Math.abs(x + 0.5 - cx) >= half - 2.5;
            if (cap || rim) return x + 0.5 > cx ? snowShade : snow;
          }
          if (edge || y === apex + h - 1) return pine.out;
          const t = ((x + 0.5 - (cx - half)) / (2 * half)) * 0.9 + (rel / h) * 0.15;
          return band(t, pine, x, y, 7);
        });
      }
    }
  });
  sheet.save();
}

/* ---------- ground: grass top / dirt fill / decor (cols) x seasons (rows), 16x16 ---------- */
{
  const sheet = new Sheet('ground', 3, 4, 16, 16);
  const grass = {
    spring: { a: '#8fd85f', b: '#7ec850', c: '#64ab3f', d: '#4a8a2e' },
    summer: { a: '#d8e25a', b: '#c8d24a', c: '#a9b93a', d: '#8a9a2a' },
    autumn: { a: '#d08a44', b: '#b97b3a', c: '#9c6530', d: '#7a4a22' },
    winter: { a: '#ffffff', b: '#f0f6fa', c: '#cbd9e2', d: '#a9bccb' }
  };
  const dirt = {
    spring: { a: '#92683f', b: '#7a5636', c: '#5f4128' },
    summer: { a: '#92683f', b: '#7a5636', c: '#5f4128' },
    autumn: { a: '#8a6038', b: '#704c2c', c: '#563820' },
    winter: { a: '#7b6858', b: '#665445', c: '#4d4034' }
  };
  const dirtAt = (x, y, d, salt) => {
    const n = hash(x, y, salt);
    return n < 0.1 ? d.c : n > 0.93 ? d.a : d.b;
  };

  SEASONS.forEach((season, row) => {
    const g = grass[season];
    const d = dirt[season];

    const top = sheet.cell(0, row);
    for (let x = 0; x < 16; x++) {
      const y0 = hash(x, 0, row) < 0.5 ? 1 : 0;
      for (let y = y0; y < 16; y++) {
        let color;
        if (y <= y0 + 1) color = g.a;
        else if (y <= 4) color = g.b;
        else if (y === 5) color = g.c;
        else if (y <= 7) color = (x + y) % 2 === 0 ? g.d : d.b;
        else color = dirtAt(x, y, d, row + 11);
        top.set(x, y, color);
      }
    }

    const fill = sheet.cell(1, row);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        fill.set(x, y, hash(x, y, row + 21) > 0.965 ? '#a09080' : dirtAt(x, y, d, row + 21));
      }

    const decor = sheet.cell(2, row);
    if (season === 'spring') {
      decor.line(4, 15, 4, 9, '#3f8a35');
      decor.set(3, 12, '#3f8a35');
      decor.set(5, 11, '#3f8a35');
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) decor.set(4 + dx, 8 + dy, '#f7b8d1');
      decor.set(4, 8, '#ffe27a');
      decor.line(11, 15, 11, 10, '#3f8a35');
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) decor.set(11 + dx, 9 + dy, '#ffffff');
      decor.set(11, 9, '#ffe27a');
    } else if (season === 'summer') {
      for (const [x1, y1, color] of [[5, 8, '#8aa832'], [8, 6, '#a9c53a'], [11, 9, '#8aa832'], [2, 10, '#a9c53a'], [14, 10, '#8aa832']]) {
        decor.line(x1 < 8 ? 6 : x1 > 8 ? 10 : 8, 15, x1, y1, color);
      }
      decor.rect(7, 3, 3, 3, '#f5d03a');
      decor.set(8, 4, '#8a5a1a');
    } else if (season === 'autumn') {
      decor.rect(7, 11, 3, 5, '#f0e6d0');
      for (const [x0, x1, y] of [[6, 9, 7], [5, 10, 8], [4, 11, 9], [4, 11, 10], [5, 10, 11]]) {
        decor.rect(x0, y, x1 - x0 + 1, 1, '#c9402c');
      }
      for (const [x, y] of [[6, 9], [9, 8], [8, 10]]) decor.set(x, y, '#ffffff');
      for (const [x, y] of [[13, 14], [14, 14], [2, 15], [1, 15]]) decor.set(x, y, '#e8892b');
    } else {
      decor.disc(8, 13, 4.5, '#8d99a6');
      for (let y = 0; y <= 11; y++)
        for (let x = 0; x < 16; x++)
          if ((x + 0.5 - 8) ** 2 + (y + 0.5 - 13) ** 2 <= 20.25) decor.set(x, y, '#ffffff');
      decor.rect(2, 14, 3, 2, '#ffffff');
    }
  });
  sheet.save();
}

/* ---------- hills: far (col 0) / near (col 1) x seasons (rows), 128x48, tile horizontally ---------- */
{
  const sheet = new Sheet('hills', 2, 4, 128, 48);
  const palettes = {
    spring: [
      { hi: '#b5dcb0', mid: '#9ccaa0', lo: '#86b98f' },
      { hi: '#8ccf7a', mid: '#6fb36a', lo: '#559955' }
    ],
    summer: [
      { hi: '#c5dba0', mid: '#b0cb88', lo: '#9ab874' },
      { hi: '#b5cf6a', mid: '#9bb858', lo: '#819f45' }
    ],
    autumn: [
      { hi: '#dcb384', mid: '#c99a6a', lo: '#b4855a' },
      { hi: '#d39a50', mid: '#b87a3c', lo: '#9a6330' }
    ],
    winter: [
      { hi: '#eef5fa', mid: '#d9e6f0', lo: '#c5d6e4' },
      { hi: '#ffffff', mid: '#e3edf4', lo: '#cbdbe7' }
    ]
  };
  const profile = [
    (x) => 24 + 7 * Math.sin((2 * Math.PI * x) / 128 + 0.6) + 4 * Math.sin((6 * Math.PI * x) / 128 + 1.7),
    (x) => 20 + 8 * Math.sin((4 * Math.PI * x) / 128 + 2.1) + 4 * Math.sin((10 * Math.PI * x) / 128 + 0.3)
  ];
  SEASONS.forEach((season, row) => {
    for (let col = 0; col < 2; col++) {
      const c = sheet.cell(col, row);
      const p = palettes[season][col];
      for (let x = 0; x < 128; x++) {
        const surface = 48 - Math.round(profile[col](x));
        for (let y = surface; y < 48; y++) {
          const rel = y - surface;
          const color = rel < 1 ? p.hi : rel < 10 ? p.mid : rel < 12 ? ((x + y) % 2 === 0 ? p.lo : p.mid) : p.lo;
          c.set(x, y, color);
        }
      }
    }
  });
  sheet.save();
}

/* ---------- critters: birds (row 0, 4 flap frames) + fireflies (row 1, 4 glow frames), 16x16 ---------- */
{
  const sheet = new Sheet('critters', 4, 2, 16, 16);
  [3, 6, 11, 6].forEach((tip, f) => {
    const c = sheet.cell(f, 0);
    c.line(7, 8, 1, tip, '#2f2f45');
    c.line(8, 8, 14, tip, '#2f2f45');
    c.rect(7, 8, 2, 1, '#2f2f45');
    c.set(9, 8, '#f0a030');
  });
  [0.15, 0.35, 0.7, 0.35].forEach((a, f) => {
    const c = sheet.cell(f, 1);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.set(8 + dx, 8 + dy, '#f4ff7a', a);
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) c.set(8 + dx, 8 + dy, '#f4ff7a', a * 0.4);
    c.set(8, 8, '#f4ff7a', f === 0 ? 0.6 : 1);
  });
  sheet.save();
}
