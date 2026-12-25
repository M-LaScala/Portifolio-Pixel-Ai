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
 * The cherries follow the proportion critique (hero = 26 px): rows of their trunk are cut (see
 * TreeGrow), so the art stays crisp. Pines, oaks and bushes keep their size until they are redrawn
 * at the critique's heights.
 */
const CHERRY_78 = { cherry: [[52, 56, -1]], 'cherry-winter': [[50, 54, -1]] } as const;
const CHERRY_74 = { cherry: [[50, 56, -1], [70, 72, -1]], 'cherry-winter': [[50, 54, -1], [68, 71, -1]] } as const;

export const FLORA_SPRITES: ProceduralSpriteDef[] = [
  // The oaks share one PixelLab drawing (and its bare winter version), mirrored and with different leaves
  proc('tree.oak.0', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leaf', seed: 101 })]),
  proc('tree.oak.1', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leafC', flip: true, seed: 202 })]),
  // The pink trees (in spring) are a PixelLab cherry, with its own bare winter drawing: 78 and 74 px
  proc('tree.oak.2', 'tree', (season, t) => [artTree('cherry', season, t, { leaf: 'leafB', seed: 303, grow: CHERRY_78 })]),
  proc('tree.blossom.0', 'tree', (season, t) => [artTree('cherry', season, t, { leaf: 'leaf', flip: true, blossom: true, seed: 404, grow: CHERRY_74 })]),
  // Three PixelLab pines, small/medium/large (100, 109, 139 px); the bushes share one PixelLab bush
  // (halved from 64 px wide)
  proc('tree.pine.0', 'tree', (season, t) => [artTree('pine-s', season, t, { leaf: 'pine', seed: 505 })]),
  proc('tree.pine.1', 'tree', (season, t) => [artTree('pine-m', season, t, { leaf: 'pine', flip: true, seed: 606 })]),
  proc('tree.pine.2', 'tree', (season, t) => [artTree('pine-l', season, t, { leaf: 'pine', seed: 707 })]),
  proc('tree.bush.0', 'tree', (season, t) => [artTree('bush', season, t, { leaf: 'leaf', flowers: true, seed: 808 })]),
  proc('tree.bush.1', 'tree', (season, t) => [artTree('bush', season, t, { leaf: 'leafC', flip: true, flowers: true, seed: 909 })]),
  proc('tree.bush.2', 'tree', (season, t) => [artTree('bush', season, t, { leaf: 'leafB', flowers: true, seed: 1010 })]),
  // The middle row behind the buildings: smaller (0.7x) and cooler, so it reads as further away
  proc('tree.mid.oak', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leafC', seed: 1313, scale: 0.7, cool: true })]),
  proc('tree.mid.pine', 'tree', (season, t) => [artTree('pine-s', season, t, { leaf: 'pine', flip: true, seed: 1414, scale: 0.75, cool: true })]),
  proc('prop.boulder.0', 'prop', (_season, t) => [boulder(1111, t, 24, 15)]),
  proc('prop.boulder.1', 'prop', (_season, t) => [boulder(1212, t, 16, 11)])
];
