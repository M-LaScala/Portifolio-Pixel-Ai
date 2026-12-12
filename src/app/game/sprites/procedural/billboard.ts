import { PixelImage } from '../../engine/pixel-image';
import { hash2 } from '../../engine/random';
import type { SeasonTokens } from '../palettes';

/**
 * A tiny 5-px-tall pixel font (capitals, variable width) for text painted into the world.
 * Accented letters are drawn as their base letter plus a mark (á, ã, â, à, ç...).
 * Characters it does not know are left blank, so keep billboard copy to letters and spaces.
 */
const GLYPHS: Record<string, readonly string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##.', '#...', '#.##', '#..#', '.##.'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.##.', '#..#', '#..#', '#.#.', '.#.#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#..#', '#..#', '#..#', '#..#', '.##.'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  ' ': ['..', '..', '..', '..', '..']
};

/** Combining marks → pixels relative to the glyph's centre column (row -2 sits above the capital). */
const MARKS: Record<string, readonly (readonly [number, number])[]> = {
  '́': [[1, -2]], // acute
  '̀': [[-1, -2]], // grave
  '̂': [[-1, -2], [0, -3], [1, -2]], // circumflex
  '̃': [[-1, -2], [0, -2], [1, -3]], // tilde
  '̧': [[0, 5], [-1, 6]] // cedilla
};

const CAP = 5;
const SPACING = 1;

function parse(text: string): { glyph: readonly string[]; marks: string[] }[] {
  return [...text.toUpperCase()].map((ch) => {
    const [base, ...marks] = [...ch.normalize('NFD')];
    return { glyph: GLYPHS[base] ?? GLYPHS[' '], marks };
  });
}

function textWidth(text: string): number {
  const chars = parse(text);
  return chars.reduce((w, c) => w + c.glyph[0].length, 0) + SPACING * Math.max(0, chars.length - 1);
}

function drawText(img: PixelImage, text: string, x: number, y: number, color: string): void {
  for (const { glyph, marks } of parse(text)) {
    const w = glyph[0].length;
    for (let gy = 0; gy < CAP; gy++) {
      for (let gx = 0; gx < w; gx++) {
        if (glyph[gy][gx] !== '#') continue;
        img.set(x + gx, y + gy, color);
      }
    }
    const centre = x + Math.floor((w - 1) / 2) + (w % 2 === 0 ? 1 : 0);
    for (const mark of marks) for (const [dx, dy] of MARKS[mark] ?? []) img.set(centre + dx, y + dy, color);
    x += w + SPACING;
  }
}

export interface BillboardText {
  /** The headline, one entry per line. */
  lines: readonly string[];
  /** Small line above the name ("made by"). */
  credit: string;
  name: string;
}

const PAPER = '#f3e2bf';
const PAPER_SPECK = '#e8d2a6';
const PAPER_SHADE = '#e2c792';
const INK = '#2a1d1a';
const INK_SOFT = '#7f5838';
const INK_NAME = '#8f3a2a';
const INK_NAME_SHADOW = '#dcbc84';

/** A small wooden billboard on two posts with a paper poster, its copy written in the pixel font. */
export function billboard(text: BillboardText, tokens: SeasonTokens): PixelImage {
  const PAD_X = 5;
  const PAD_TOP = 4;
  const PAD_BOTTOM = 4;
  const PITCH = CAP + 3;
  const FRAME = 3;
  /** The ledge overhangs the board by LEDGE_X and is LEDGE_Y rows tall (its last row is the board's top edge). */
  const LEDGE_X = 2;
  const LEDGE_Y = 3;
  const POST = 12;

  const inner = Math.max(...text.lines.map((l) => textWidth(l)), textWidth(text.credit), textWidth(text.name) + 1);
  const titleBottom = PAD_TOP + (text.lines.length - 1) * PITCH + CAP;
  const dividerY = titleBottom + 2;
  const creditTop = dividerY + 4;
  const nameTop = creditTop + PITCH;
  const panelW = inner + PAD_X * 2;
  const panelH = nameTop + CAP + PAD_BOTTOM;
  const boardW = panelW + FRAME * 2;
  const boardH = panelH + FRAME * 2;
  const w = boardW + LEDGE_X * 2;
  const h = LEDGE_Y + boardH + POST;
  const img = new PixelImage(w, h);
  const bx = LEDGE_X;
  const by = LEDGE_Y;

  // Posts (drawn first: the board covers their tops)
  const inset = Math.round(boardW * 0.2);
  for (const px of [bx + inset - 2, bx + boardW - inset - 2]) {
    for (let y = by + boardH - 1; y < h; y++) {
      img.set(px, y, tokens.outline);
      img.set(px + 1, y, tokens.wood2);
      img.set(px + 2, y, tokens.wood1);
      img.set(px + 3, y, tokens.outline);
    }
  }

  // Wooden frame: lit from the top-left, with a little grain
  img.rect(bx, by, boardW, boardH, tokens.outline);
  img.rect(bx + 1, by + 1, boardW - 2, boardH - 2, tokens.wood2);
  for (let x = bx + 1; x < bx + boardW - 1; x++) {
    img.set(x, by + 1, tokens.wood3);
    img.set(x, by + boardH - 2, tokens.wood0);
    if (hash2(x, 3, 11) < 0.2) img.set(x, by + boardH - 3, tokens.wood1);
  }
  for (let y = by + 2; y < by + boardH - 2; y++) {
    img.set(bx + 1, y, tokens.wood3);
    img.set(bx + boardW - 2, y, tokens.wood1);
  }
  img.rect(bx + FRAME - 1, by + FRAME - 1, panelW + 2, panelH + 2, tokens.wood0);

  // Ledge on top (where the snow settles in winter)
  img.rect(0, 0, w, LEDGE_Y + 1, tokens.outline);
  img.rect(1, 1, w - 2, 1, tokens.wood3);
  img.rect(1, 2, w - 2, 1, tokens.wood1);

  // Paper poster
  const ox = bx + FRAME;
  const oy = by + FRAME;
  img.rect(ox, oy, panelW, panelH, PAPER);
  for (let y = 0; y < panelH; y++) {
    for (let x = 0; x < panelW; x++) {
      if (y >= panelH - 2) img.set(ox + x, oy + y, PAPER_SHADE);
      else if (hash2(x, y, 5) < 0.07) img.set(ox + x, oy + y, PAPER_SPECK);
    }
  }

  // Copy, each line centred
  const centred = (line: string) => ox + PAD_X + Math.floor((inner - textWidth(line)) / 2);
  text.lines.forEach((line, i) => drawText(img, line, centred(line), oy + PAD_TOP + i * PITCH, INK));
  const dividerW = Math.min(inner, 25);
  for (let x = 0; x < dividerW; x += 2) img.set(ox + PAD_X + Math.floor((inner - dividerW) / 2) + x, oy + dividerY, tokens.wood2);
  drawText(img, text.credit, centred(text.credit), oy + creditTop, INK_SOFT);
  drawText(img, text.name, centred(text.name) + 1, oy + nameTop + 1, INK_NAME_SHADOW);
  drawText(img, text.name, centred(text.name), oy + nameTop, INK_NAME);

  return img;
}
