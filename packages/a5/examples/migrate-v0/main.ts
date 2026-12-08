// migrate: one cell under its v0 and v1 IDs; only the ID changes
import { cellToBoundary, cellToLonLat, getResolution, hexToU64, isValidCell, migrate, u64ToHex } from 'a5-js';
import { geoDistance } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const DOCS_ID = '59c4780000000000'; // a resolution 8 cell in the legacy v0 index, from the migrate docs
type Ring = ReturnType<typeof cellToBoundary>;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Edit the hex ID. Try 59c4680000000000 or break a digit.' });
  const map = createMap(stage, { center: [-26.5, 22.5], km: 150, drag: false });

  let asV1: Ring = []; // the v0 ID misread as a v1 ID
  let migrated: Ring = [];
  let blink = true;
  const show = (hex: string): void => {
    asV1 = [];
    migrated = [];
    try {
      const v0 = hexToU64(hex.trim());
      const v1 = migrate(v0); // only bits change: no coordinates are involved
      migrated = cellToBoundary(v1);
      if (isValidCell(v0)) asV1 = cellToBoundary(v0);
      const a = cellToLonLat(isValidCell(v0) ? v0 : v1);
      const b = cellToLonLat(v1);
      map.view([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Math.max(60, geoDistance(a, b) * 6371 * 6));
      stage.say(`${hex.trim()} → ${u64ToHex(v1)}`);
      stage.info(`v0 = hexToU64('${hex.trim()}')\nmigrate(v0) → ${u64ToHex(v1)}, resolution ${getResolution(v1)}\nv0 read as a v1 ID: ${isValidCell(v0) ? `a different cell, ${(geoDistance(a, b) * 6371).toFixed(1)} km away` : 'not even a valid cell'}`);
    } catch (e) {
      stage.say('not a valid v0 ID');
      stage.info(`migrate(hexToU64('${hex}')) threw: ${(e as Error).message}`);
    }
    map.redraw();
  };

  map.render(() => {
    if (blink || !stage.preview) map.cell(asV1, { fill: 'rgba(255,107,138,0.3)', stroke: '#ff6b8a', width: 1.5, dash: [5, 4] });
    map.cell(migrated, { fill: 'rgba(80,200,150,0.45)', stroke: '#8ff0c4', width: 2 });
  });
  stage.text('v0 hex ID', { value: DOCS_ID, onChange: show, size: 20 });
  if (stage.preview) stage.every(900, () => ((blink = !blink), map.redraw()));
  show(DOCS_ID);
  return stage.dispose;
};

export default mount;
