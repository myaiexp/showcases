// Camera stops shared by the WMSLayer examples: the world, the massif and Seed Island
import type { MapViewState } from '@deck.gl/core';
import { TERRAIN_CENTER } from './geo-layers-art.ts';
import { ISLAND_CENTER } from './tile-mvt.ts';

export const WMS_VIEWS: Record<'World' | 'Massif' | 'Seed Island', MapViewState> = {
  World: { longitude: -12, latitude: 34, zoom: 2.9 },
  Massif: { longitude: TERRAIN_CENTER[0], latitude: TERRAIN_CENTER[1], zoom: 8.4 },
  'Seed Island': { longitude: ISLAND_CENTER[0], latitude: ISLAND_CENTER[1], zoom: 9 },
};
