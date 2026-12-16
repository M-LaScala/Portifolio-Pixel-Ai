import type { Season } from '../../core/atmosphere/atmosphere.model';

/**
 * Season palettes. Sprites reference these as `@token` (e.g. `@leaf2`), and the procedural
 * terrain/trees read them directly, so recolouring a whole season means editing one block here.
 * Ramps are ordered dark → light (0 = darkest).
 */
export interface SeasonTokens {
  outline: string;
  grass0: string; grass1: string; grass2: string; grass3: string;
  /** Main deciduous foliage. */
  leaf0: string; leaf1: string; leaf2: string; leaf3: string;
  /** Alternate foliage: blossoms in spring, deep green in summer, red in autumn. */
  leafB0: string; leafB1: string; leafB2: string; leafB3: string;
  /** Second alternate foliage: lime in spring, olive in summer, yellow in autumn. */
  leafC0: string; leafC1: string; leafC2: string; leafC3: string;
  pine0: string; pine1: string; pine2: string; pine3: string;
  trunk0: string; trunk1: string; trunk2: string;
  dirt0: string; dirt1: string; dirt2: string; dirt3: string;
  stone0: string; stone1: string; stone2: string; stone3: string;
  wood0: string; wood1: string; wood2: string; wood3: string;
  roof0: string; roof1: string; roof2: string;
  snow0: string; snow1: string;
  flowerA: string; flowerB: string; flowerC: string;
  /** Shaded side of each flower colour. */
  flowerA2: string; flowerB2: string; flowerC2: string;
  /** Distant layers (painted before haze is applied). */
  mountain0: string; mountain1: string; mountain2: string; mountain3: string;
  rock0: string; rock1: string; rock2: string; rock3: string;
  hill0: string; hill1: string; hill2: string; hill3: string;
  /** Lake surface tint. */
  water0: string; water1: string; water2: string;
}

const COMMON = {
  outline: '#2a1d1a',
  trunk0: '#3a2418', trunk1: '#5c3b25', trunk2: '#7f5838',
  stone0: '#3a3848', stone1: '#585670', stone2: '#7e7c94', stone3: '#aeacc0',
  wood0: '#45291a', wood1: '#6e4426', wood2: '#9a6436', wood3: '#c4904e',
  roof0: '#5e2620', roof1: '#8f3a2a', roof2: '#bf5a3a',
  snow0: '#cbd8e8', snow1: '#f6fbff',
  rock0: '#5c5a74', rock1: '#787690', rock2: '#9896ae', rock3: '#bebcd0'
} as const;

