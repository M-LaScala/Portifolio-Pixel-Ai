import type { PixelSpriteDef } from '../sprite.model';

/** Living things and small props. Small enough to edit comfortably by hand. */

/** Frames: 0 tail down · 1 tail flick · 2 blink. The engine picks frames, so fps is 0. */
export const CAT: PixelSpriteDef = {
  id: 'critter.cat',
  group: 'critter',
  fps: 0,
  palette: {
    o: '#2a1d1a',
    c: '#e08a3a',
    C: '#f4b46a',
    d: '#b8662a',
    w: '#fff3e0',
    e: '#2a1d1a',
    g: '#7ac24a',
    n: '#f08ac0',
    p: '#f08ac0'
  },
  frames: [
    `
      ..........o..o...
      .........ocooco..
      .........occcpo..
      ........ocCddco..
      .....oooocCCego..
      .o..occcccccccno.
      oCooCdCdccwcwwo..
      ocoCCdCdCwwwoo...
      ococdCdCcwwwo....
      ococccccccwco....
      .occcccccccco....
      ..oooccccwcwo....
      .....ooooooo.....
      .................
    `,
    `
      ..........o..o...
      .........ocooco..
      .........occcpo..
      ........ocCddco..
      ..o..oooocCCego..
      .oCoocccccccccno.
      ocooCdCdccwcwwo..
      ocoCCdCdCwwwoo...
      ococdCdCcwwwo....
      .occccccccwco....
      ..occccccccco....
      ...ooccccwcwo....
      .....ooooooo.....
      .................
    `,
    `
      ..........o..o...
      .........ocooco..
      .........occcpo..
      ........ocCddco..
      .....oooocCCddo..
      .o..occcccccccno.
      oCooCdCdccwcwwo..
      ocoCCdCdCwwwoo...
      ococdCdCcwwwo....
      ococccccccwco....
      .occcccccccco....
      ..oooccccwcwo....
      .....ooooooo.....
      .................
    `
  ]
};

/** Ground sparrow. Frames: 0 standing · 1 hop. In flight the engine draws a tiny flapping silhouette. */
export const SPARROW: PixelSpriteDef = {
  id: 'critter.sparrow',
  group: 'critter',
  fps: 0,
  palette: { o: '#2a1d1a', b: '#8a5a36', B: '#e8d2b0', W: '#5a3a24', e: '#1d1626', y: '#e0a62a', l: '#5a3a24' },
  frames: [
    `
      ....ooo..
      ...obbbey
      .oobbbbo.
      oWWWBBBo.
      .oooBBo..
      ....l.l..
    `,
    `
      ....ooo..
      ...obbbey
      .oobbbbo.
      oWWWBBBo.
      .oooBBo..
      .....ll..
    `
  ]
};

/** Carrier pigeon. Frames: 0 perched · 1 wings up · 2 wings down. */
export const PIGEON: PixelSpriteDef = {
  id: 'critter.pigeon',
  group: 'critter',
  fps: 0,
  palette: { o: '#2a1d1a', g: '#a4a4ba', G: '#6a6a84', N: '#4a8a7a', e: '#1d1626', y: '#e0a62a', l: '#c4605a' },
  frames: [
    `
      .......ooo.
      ......ogeoy
      ......oNNo.
      .oooooggggo
      oGGGgggggo.
      .oGGGgggo..
      ..ooooooo..
      ....l.l....
    `,
    `
      ...oo......
      ..oGGo.ooo.
      ...oGGogeoy
      ....oGoNNo.
      .ooooggggo.
      oGGggggggo.
      .ooooooooo.
      ...........
    `,
    `
      ...........
      .......ooo.
      ......ogeoy
      .oooo.oNNo.
      oGGggggggo.
      .oGGGoooo..
      ..oGGo.....
      ...oo......
    `
  ]
};

export const BUTTERFLY: PixelSpriteDef = {
  id: 'critter.butterfly',
  group: 'critter',
  fps: 8,
  palette: { a: '#f6a23a', A: '#ffd36b', o: '#2a1d1a' },
  frames: [
    `
      aa.aa
      aAoAa
      .aoa.
      ..o..
    `,
    `
      .a.a.
      .AoA.
      ..o..
      ..o..
    `
  ]
};

