import { artTree, bush, pine } from '../procedural/flora';
import { boulder } from '../procedural/rocks';
import type { ProceduralSpriteDef } from '../sprite.model';

/**
 * Procedural sprites: the generator + seed below define each one (the oaks are PixelLab drawings
 * recoloured per season, see artTree). Change a seed to get a new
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

export const FLORA_SPRITES: ProceduralSpriteDef[] = [
  // The oaks share one PixelLab drawing (and its bare winter version), mirrored and with different leaves
  proc('tree.oak.0', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leaf', seed: 101 })]),
  proc('tree.oak.1', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leafC', flip: true, seed: 202 })]),
  proc('tree.oak.2', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leafB', seed: 303 })]),
  proc('tree.blossom.0', 'tree', (season, t) => [artTree('oak', season, t, { leaf: 'leaf', flip: true, blossom: true, seed: 404 })]),
  proc('tree.pine.0', 'tree', (season, t) => [pine(505, season, t, { w: 30, h: 72 })]),
  proc('tree.pine.1', 'tree', (season, t) => [pine(606, season, t, { w: 26, h: 58 })]),
  proc('tree.pine.2', 'tree', (season, t) => [pine(707, season, t, { w: 36, h: 88 })]),
  proc('tree.bush.0', 'tree', (season, t) => [bush(808, season, t, { w: 26, h: 15, leaf: 'leaf' })]),
  proc('tree.bush.1', 'tree', (season, t) => [bush(909, season, t, { w: 20, h: 12, leaf: 'leafC' })]),
  proc('tree.bush.2', 'tree', (season, t) => [bush(1010, season, t, { w: 32, h: 17, leaf: 'leafB' })]),
  proc('prop.boulder.0', 'prop', (_season, t) => [boulder(1111, t, 24, 15)]),
  proc('prop.boulder.1', 'prop', (_season, t) => [boulder(1212, t, 16, 11)])
];
