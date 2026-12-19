// Locale Lab: prepared strings per language, and the fits
import { measureNaturalWidth, prepare, prepareWithSegments, setLocale, type PreparedTextWithSegments } from '@chenglou/pretext';
import { prepareRichInline, type PreparedRichInline } from '@chenglou/pretext/rich-inline';
import { COPY } from './copy.ts';
import { badgeRows, balanceTitle, fitButton, fitClamp, ladderTexts, middleTruncate, type Fit, type Rung, type Sized } from './fit.ts';
import { CHIP_EXTRA, CHIP_GAP, LANGS, SPECS, fontOf, type Lang, type Spec } from './spec.ts';

type Entry =
  | { kind: 'ladder'; rungs: Rung[]; px: number }
  | { kind: 'sized'; sizes: Sized[]; text: string }
  | { kind: 'lines'; p: PreparedTextWithSegments; ellW: number }
  | { kind: 'badges'; p: PreparedRichInline };

/** Prepared strings keyed by language x string id; lives as long as the piece. */
export class Prepared {
  private entries = new Map<string, Entry>();
  private ready = new Set<Lang>();

  /** How many strings are prepared, across languages. */
  get count(): number {
    return this.entries.size;
  }

  has(lang: Lang): boolean {
    return this.ready.has(lang);
  }

  /** Prepares one language's strings with that language's segmentation; the page's locale comes back after. */
  prepareLang(lang: Lang): void {
    if (this.ready.has(lang)) return;
    try {
      setLocale(lang);
      for (const spec of SPECS) this.add(lang, spec, COPY[lang][spec.id]!);
    } finally {
      setLocale();
    }
    this.ready.add(lang);
  }

  add(lang: Lang, spec: Spec, text: string | string[]): void {
    const { id, px } = spec;
    const ell = (size: number): number => measureNaturalWidth(prepare('…', fontOf(spec, size)));
    let entry: Entry;
    if (spec.policy === 'badges') {
      const font = fontOf(spec);
      const items = (text as string[]).flatMap((t, i) => [...(i ? [{ width: CHIP_GAP }] : []), { text: t, font, break: 'never' as const, extraWidth: CHIP_EXTRA }]);
      entry = { kind: 'badges', p: prepareRichInline(items) };
    } else if (spec.policy === 'truncate') {
      const rungs = ladderTexts(text as string).map((t) => ({ text: t, p: prepare(t, fontOf(spec)) }));
      entry = { kind: 'ladder', rungs, px };
    } else if (spec.policy === 'button') {
      const sizes = spec.sizes!.map((s) => ({ px: s, p: prepareWithSegments(text as string, fontOf(spec, s)), ellW: ell(s) }));
      entry = { kind: 'sized', sizes, text: text as string };
    } else {
      entry = { kind: 'lines', p: prepareWithSegments(text as string, fontOf(spec)), ellW: ell(px) };
    }
    this.entries.set(`${lang}|${id}`, entry);
  }

  fit(lang: Lang, spec: Spec, screen: number): Fit {
    const e = this.entries.get(`${lang}|${spec.id}`)!;
    const w = spec.width(screen);
    switch (e.kind) {
      case 'ladder': return middleTruncate(e.rungs, w, e.px);
      case 'sized': return fitButton(e.sizes, e.text, w);
      case 'badges': return badgeRows(e.p, w, spec.px);
      case 'lines': return spec.policy === 'balance' ? balanceTitle(e.p, w, spec.maxLines, e.ellW, spec.px) : fitClamp(e.p, w, spec.maxLines, e.ellW, spec.px);
    }
  }

  /** Fits of every string of a prepared language. */
  fitAll(lang: Lang, screen: number): Record<string, Fit> {
    const out: Record<string, Fit> = {};
    for (const spec of SPECS) out[spec.id] = this.fit(lang, spec, screen);
    return out;
  }
}

/** Every language at once (the lab itself prepares the rest in later ticks). */
export function prepareAll(): Prepared {
  const store = new Prepared();
  for (const { code } of LANGS) store.prepareLang(code);
  return store;
}
