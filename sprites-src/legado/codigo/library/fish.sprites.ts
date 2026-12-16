import type { PixelSpriteDef } from '../sprite.model';

/**
 * The catches of the fishing mini game (2026-12): twelve fish, three dev finds and the River King.
 * Generated from the approved specs in sprites-src/approved by sprites-src/tools/port.py (drawn by
 * sprites-src/tools/build_lote12.py): edit the spec and re-run the tools, or edit the pixels here.
 */

export const FISH_BAGRE: PixelSpriteDef = {
  id: 'fish.bagre',
  group: 'fish',
  palette: {
    B: '#d4d8dc',
    d: '#3a4048',
    e: '#1d1626',
    F: '#5a616c',
    M: '#828b96',
    o: '#2a1d1a',
    T: '#4e5560',
    x: '#3a2a22'
  },
  frames: [
    `
      .........o...........
      ........oFo..........
      .o......oFo..........
      oFo.....oFFoooo......
      oFFo..ooTTTTTTToo....
      oFFFooTTTTTTTTTTTo...
      .oFFFTTTMMMMdMeTTo...
      ..ooFMMMMMMMdMMMMox..
      .oFFFBBBMMMMdMMBBx.xx
      oFFFooBBBBBBBBBBBox..
      oFFo..ooBBBBBBBoo..x.
      oFo.....ooFFooo......
      .o........oo.........
    `
  ]
};

export const FISH_BOOT: PixelSpriteDef = {
  id: 'fish.boot',
  group: 'fish',
  palette: {
    L: '#8a5a34',
    o: '#2a1d1a',
    v: '#3e2616',
    W: '#d8b47a'
  },
  frames: [
    `
      .oooooo.......
      .oLLLLo.......
      .oLWWLo.......
      .oLLLLo.......
      .oLWWLo.......
      .oLLLLoooo....
      .oLLLLLLLLoo..
      .oLLLLLLLLLLo.
      .oLLLLLLLLLLo.
      .ovvvvvvvvvvo.
      ..oooooooooo..
    `
  ]
};

export const FISH_CARPA: PixelSpriteDef = {
  id: 'fish.carpa',
  group: 'fish',
  palette: {
    B: '#f0d090',
    d: '#6e4420',
    e: '#1d1626',
    F: '#a8683a',
    h: '#e0aa5a',
    M: '#c98a3a',
    o: '#2a1d1a',
    T: '#8a5a2a',
    w: '#fff6e0',
    x: '#3a2a22'
  },
  frames: [
    `
      ........oo...........
      .o.....oFFoooo.......
      oFo....oFFFFFFo......
      oFFo...oTTTTTTToo....
      oFFFoooTTTTTTTTTTo...
      oFFFFTTTTTTTdweTTo...
      oFFFFMMMMhMMdMMMMo...
      oFFFFMMMhMMhdMMMMox..
      oFFFFBBBBBBBdBBBBx.xx
      oFFFoooBBBBBBBBBBox..
      oFFo...oBBBBBBBoo..x.
      oFo.....ooFFooo......
      .o........oo.........
    `
  ]
};

export const FISH_DOURADO: PixelSpriteDef = {
  id: 'fish.dourado',
  group: 'fish',
  palette: {
    B: '#fff0b0',
    d: '#a05a14',
    e: '#1d1626',
    F: '#ff8a3a',
    h: '#ffe08a',
    M: '#ffb83a',
    o: '#2a1d1a',
    T: '#c9781a',
    w: '#fff6e0'
  },
  frames: [
    `
      ..........o.........
      .o......ooFoooooo...
      oFo....oFFFFFFFFFo..
      oFFoo..oFFTTTTTTToo.
      oFFFFoooTTTTTTTTTTTo
      .oFFFFTTTTTTTTdweTTo
      ..ooFFMMMhMMhMdMMMMo
      ..ooFFMMhMMhMMdMMMMo
      .oFFFFBBBBBBBBdBBBBo
      oFFFFoooBBBBBBBBBBBo
      oFFoo...ooBBBBBBBoo.
      oFo.......ooFFooo...
      .o..........oo......
    `
  ]
};

export const FISH_DUCK: PixelSpriteDef = {
  id: 'fish.duck',
  group: 'fish',
  palette: {
    e: '#1d1626',
    O: '#ff8a2a',
    o: '#2a1d1a',
    W: '#fff3b0',
    Y: '#ffd84a',
    y: '#e8a92a'
  },
  frames: [
    `
      .....oooo...
      ....oYYYYo..
      ....oYYeYooo
      ....oYYYYOOo
      .....oYYYoo.
      oo..oYYYYYo.
      oYooYYYYYYYo
      oYYYYYWWYYYo
      .oyyyyyyyyo.
      ..oooooooo..
    `
  ]
};

