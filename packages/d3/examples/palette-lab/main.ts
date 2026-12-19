// Palette Lab: design a colour scale that reads, wired from model to views
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { world, volcano } from '../../shared/data.ts';
import { runCard } from './card.ts';
import { chips, codeBox, gammaSlider, pointChips, segmented } from './controls.ts';
import { COPY, fromPreset, PRESETS, SPACE_NOTES } from './data.ts';
import { madeUpField } from './field.ts';
import { buildPanels } from './panels.ts';
import { buildRamp, codeText, hexOf, inGamut, scaleOf, SPACES, withPoint, withShape, type Lab, type Shape, type Space } from './scale.ts';
import { contrast, diagnose, lightnessProfile } from './vision.ts';
import { createChart, createContrast } from './viewchart.ts';
import { createEditor } from './viewedit.ts';
import { createMapView, createVolcanoView } from './viewmap.ts';
import { createRampView, createVisionView } from './viewramp.ts';
import type { Sized } from './viewutil.ts';
import './style.css';
import './style-card.css';
import './style-ui.css';

const SHAPES: { value: Shape; label: string }[] = [
  { value: 'seq2', label: 'Two points' },
  { value: 'seq3', label: 'Three points' },
  { value: 'div', label: 'Diverging' },
];

/** The colour a pixel of `el` shows: its translucent backgrounds composited up the ancestor chain, over the dark fallback. */
function surfaceOf(el: HTMLElement): { hex: string; rgb: [number, number, number] } {
  const layers: d3.RGBColor[] = [];
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    const c = d3.rgb(getComputedStyle(n).backgroundColor);
    if (c.opacity > 0 && !Number.isNaN(c.r)) {
      layers.push(c);
      if (c.opacity >= 1) break;
    }
  }
  let [r, g, bl] = layers[layers.length - 1]?.opacity === 1 ? [0, 0, 0] : [0x16, 0x18, 0x1d];
  for (const c of layers.reverse()) {
    r += (c.r - r) * c.opacity;
    g += (c.g - g) * c.opacity;
    bl += (c.b - bl) * c.opacity;
  }
  const k = d3.rgb(r, g, bl);
  return { hex: k.formatHex(), rgb: [k.r, k.g, k.b] };
}

