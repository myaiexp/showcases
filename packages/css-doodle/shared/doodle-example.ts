// Turns a spec (doodle code, variants or side-by-side doodles) into an example's mount function
import type { Mount } from '@/types.ts';
import { button } from './controls.ts';
import { createStage, type Stage } from './stage.ts';
import type { CSSDoodle } from './types.ts';

export interface DoodleItem {
  label?: string;
  code: string;
  attrs?: Record<string, string>;
}

/** What to draw: one of `code`, `variants` or `doodles`, or none when an attribute holds the code. */
export interface DoodleExampleSpec {
  /** One doodle with this code. */
  code?: string;
  /** Code variants of one doodle: cards cycle them, the full view gets a button each. */
  variants?: { label: string; code: string }[];
  /** Several doodles side by side, each with an optional label (a card fits two). */
  doodles?: DoodleItem[];
  /** Doodle code for cards only, for code that would fetch or draw too slowly in a card. */
  cardCode?: string;
  /** Attributes for every doodle. */
  attrs?: Record<string, string>;
  frame?: 'square' | 'wide' | 'free';
  /** Size doodles in a dashed box (400px, 168px in a card), so percent sizes in the code show. */
  boxed?: boolean;
  /**
   * Paper-white behind each doodle whose code sets no background of its own (default true).
   * False leaves the gallery's dark page showing through.
   */
  backdrop?: boolean;
  /** Redraw every doodle with a new seed: cards every 2.4s, the full view on a button. */
  reroll?: boolean;
  /** The line under the scene. */
  say?: string;
  /** One line under the scene in the full view, such as "Hover the cells". */
  hint?: string;
  /** Hide the full-view editor (the code lives elsewhere, such as in an attribute). */
  noEditor?: boolean;
  /** Text shown under the scene in the full view, for code that is not the element's content. */
  source?: { title: string; text: string };
  /** Extra steps, after the doodles exist. */
  setup?: (stage: Stage, doodles: CSSDoodle[]) => void;
}

/** Code that colors the whole doodle itself: a third `@grid` part, or a `:doodle` background. */
const OWN_BACKGROUND = /@grid:[^;]*\/[^;]*\/[^;]+;|:doodle\s*\{[^}]*background/;

/** A small monospace block under the scene in the full view, for code the editor does not hold. */
function sourceBox(stage: Stage, title: string, text: string): void {
  if (stage.preview) return;
  const box = document.createElement('pre');
  Object.assign(box.style, { margin: '0', padding: '8px 10px', font: '12px/1.4 monospace', overflow: 'auto', border: '1px solid currentColor', borderRadius: '6px', opacity: '.85' });
  box.textContent = `${title}\n${text}`;
  stage.root.after(box);
}

/** A dashed square the size of a doodle frame; doodles inside it size themselves in percent. */
function sizeBox(stage: Stage): HTMLElement {
  const box = document.createElement('div');
  const side = stage.preview ? '168px' : 'min(400px, 86vw)';
  Object.assign(box.style, { width: side, height: side, outline: '1px dashed #888', display: 'flex', flexShrink: '0' });
  stage.root.append(box);
  return box;
}

/** The mount function for an example that is only doodles: see `DoodleExampleSpec`. */
export function doodleExample(spec: DoodleExampleSpec): Mount {
  return (el, ctx) => {
    const stage = createStage(el, ctx, { hint: spec.hint });
    const list: DoodleItem[] = spec.doodles ?? [{ code: spec.code ?? spec.variants?.[0]?.code ?? '' }];
    const parent = spec.boxed ? sizeBox(stage) : undefined;
    const made = list.map((d, i) => {
      const doodle = stage.doodle(i === 0 && stage.preview && spec.cardCode ? spec.cardCode : d.code, {
        attrs: { ...spec.attrs, ...d.attrs },
        frame: parent ? 'free' : spec.frame,
        label: d.label,
        parent,
        editor: spec.noEditor ? false : i === 0,
      });
      if (parent) Object.assign(doodle.parentElement!.style, { width: '100%', height: '100%', justifyContent: 'center' });
      // The docs' snippets assume a white page and the gallery is dark, so give the doodle paper.
      if (spec.backdrop !== false && !OWN_BACKGROUND.test(d.code)) doodle.style.backgroundColor = '#f4f1ea';
      return doodle;
    });
    if (spec.source) sourceBox(stage, spec.source.title, spec.source.text);
    if (spec.variants) stage.variants(made[0]!, spec.variants);
    if (spec.reroll) {
      const redraw = (): void => made.forEach((d) => d.update());
      if (stage.preview) stage.every(2400, redraw);
      else if (stage.bar) button(stage.bar, 'New seed', redraw);
    }
    if (spec.say) stage.say(spec.say);
    spec.setup?.(stage, made);
    return () => stage.dispose();
  };
}
