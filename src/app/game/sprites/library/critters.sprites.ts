import type { PixelSpriteDef } from '../sprite.model';

/** Living things and small props. Small enough to edit comfortably by hand. */

/** Frames: 0 tail down · 1 tail flick · 2 blink. The engine picks frames, so fps is 0. */
export const CAT: PixelSpriteDef = {
  id: 'critter.cat',
  group: 'critter',
  fps: 0,
  palette: {
    C: '#f4b46a',
    c: '#e08a3a',
    d: '#b8662a',
    e: '#2a1d1a',
    g: '#7ac24a',
    n: '#f08ac0',
    o: '#2a1d1a',
    p: '#f08ac0',
    w: '#fff3e0'
  },
  frames: [
    `
      ................o...o....
      ...............opo.opo...
      ..............ocpcccpcco.
      .............oCCcdcdcccco
      .......oooooooCcgeccgecco
      ......oCCCCCCoCccwnnwccdo
      .....oCCdCCdCocccwwwwcddo
      ....oCdCCdCcccoowwwwwdo..
      ....ocdccdcccccccwwwwdo..
      ....ocdccdcccccccwwwwdo..
      .oo.occdccdcccccccwwwdo..
      oCCCcdccccccccccccwwwwo..
      oddd.oddddddddddddooooo..
      .ooo..ooooooooooooo......
    `,
    `
      ................o...o....
      ...............opo.opo...
      .oo...........ocpcccpcco.
      oCo..........oCCcdcdcccco
      oco....oooooooCcgeccgecco
      oco...oCCCCCCoCccwnnwccdo
      oco..oCCdCCdCocccwwwwcddo
      .ocooCdCCdCcccoowwwwwdo..
      .oc.ocdccdcccccccwwwwdo..
      ..ococdccdcccccccwwwwdo..
      ....occdccdcccccccwwwdo..
      ....odccccccccccccwwwwo..
      .....oddddddddddddooooo..
      ......ooooooooooooo......
    `,
    `
      ................o...o....
      ...............opo.opo...
      ..............ocpcccpcco.
      .............oCCcdcdcccco
      .......oooooooCcooccoocco
      ......oCCCCCCoCccwnnwccdo
      .....oCCdCCdCocccwwwwcddo
      ....oCdCCdCcccoowwwwwdo..
      ....ocdccdcccccccwwwwdo..
      ....ocdccdcccccccwwwwdo..
      .oo.occdccdcccccccwwwdo..
      oCCCcdccccccccccccwwwwo..
      oddd.oddddddddddddooooo..
      .ooo..ooooooooooooo......
    `
  ]
};

/** Ground sparrow. Frames: 0 standing · 1 hop. In flight the engine draws a tiny flapping silhouette. */
export const SPARROW: PixelSpriteDef = {
  id: 'critter.sparrow',
  group: 'critter',
  fps: 0,
  palette: {
    B: '#e8d2b0',
    b: '#8a5a36',
    c: '#6e4426',
    e: '#1d1626',
    l: '#6e4426',
    o: '#2a1d1a',
    S: '#c4904e',
    W: '#4a2e1c',
    y: '#e0a62a'
  },
  frames: [
    `
      .....ooo..
      ....occco.
      ....oBeByy
      .ooobbBBo.
      oWSWbBBBo.
      .oWSWBBBo.
      ..oooooo..
      ....l.l...
    `,
    `
      ..........
      oo........
      oWoooooo..
      .oWSbbbcco
      ..oWSBBBeo
      ...oBBBBoy
      ....ooooo.
      ....l.l...
    `
  ]
};

/** Carrier pigeon. Frames: 0 perched · 1 wings up · 2 wings down. */
export const PIGEON: PixelSpriteDef = {
  id: 'critter.pigeon',
  group: 'critter',
  fps: 0,
  palette: {
    e: '#1d1626',
    G: '#6a6a84',
    g: '#a4a4ba',
    l: '#c4605a',
    N: '#4a8a7a',
    o: '#2a1d1a',
    P: '#7a5a9a',
    w: '#d4d4e4',
    y: '#e0a62a'
  },
  frames: [
    `
      .............
      .........ooo.
      ........ogeoy
      ........oNNo.
      .oooooooNNPo.
      oGGGwwwwgggo.
      .oGGGgGgggggo
      ..oGGGGggggGo
      ...ooooooooo.
      .......l.l...
    `,
    `
      ..oooo.......
      .owwwGo......
      ..owgGGo.ooo.
      ...ogGGoogeoy
      .oooooGGoNNo.
      oGGggggggPPo.
      .oooGgggggGo.
      ....ooooooo..
      .............
      .............
    `,
    `
      .............
      .............
      .........ooo.
      ........ogeoy
      .ooooooooNNo.
      oGGggggggPPo.
      .oooGggGgggo.
      ...oGgGGoooo.
      ....oGGo.....
      .....oo......
    `
  ]
};

