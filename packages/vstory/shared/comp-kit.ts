// Kit for component, action and story examples: a 640x400 story in few lines
import type { IStoryDSL, ICharacterConfig } from '@visactor/vstory';

/** The design size every example draws at; Story scales it to the card or the full view. */
export const W = 640;
export const H = 400;
export const PAPER = '#f4f5f9';

export type Config = ICharacterConfig;
/** One entry of a scene's `actions`: a character id (or ids) and its actions. */
export interface Act {
  characterId: string | string[];
  characterActions: { action: string; startTime?: number; payload?: unknown }[];
}

/** A one-act, one-scene story. */
export function single(characters: Config[], actions: Act[]): IStoryDSL {
  return {
    characters,
    acts: [{ id: 'act1', scenes: [{ id: 'scene1', actions }] }],
  } as IStoryDSL;
}

/** A small caption at the bottom of the design, naming what the story shows. */
export function caption(text: string, id = 'caption', color = '#475066'): Config {
  return {
    type: 'Text',
    id,
    zIndex: 9,
    position: { left: 24, top: H - 38, width: W - 48, height: 28 },
    options: {
      graphic: {
        text,
        fontSize: 16,
        fill: color,
        textAlign: 'left',
        textBaseline: 'middle',
        fontWeight: 'bold',
      },
    },
  } as Config;
}

/** The caption's own fade-in, for stories that list it in their actions. */
export const captionIn: Act = {
  characterId: 'caption',
  characterActions: [
    {
      action: 'appear',
      startTime: 0,
      payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
    },
  ],
};

/** Cell `i` of a cols × rows grid over the area above the caption (left 30..610, top 24..340). */
export function grid(i: number, cols: number, rows: number, gap = 20) {
  const width = (W - 60 - (cols - 1) * gap) / cols;
  const height = rows === 1 ? 200 : (316 - (rows - 1) * gap) / rows;
  const top = rows === 1 ? 70 : 24 + Math.floor(i / cols) * (height + gap);
  return { left: 30 + (i % cols) * (width + gap), top, width, height };
}

const PALETTE = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#d946ef', '#14b8a6', '#f97316'];
export const colour = (i: number): string => PALETTE[i % PALETTE.length]!;

/** A coloured Rect in grid cell `i` with a white centred label. */
export function labelRect(
  id: string,
  i: number,
  cols: number,
  rows: number,
  label: string,
  extra: Record<string, unknown> = {},
): Config {
  return {
    type: 'Rect',
    id,
    zIndex: 1,
    position: grid(i, cols, rows),
    options: {
      graphic: { fill: colour(i), stroke: false, cornerRadius: 10, ...extra },
      text: {
        text: label,
        fontSize: 20,
        fontWeight: 'bold',
        fill: '#ffffff',
        textAlign: 'center',
        textBaseline: 'middle',
      },
    },
  } as Config;
}