export const SEASON_TOKENS: Record<Season, SeasonTokens> = {
  spring: {
    ...COMMON,
    grass0: '#2f6a3a', grass1: '#3f8a3e', grass2: '#63ab48', grass3: '#9fd36a',
    leaf0: '#2e6a3a', leaf1: '#4a8f3f', leaf2: '#74b54a', leaf3: '#b2dc72',
    leafB0: '#94466c', leafB1: '#c86c94', leafB2: '#ee9fbe', leafB3: '#ffd8e6',
    leafC0: '#3d7a2e', leafC1: '#62a23a', leafC2: '#94cc52', leafC3: '#d0ec8a',
    pine0: '#1f4a3a', pine1: '#2f6448', pine2: '#43825a', pine3: '#6aa772',
    dirt0: '#3d2618', dirt1: '#5e3c24', dirt2: '#7f5632', dirt3: '#a07246',
    flowerA: '#f6d24a', flowerB: '#f08ac0', flowerC: '#ffffff',
    flowerA2: '#c89a2a', flowerB2: '#b8588e', flowerC2: '#c8c8dc',
    mountain0: '#4c5a86', mountain1: '#5f6e9c', mountain2: '#7c8cb6', mountain3: '#a9b8d6',
    hill0: '#3d6e52', hill1: '#4f8460', hill2: '#679c6c', hill3: '#8cba80',
    water0: '#2d5f7a', water1: '#3f7e98', water2: '#8fc6d8'
  },
  summer: {
    ...COMMON,
    grass0: '#2a5a2c', grass1: '#3a7a30', grass2: '#5a9e36', grass3: '#8cc24c',
    leaf0: '#1f4a2a', leaf1: '#2e6a30', leaf2: '#4a8c34', leaf3: '#7cb446',
    leafB0: '#24502a', leafB1: '#367430', leafB2: '#57983a', leafB3: '#8ec456',
    leafC0: '#3a5f22', leafC1: '#577f28', leafC2: '#7fa632', leafC3: '#b4d050',
    pine0: '#1a3f30', pine1: '#285a40', pine2: '#3a7650', pine3: '#5f9a64',
    dirt0: '#3d2618', dirt1: '#5e3c24', dirt2: '#82582f', dirt3: '#a67a44',
    flowerA: '#ffb838', flowerB: '#e0505a', flowerC: '#8ab4ff',
    flowerA2: '#d4782a', flowerB2: '#a83448', flowerC2: '#5a74d0',
    mountain0: '#465a88', mountain1: '#5a70a0', mountain2: '#7890bc', mountain3: '#a4bcdc',
    hill0: '#345f3c', hill1: '#44784a', hill2: '#5a925a', hill3: '#7eb070',
    water0: '#235a78', water1: '#337a98', water2: '#8ed0e4'
  },
  autumn: {
    ...COMMON,
    grass0: '#4f4f26', grass1: '#6e6e2e', grass2: '#94903c', grass3: '#c2b860',
    leaf0: '#7a2e16', leaf1: '#b4501c', leaf2: '#e07c26', leaf3: '#f6b24a',
    leafB0: '#5e1a1e', leafB1: '#932a26', leafB2: '#c6402e', leafB3: '#e8704a',
    leafC0: '#6e5416', leafC1: '#a88220', leafC2: '#d8b032', leafC3: '#f4dc6a',
    pine0: '#1c3a30', pine1: '#2a5242', pine2: '#3c6a50', pine3: '#5a8662',
    dirt0: '#3a2416', dirt1: '#5a3a22', dirt2: '#7a5230', dirt3: '#9a6c42',
    flowerA: '#e8a03a', flowerB: '#b4485a', flowerC: '#f0d8a0',
    flowerA2: '#b4682a', flowerB2: '#7e2c40', flowerC2: '#b89c6a',
    mountain0: '#5a5680', mountain1: '#6e6894', mountain2: '#8a84ac', mountain3: '#b2aac8',
    hill0: '#6a5a32', hill1: '#86703a', hill2: '#a48a44', hill3: '#c4a85c',
    water0: '#2e4f6a', water1: '#3f6a86', water2: '#9ab8c8'
  },
  winter: {
    ...COMMON,
    grass0: '#5f747c', grass1: '#879ca6', grass2: '#b8cad2', grass3: '#e8f2f6',
    leaf0: '#34463c', leaf1: '#4a5e50', leaf2: '#627866', leaf3: '#869c88',
    leafB0: '#34463c', leafB1: '#4a5e50', leafB2: '#627866', leafB3: '#869c88',
    leafC0: '#34463c', leafC1: '#4a5e50', leafC2: '#627866', leafC3: '#869c88',
    pine0: '#163230', pine1: '#224642', pine2: '#325a52', pine3: '#4a7668',
    dirt0: '#3a2a24', dirt1: '#584236', dirt2: '#765a48', dirt3: '#94765e',
    flowerA: '#e8eef6', flowerB: '#c43a3a', flowerC: '#ffffff',
    flowerA2: '#aab4c8', flowerB2: '#8a2424', flowerC2: '#c8c8dc',
    mountain0: '#5c6a8e', mountain1: '#7484a6', mountain2: '#98a8c4', mountain3: '#dfe8f4',
    hill0: '#8a9cb0', hill1: '#a6b6c8', hill2: '#c4d2de', hill3: '#e6eef4',
    water0: '#4a6a84', water1: '#6a8ca4', water2: '#cfe4f0'
  }
};

export type TokenName = keyof SeasonTokens;

export function resolveColor(value: string, tokens: SeasonTokens): string {
  return value.startsWith('@') ? (tokens[value.slice(1) as TokenName] ?? '#ff00ff') : value;
}