export const FISH_JUNDIA: PixelSpriteDef = {
  id: 'fish.jundia',
  group: 'fish',
  palette: {
    B: '#d8c0a0',
    d: '#4e3626',
    e: '#1d1626',
    F: '#7a5a40',
    k: '#4a3424',
    M: '#9a7656',
    o: '#2a1d1a',
    T: '#6a4a34',
    x: '#3a2a22'
  },
  frames: [
    `
      ........oo..........
      .o.....oFFoo........
      oFo....oFFFFoo......
      oFFoooooTTTTTToo....
      oFFFFTTTTTTTdTTTo...
      oFFFFMMMMkMMdeMMo...
      oFFFFMMMMMMMdMMMox..
      oFFFFBBBBBBBBBBBx.xx
      oFFoooooBBBBBBoo.x..
      oFo.....ooFFoo....x.
      .o........oo........
    `
  ]
};

export const FISH_KEYBOARD: PixelSpriteDef = {
  id: 'fish.keyboard',
  group: 'fish',
  palette: {
    G: '#8e8a9c',
    g: '#5e5a6c',
    K: '#e8e6f0',
    o: '#2a1d1a',
    v: '#1d1626'
  },
  frames: [
    `
      oooooooooooooooo
      ovgKgKgKgKgKgKGo
      oGKgKgKgKgKgKgGo
      oGgKgKgKgKgKgKGo
      oGgKKKKKKKKKgGGo
      oGGGGGGGGGGGGGGo
      oooooooooooooooo
    `
  ]
};

export const FISH_LAMBARI: PixelSpriteDef = {
  id: 'fish.lambari',
  group: 'fish',
  palette: {
    B: '#eef3f6',
    d: '#5d6c7c',
    e: '#1d1626',
    F: '#f0b33a',
    k: '#2a2a34',
    M: '#c3ced8',
    o: '#2a1d1a',
    T: '#7d8ea0'
  },
  frames: [
    `
      .o.....ooo....
      oFo...oFFFoo..
      oFFoooTTTTTTo.
      oFFFTTTTTdTeTo
      .ooFMMMMMdkMMo
      oFFFBBBBBdBBBo
      oFFoooBBBBBBo.
      oFo...ooFFoo..
      .o......oo....
    `
  ]
};

export const FISH_PACU: PixelSpriteDef = {
  id: 'fish.pacu',
  group: 'fish',
  palette: {
    B: '#ec8a3a',
    d: '#2e3238',
    e: '#1d1626',
    F: '#3a4048',
    M: '#6c747e',
    o: '#2a1d1a',
    T: '#40464e',
    w: '#fff6e0'
  },
  frames: [
    `
      ........oo......
      .o.....oFFoo....
      oFo....oFFFFo...
      oFFo...oTTTTTo..
      oFFo..oTTTTTTTo.
      oFFFooTTTTTTTTTo
      oFFFFTTTMMMdweTo
      .ooFFMMMMMMdMMMo
      .ooFFMMMMMMdMMMo
      oFFFFBBBMMMdMBBo
      oFFFooBBBBBBBBBo
      oFFo..oBBBBBBBo.
      oFFo...oBBBBBo..
      oFo.....oFFoo...
      .o.......oo.....
    `
  ]
};

export const FISH_PIAU: PixelSpriteDef = {
  id: 'fish.piau',
  group: 'fish',
  palette: {
    B: '#f4ecc0',
    d: '#6e602a',
    e: '#1d1626',
    F: '#c98a2e',
    k: '#2a2620',
    M: '#d8c46a',
    o: '#2a1d1a',
    T: '#8a7a3a'
  },
  frames: [
    `
      .........oo.....
      .o......oFFoo...
      oFo.....oFFFFo..
      oFFoooooTTTTTTo.
      oFFFFTTTTTTdTTTo
      .ooFFMMMkMkdkeMo
      .ooFFMMMMMMdMMMo
      oFFFFBBBBBBBBBBo
      oFFoooooBBBBBBo.
      oFo.....oFFooo..
      .o.......oo.....
    `
  ]
};

export const FISH_PINTADO: PixelSpriteDef = {
  id: 'fish.pintado',
  group: 'fish',
  palette: {
    B: '#f0f2f4',
    d: '#46505a',
    e: '#1d1626',
    F: '#6a7480',
    k: '#1e2228',
    M: '#9aa4ae',
    o: '#2a1d1a',
    T: '#5a6470',
    x: '#3a2a22'
  },
  frames: [
    `
      .........oo............
      .o......oFFoo..........
      oFo.....oFFFFoooo......
      oFFoooooTTTTTTTTToo....
      oFFFFTTkTkTkTkdkTTTo...
      .ooFFMMMMMMMMMdMeMMo...
      .ooFFMMkMkMkMkdkMMMox..
      oFFFFBBBBBBBBBBBBBBx.xx
      oFFoooooBBBBBBBBBoo.x..
      oFo.....oooFFoooo....x.
      .o.........oo..........
    `
  ]
};

