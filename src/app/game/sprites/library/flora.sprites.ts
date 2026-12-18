import { artTree } from '../procedural/flora';
import { boulder } from '../procedural/rocks';
import type { ProceduralSpriteDef } from '../sprite.model';

/**
 * Procedural sprites: the generator + seed below define each one (the trees and bushes are PixelLab
 * drawings recoloured per season, see artTree). Change a seed to get a new
 * tree shape, change w/h to resize it, or replace any of them with a hand-drawn PNG through
 * public/assets/sprites/overrides.json (export the current look from the Sprite Lab first).
 */
const proc = (id: string, group: ProceduralSpriteDef['group'], build: ProceduralSpriteDef['build']): ProceduralSpriteDef => ({
  id,
  group,
  kind: 'procedural',
  snow: true,
  build
});

/*
 * Heights follow the proportion critique (hero = 26 px). Whole rows of the PixelLab drawings are
 * repeated or cut (see TreeGrow), so the art stays crisp: pines get extra tiers of branches, oaks a
 * taller canopy and trunk, cherries a shorter trunk, bushes more foliage.
 */
const OAK_100 = { oak: [[18, 26, 1], [59, 64, 1], [59, 62, 1]], 'oak-winter': [[57, 63, 2], [57, 61, 1]] } as const;
const OAK_116 = { oak: [[9, 14, 1], [18, 26, 1], [59, 65, 3], [64, 65, 1]], 'oak-winter': [[57, 63, 5], [57, 59, 1]] } as const;
const CHERRY_78 = { cherry: [[52, 56, -1]], 'cherry-winter': [[50, 54, -1]] } as const;
const CHERRY_74 = { cherry: [[50, 56, -1], [70, 72, -1]], 'cherry-winter': [[50, 54, -1], [68, 71, -1]] } as const;
const PINE_100 = { pine: [[39, 50, 1], [80, 81, 2]] } as const;
const PINE_118 = { pine: [[29, 39, 1], [39, 50, 1], [50, 57, 1], [80, 81, 3]] } as const;
const PINE_136 = { pine: [[29, 39, 1], [39, 50, 2], [50, 57, 1], [57, 64, 1], [80, 81, 3]] } as const;
const BUSH_18 = { bush: [[5, 9, 1]] } as const;
const BUSH_22 = { bush: [[5, 9, 2]] } as const;

export const FLORA_SPRITES: ProceduralSpriteDef[] = [
  // The oaks share one PixelLab drawing (and its bare winter version), mirrored, with different leaves and heights: 84, 100, 116 px
  proc('tree.oak.0', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leaf', seed: 101 })]),
  proc('tree.oak.1', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leafC', flip: true, seed: 202, grow: OAK_100 })]),
  proc('tree.oak.3', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leaf', seed: 313, grow: OAK_116 })]),
  // The pink trees (in spring) are a PixelLab cherry, with its own bare winter drawing: 78 and 74 px
  proc('tree.oak.2', 'tree', (season, t) => [artTree('cherry', season, t, { leaf: 'leafB', seed: 303, grow: CHERRY_78 })]),
  proc('tree.blossom.0', 'tree', (season, t) => [artTree('cherry', season, t, { leaf: 'leaf', flip: true, blossom: true, seed: 404, grow: CHERRY_74 })]),
  // The pines share one PixelLab pine (100, 118, 136 px), and the bushes one PixelLab bush (14, 18, 22 px)
  proc('tree.pine.0', 'tree', (season, t) => [artTree('pine', season, t, { leaf: 'pine', seed: 505, grow: PINE_100 })]),
  proc('tree.pine.1', 'tree', (season, t) => [artTree('pine', season, t, { leaf: 'pine', flip: true, seed: 606, grow: PINE_118 })]),
  proc('tree.pine.2', 'tree', (season, t) => [artTree('pine', season, t, { leaf: 'pine', seed: 707, grow: PINE_136 })]),
  proc('tree.bush.0', 'tree', (season, t) => [artTree('bush', season, t, { leaf: 'leaf', flowers: true, seed: 808 })]),
  proc('tree.bush.1', 'tree', (season, t) => [artTree('bush', season, t, { leaf: 'leafC', flip: true, flowers: true, seed: 909, grow: BUSH_18 })]),
  proc('tree.bush.2', 'tree', (season, t) => [artTree('bush', season, t, { leaf: 'leafB', flowers: true, seed: 1010, grow: BUSH_22 })]),
  // The middle row behind the buildings: smaller (0.7x) and cooler, so it reads as further away
  proc('tree.mid.oak', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leafC', seed: 1313, scale: 0.7, cool: true })]),
  proc('tree.mid.pine', 'tree', (season, t) => [artTree('pine', season, t, { leaf: 'pine', flip: true, seed: 1414, scale: 0.86, cool: true })]),
  proc('prop.boulder.0', 'prop', (_season, t) => [boulder(1111, t, 24, 15)]),
  proc('prop.boulder.1', 'prop', (_season, t) => [boulder(1212, t, 16, 11)])
];
