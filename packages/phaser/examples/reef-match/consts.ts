// Reef's shared constants, the context both scenes get, and the screen layout
import type * as Phaser from 'phaser';
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';
import type { Rect, Screen } from '../../shared/game/view.ts';
import type { Level, Progress } from './levels.ts';

export const TILE = 64;
export const BOARD = 512;
/** World units around the pool that stay visible. */
export const PAD = 18;

/** Creature colours, in kind order: urchin, starfish, shell, crab, anemone, pearl. */
export const CREATURE = [0x8b6cff, 0xffb02e, 0xff7eb3, 0xff5a4a, 0x1fd6a4, 0xe6f1ff] as const;
export const CREATURE_NAMES = ['urchin', 'starfish', 'shell', 'crab', 'anemone', 'pearl'] as const;
/** Colour of a cascade's pops, rising with the chain. */
export const CHAIN_COLOR = [0xffffff, 0xffe27a, 0xffb02e, 0xff7a45, 0xff4d8d, 0xc77dff] as const;
export const INK = 0x06222f;

export interface RunResult {
  score: number;
  level: number;
  best: number | null;
  isNew: boolean;
}

/** What the HUD draws; the world scene writes it and emits 'state' on the bus. */
export interface HudState {
  level: Level;
  progress: Progress;
  result: RunResult | null;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** Events between the world and HUD scenes: 'state', 'banner' (text), 'over'. */
  bus: Phaser.Events.EventEmitter;
  hud: HudState;
}

export interface Layout {
  landscape: boolean;
  /** Where the pool is fitted, in CSS pixels. */
  board: Rect;
  /** The goals and score panel (a score strip in a card). */
  panel: Rect;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Landscape puts the panel beside the pool, portrait above it; a card keeps a thin score strip. */
export function layoutOf(s: Screen, preview: boolean): Layout {
  if (preview) {
    const strip = 24;
    return {
      landscape: false,
      panel: { x: 0, y: 0, width: s.width, height: strip },
      board: { x: 0, y: strip, width: s.width, height: s.height - strip },
    };
  }
  if (s.width >= s.height * 1.1) {
    const pw = clamp(s.width * 0.24, 190, 270);
    return {
      landscape: true,
      panel: { x: 0, y: 0, width: pw, height: s.height },
      board: { x: pw, y: 0, width: s.width - pw, height: s.height },
    };
  }
  const ph = 134;
  return {
    landscape: false,
    panel: { x: 0, y: 0, width: s.width, height: ph },
    board: { x: 0, y: ph, width: s.width, height: s.height - ph },
  };
}

/** Zooms the camera so the pool fits `region` (CSS px) and puts the pool's centre at the region's centre. */
export function placeCamera(cam: Phaser.Cameras.Scene2D.Camera, region: Rect, s: Screen): void {
  const side = BOARD + PAD * 2;
  const zoom = Math.min((region.width * s.res) / side, (region.height * s.res) / side);
  cam.setZoom(zoom);
  const dx = (s.width / 2 - (region.x + region.width / 2)) * s.res;
  const dy = (s.height / 2 - (region.y + region.height / 2)) * s.res;
  cam.centerOn(BOARD / 2 + dx / zoom, BOARD / 2 + dy / zoom);
}