export const FISH_RIVER_KING: PixelSpriteDef = {
  id: 'fish.river-king',
  group: 'fish',
  palette: {
    B: '#fff4c8',
    C: '#ffd36b',
    d: '#a05a14',
    e: '#1d1626',
    F: '#ff6a3a',
    g: { color: '#fff6c8', glow: true },
    h: '#fff0a0',
    M: '#ffc93a',
    o: '#2a1d1a',
    r: '#e0304a',
    T: '#d08a1a',
    w: '#fff6e0'
  },
  frames: [
    `
      ....g..........o.o.o....
      ..............oCoCoCo...
      .g............oCCCCCo...
      ..............oCrCrCo...
      ............oooCCCCCo...
      .o.......oooFFoooooo....
      oFo.....oFFFFFFFFFFFoo..
      oFFoo...oFFFTTTTTTTTFFo.
      oFFFFo.ooTTTTTTTTTTTTTo.
      .oFFFFoTTTTTTTTTTdTTTTTo
      ..ooFFFTThMMhMMhMdhweMTo
      ....ooFMMMMhMMhMMdMMMMMo
      ..ooFFFBBMhMMhMMhdMMMMBo
      .oFFFFoBBBBBBBBBBdBBBBBo
      oFFFFo.ooBBBBBBBBBBBBBo.
      oFFoo....oooBBBBBBBBoo..
      oFo.........ooFFoooo....
      .o............oo........
    `
  ]
};

export const FISH_TILAPIA: PixelSpriteDef = {
  id: 'fish.tilapia',
  group: 'fish',
  palette: {
    B: '#d9e2c8',
    d: '#3e5446',
    e: '#1d1626',
    F: '#6b8a72',
    k: '#6d8574',
    M: '#8fa58a',
    o: '#2a1d1a',
    T: '#55705e',
    w: '#fff6e0'
  },
  frames: [
    `
      ........oo......
      .o.....oFFooo...
      oFo...oFFFFFFo..
      oFFo..oFkTkTkFo.
      oFFFooTTkTkTkTTo
      oFFFFTTTkTkdweTo
      .ooFFMMMkMkdkMMo
      .ooFFMMMkMkdkMMo
      oFFFFBBBBBBdBBBo
      oFFFooBBBBBBBBBo
      oFFo..ooBBBBBoo.
      oFo.....oFFoo...
      .o.......oo.....
    `
  ]
};

export const FISH_TRAIRA: PixelSpriteDef = {
  id: 'fish.traira',
  group: 'fish',
  palette: {
    B: '#c9b88a',
    d: '#3a2c1c',
    e: '#1d1626',
    F: '#5e4a30',
    k: '#2a2018',
    M: '#7a6440',
    o: '#2a1d1a',
    T: '#4a3a26'
  },
  frames: [
    `
      .........oo.......
      .o......oFFoo.....
      oFo.....oFFFFoo...
      oFFoooooTTTTTTToo.
      oFFFFTTTkTTTdTTTTo
      oFFFFMMMMMMMdMeMMo
      oFFFFMMkMMkMdMMkMo
      oFFFFBBBBBBBBBBBBo
      oFFoooooBBBBBBBoo.
      oFo.....ooFFooo...
      .o........oo......
    `
  ]
};

export const FISH_TRUTA: PixelSpriteDef = {
  id: 'fish.truta',
  group: 'fish',
  palette: {
    B: '#eef0d8',
    d: '#46542e',
    e: '#1d1626',
    F: '#7e8a5a',
    k: '#2e3420',
    M: '#a8b47a',
    o: '#2a1d1a',
    s: '#e88aa0',
    T: '#5e7040'
  },
  frames: [
    `
      .........oo......
      .o......oFFooo...
      oFo.....oFFFFFo..
      oFFo..ooTTTTTToo.
      oFFFooTkTkTTkTTTo
      .oFFFTTTMMMMdeTTo
      ..ooFMssssssdssMo
      .oFFFBBBMMMMdMBBo
      oFFFooBBkBBkBBBBo
      oFFo..ooBBBBBBoo.
      oFo.....ooFFoo...
      .o........oo.....
    `
  ]
};

export const FISH_TUCUNARE: PixelSpriteDef = {
  id: 'fish.tucunare',
  group: 'fish',
  palette: {
    B: '#f6ecb0',
    d: '#4f6420',
    e: '#1d1626',
    F: '#d9562a',
    k: '#2e3a1a',
    M: '#d6c43a',
    o: '#2a1d1a',
    T: '#6e8a2a',
    w: '#fff6e0'
  },
  frames: [
    `
      ........oo........
      .o.....oFFooooo...
      oFo...oFFFFFFFFo..
      oFFo..oFkTTkTkToo.
      oFFFoooTkTTkTkTTTo
      oFFFFTTTkTTkdweTTo
      .ooFFkMMkMMkdkMMMo
      .ooFFMMMkMMkdkMMMo
      oFFFFBBBBBBBdBBBBo
      oFFFoooBBBBBBBBBBo
      oFFo...oBBBBBBBoo.
      oFo.....ooFFooo...
      .o........oo......
    `
  ]
};

export const FISH_SPRITES = [FISH_BAGRE, FISH_BOOT, FISH_CARPA, FISH_DOURADO, FISH_DUCK, FISH_JUNDIA, FISH_KEYBOARD, FISH_LAMBARI, FISH_PACU, FISH_PIAU, FISH_PINTADO, FISH_RIVER_KING, FISH_TILAPIA, FISH_TRAIRA, FISH_TRUTA, FISH_TUCUNARE];