const mount: Mount = (el, ctx) =>
  createStage(el, ctx, async (stage) => {
    void loadFonts();
    const { root, preview } = stage;
    const [land, vol] = await Promise.all([world(), preview ? null : volcano()]);
    if (!stage.alive) return;
    root.classList.add('pl-root');
    const panels = buildPanels(root, preview);
    const bg = surfaceOf(root);
    const lab: Lab = { palette: fromPreset(PRESETS[0]!), sel: 1 };
    let raf = 0;
    const schedule = (): void => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        draw();
      });
    };
    stage.onCleanup(() => cancelAnimationFrame(raf));

    const views: { body: HTMLElement; view: Sized; w: number; h: number }[] = [];
    const make = <V extends Sized>(body: HTMLElement | undefined, build: (b: HTMLElement) => V): V | null => {
      if (!body) return null;
      const view = build(body);
      views.push({ body, view, w: 0, h: 0 });
      return view;
    };
    const b = panels.bodies;
    const swatchBg = (): string => surfaceOf(b.contrast ?? root).hex;
    const set = (patch: Partial<Lab>): void => {
      Object.assign(lab, patch);
      schedule();
    };
    const editor = make(b.edit, (h) => createEditor(h, preview ? null : { onMove: (i, patch) => set({ sel: i, palette: withPoint(lab.palette, i, patch) }) }, bg.rgb));
    const rampView = make(b.ramp, (h) => createRampView(h, !preview));
    const chart = make(b.chart, createChart);
    const visionView = make(b.vision, createVisionView);
    const map = make(b.map, createMapView);
    const volView = make(b.vol, createVolcanoView);
    const contrastView = b.contrast ? createContrast(b.contrast) : null;
    map?.load(land.countries, madeUpField(land.countries.features.map((f) => d3.geoCentroid(f))));
    if (vol) volView?.load(vol.width, vol.height, vol.values);

    // Full-view controls.
    const h = panels.hosts;
    const sync: (() => void)[] = [];
    if (h.presets && h.points && h.space && h.gamma && h.shape && h.code) {
      chips(h.presets, PRESETS.map((p) => p.name), (i) => {
        const palette = fromPreset(PRESETS[i]!);
        set({ palette, sel: Math.min(lab.sel, palette.points.length - 1) });
      });
      const pts = pointChips(h.points, (i) => set({ sel: i }));
      const spaceSeg = segmented<Space>(h.space, 'Interpolate in', SPACES.map((s) => ({ value: s, label: s })), lab.palette.space, (space) =>
        set({ palette: { ...lab.palette, space } }),
      );
      if (panels.spaceNote) h.space.append(panels.spaceNote);
      const gamma = gammaSlider(h.gamma, 1, (g) => set({ palette: { ...lab.palette, gamma: g } }));
      const shapeSeg = segmented<Shape>(h.shape, 'Points', SHAPES, lab.palette.shape, (shape) => {
        const palette = withShape(lab.palette, shape);
        set({ palette, sel: Math.min(lab.sel, palette.points.length - 1) });
      });
      const code = codeBox(h.code, (ms, fn) => void stage.after(ms, fn));
      sync.push(() => {
        const p = lab.palette;
        pts.update(p.points, lab.sel);
        spaceSeg.set(p.space);
        gamma.set(p.gamma, p.space === 'RGB');
        shapeSeg.set(p.shape);
        code.update(codeText(p));
        if (panels.spaceNote) panels.spaceNote.textContent = SPACE_NOTES[p.space];
        const out = p.points.findIndex((q) => !inGamut(q));
        if (panels.hint) {
          const q = p.points[out];
          panels.hint.textContent = q ? `Point ${out + 1} is outside what a screen can show: the scale uses the nearest colour, ${hexOf(q)}.` : COPY.editorHint;
          panels.hint.classList.toggle('warn', Boolean(q));
        }
        if (panels.editorCap) panels.editorCap.textContent = `${COPY.editor} ${Math.round(p.points[lab.sel]?.l ?? 0)}`;
      });
    }

    function draw(): void {
      const p = lab.palette;
      const f = scaleOf(p);
      const ramp = buildRamp(f);
      const stops = d3.range(7).map((k) => f(k / 6));
      const profile = lightnessProfile(f, 61);
      const note = diagnose(profile, p.shape === 'div');
      editor?.draw(p.points, lab.sel);
      rampView?.draw(ramp);
      chart?.draw(profile, note, stops);
      if (panels.sentence) {
        panels.sentence.textContent = note.text;
        panels.sentence.classList.toggle('warn', note.level === 'warn');
      }
      visionView?.draw(ramp);
      if (contrastView) {
        const sb = swatchBg();
        contrastView.draw(stops, stops.map((s) => contrast(s, sb)));
      }
      map?.draw(ramp);
      volView?.draw(ramp);
      if (panels.title) panels.title.textContent = `${COPY.title} · ${p.space}`;
      for (const s of sync) s();
    }

    /** Sizes each view to its body (CSS decides the body); a resize clears canvases, so the caller redraws. */
    function fit(): void {
      for (const v of views) {
        const [w, hh] = [v.body.clientWidth, v.body.clientHeight];
        if (w > 0 && hh > 0 && (w !== v.w || hh !== v.h)) {
          [v.w, v.h] = [w, hh];
          v.view.resize(w, hh);
        }
      }
    }
    function layout(): void {
      const w = stage.width;
      root.classList.toggle('pl-wide', !preview && w >= 960);
      root.classList.toggle('pl-mid', !preview && w >= 720 && w < 960);
      root.classList.toggle('pl-narrow', !preview && w < 720);
      root.classList.toggle('pl-cwide', preview && w >= 480);
      fit();
      draw();
    }

    layout();
    stage.onResize(layout);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        fit();
        schedule();
      });
      for (const v of views) ro.observe(v.body);
      stage.onCleanup(() => ro.disconnect());
    }
    if (preview) runCard(stage, lab, schedule);
    void loadFonts().then(() => stage.alive && schedule());
  }, { fill: true });

export default mount;