export const BUTTERFLY_BLUE: PixelSpriteDef = {
  ...BUTTERFLY,
  id: 'critter.butterfly-blue',
  palette: { a: '#4f7fe0', A: '#9ac0ff', o: '#2a1d1a' }
};

export const FISH: PixelSpriteDef = {
  id: 'critter.fish',
  group: 'critter',
  palette: { o: '#2a1d1a', f: '#e8762a', F: '#ffa64a', w: '#fff3e0', e: '#1d1626' },
  frames: [
    `
      ..oooo...
      oofFFffo.
      ofFFFfeFo
      oofwwwfo.
      ..oooo...
    `
  ]
};

/** Floating quest marker shown above places you have not visited yet. */
export const MARKER: PixelSpriteDef = {
  id: 'prop.marker',
  group: 'prop',
  palette: { o: '#2a1d1a', y: { color: '#ffd36b', glow: true }, Y: { color: '#fff6c8', glow: true } },
  frames: [
    `
      .ooo.
      oYyyo
      oYyyo
      oyyyo
      .oyo.
      .oyo.
      ..o..
      .ooo.
      oyyyo
      .ooo.
    `
  ]
};

/** The hidden crystal in the dirt wall (the 'Miner' achievement). */
export const GEM: PixelSpriteDef = {
  id: 'prop.gem',
  group: 'prop',
  fps: 3,
  palette: {
    o: '#1d1626',
    a: { color: '#5ad6e8', glow: true },
    b: { color: '#b8f4ff', glow: true },
    c: { color: '#2a8aa8', glow: true },
    w: { color: '#ffffff', glow: true }
  },
  frames: [
    `
      ..ooo..
      .obbao.
      obwbaco
      oabaaco
      .oacco.
      ..oco..
      ...o...
    `,
    `
      ..ooo..
      .obbao.
      obbbaco
      oabwaco
      .oacco.
      ..oco..
      ...o...
    `
  ]
};

export const FLOWERS: PixelSpriteDef = {
  id: 'prop.flowers',
  group: 'prop',
  palette: { a: '@flowerA', b: '@flowerB', c: '@flowerC', g: '@grass1', G: '@grass2', y: '#ffd36b' },
  frames: [
    `
      .a.....b..
      aya...byb.
      .a..c..b..
      .g.cyc.g..
      .G..c..G.g
      GgG.g.GgGG
    `
  ],
  seasonal: {
    autumn: { palette: { a: '#c86a3a', b: '#9a4a3a', c: '#d8a04a' } }
  }
};

export const MUSHROOMS: PixelSpriteDef = {
  id: 'prop.mushrooms',
  group: 'prop',
  palette: { o: '#2a1d1a', r: '#c43a3a', R: '#e0574a', w: '#fff3e0', s: '#e8d8c0' },
  frames: [
    `
      .ooo......
      oRwRo.ooo.
      orrrooRwRo
      .oso.orrro
      .oso..oso.
    `
  ]
};

export const LEAF_PILE: PixelSpriteDef = {
  id: 'prop.leafpile',
  group: 'prop',
  palette: { a: '@leaf1', b: '@leaf2', c: '@leafB2', d: '@leafC2', e: '@leaf0' },
  frames: [
    `
      ....bc.d.....
      ..dabbcadb...
      .bcadbbacdba.
      eaabdcabadcbe
    `
  ]
};

export const ROCK_SMALL: PixelSpriteDef = {
  id: 'prop.pebbles',
  group: 'prop',
  snow: true,
  palette: { o: '@outline', a: '@stone1', b: '@stone2', c: '@stone3', k: '@stone0' },
  frames: [
    `
      ..ooo.......
      .obcao.ooo..
      oabbaaobcao.
      okaaakoakko.
    `
  ]
};

export const CRITTER_SPRITES = [CAT, SPARROW, PIGEON, BUTTERFLY, BUTTERFLY_BLUE, FISH, MARKER, GEM, FLOWERS, MUSHROOMS, LEAF_PILE, ROCK_SMALL];