export const BUTTERFLY: PixelSpriteDef = {
  id: 'critter.butterfly',
  group: 'critter',
  fps: 8,
  palette: { A: '#ffe08a', a: '#f6a23a', d: '#c8661e', o: '#2a1d1a' },
  frames: [
    `
      ..o.o..
      aAAoAAa
      daAoAad
      .ddodd.
      ...o...
    `,
    `
      ..o.o..
      .AAoAA.
      .aAoAa.
      ..dod..
      ...o...
    `
  ]
};

export const BUTTERFLY_BLUE: PixelSpriteDef = {
  ...BUTTERFLY,
  id: 'critter.butterfly-blue',
  palette: { ...BUTTERFLY.palette, A: '#b8d4ff', a: '#4f7fe0', d: '#2f55b0' }
};

export const FISH: PixelSpriteDef = {
  id: 'critter.fish',
  group: 'critter',
  palette: {
    d: '#b4501c',
    e: '#1d1626',
    F: '#ffa64a',
    f: '#e8762a',
    H: '#ffd08a',
    o: '#2a1d1a',
    w: '#fff3e0'
  },
  frames: [
    `
      .....oooo...
      oo..oHHFFoo.
      ofooHFFFFFeo
      .offFFFFFFFo
      odooffffffwo
      oo..owwwwoo.
      .....oooo...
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
    a: { color: '#5ad6e8', glow: true },
    b: { color: '#b8f4ff', glow: true },
    c: { color: '#2a8aa8', glow: true },
    d: { color: '#1a5a78', glow: true },
    o: '#1d1626',
    w: { color: '#ffffff', glow: true }
  },
  frames: [
    `
      ................
      ....ooooooo.....
      ...obwbbbaao....
      ..obbbbbaaaco...
      .occcccccddddo..
      ..obaaacccddo...
      ...obaaccddo....
      ....obacddo.....
      .....obcdo......
      ......odo.......
      .......o........
    `,
    `
      ..............w.
      ....ooooooo..www
      ...obbbbbaao..w.
      ..obwbbbaaaco...
      .occcccccddddo..
      ..obaaacccddo...
      ...obaaccddo....
      ....obacddo.....
      .....obcdo......
      ......odo.......
      .......o........
    `
  ]
};

export const FLOWERS: PixelSpriteDef = {
  id: 'prop.flowers',
  group: 'prop',
  palette: {
    A: '@flowerA2',
    a: '@flowerA',
    B: '@flowerB2',
    b: '@flowerB',
    C: '@flowerC2',
    c: '@flowerC',
    G: '@grass2',
    g: '@grass1',
    k: '@grass0',
    y: '#ffe27a'
  },
  frames: [
    `
      .a.a..........
      aaaaA.....b.B.
      .ayA......bbBB
      aAAAA.....bbBB
      .A.A..c....bB.
      ..g..cyC...g..
      ..gG..C...Gg..
      .Gg...g..Gg...
      Gkg..Gg..gk.G.
      .kgG.gkG.gkGg.
      GkgkGgkgGkgkgG
    `
  ],
  seasonal: {
    autumn: { palette: { a: '#c86a3a', A: '#94462a', b: '#9a4a3a', B: '#6e3028', c: '#d8a04a', C: '#a46e2e' } }
  }
};

export const MUSHROOMS: PixelSpriteDef = {
  id: 'prop.mushrooms',
  group: 'prop',
  palette: {
    d: '#8a2430',
    G: '#5a9e36',
    g: '#3a7a30',
    k: '#7a4a3a',
    o: '#2a1d1a',
    R: '#e0574a',
    r: '#c43a3a',
    S: '#c4ae8c',
    s: '#e2cca8',
    w: '#fff3e0'
  },
  frames: [
    `
      ...oooo.........
      .ooRwRRoo.......
      oRRRRRwrro......
      oRwRRRRrdo......
      orrrrrrddo..oooo
      .ookkkkoo..oRwRo
      ...osSo...oRRrdo
      ...osSoooo.ookko
      ...osSoRwo.osSo.
      ...osSooso.osSo.
      .gGooooooogooooG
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
