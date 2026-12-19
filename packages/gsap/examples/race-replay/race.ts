// Race Replay: the master timeline: one MotionPath tween per runner on its own CustomEase, plus the leader's trail
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Course } from './course.ts';
import { buildRunners, distAt, raceLabels, standings, type RaceLabel, type Runner } from './data.ts';
import { svgEl } from './geom.ts';

gsap.registerPlugin(CustomEase, DrawSVGPlugin, MotionPathPlugin);

export interface Race {
  master: gsap.core.Timeline;
  runners: Runner[];
  labels: RaceLabel[];
  markers: Map<number, SVGGElement>;
  /** Moves the trail to how far the leader has got at race time `t`. */
  drawTrail(t: number): void;
}

function marker(layer: SVGGElement, r: Runner): SVGGElement {
  const g = svgEl('g', { class: 'runner', 'data-n': r.n }, layer);
  const body = svgEl('g', { class: 'fixed' }, g);
  svgEl('circle', { class: 'hit', r: 17, fill: 'transparent' }, body);
  svgEl('circle', { class: 'ring', r: 10, fill: r.color }, body);
  const t = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', y: 0.5 }, body);
  t.textContent = String(r.n);
  return g;
}

/**
 * Builds the race inside the caller's gsap.context. Each runner's pace profile is a CustomEase
 * (distance over time), passed straight to its single MotionPath tween, and all eight start at 0.
 */
export function createRace(layer: SVGGElement, course: Course, preview: boolean): Race {
  const runners = buildRunners();
  const labels = raceLabels(runners);
  const markers = new Map<number, SVGGElement>();
  const master = gsap.timeline({ paused: true, ...(preview ? { repeat: -1, repeatDelay: 1.4 } : {}) });

  for (const r of runners) {
    const el = marker(layer, r);
    markers.set(r.n, el);
    const ease = CustomEase.create(`race-replay-runner-${r.n}`, r.curve);
    master.to(
      el,
      {
        motionPath: { path: course.path, align: course.path, alignOrigin: [0.5, 0.5], start: 0, end: 1 },
        duration: r.finish,
        ease,
      },
      0,
    );
  }
  for (const l of labels) master.addLabel(l.name, l.time);

  const trail = gsap.fromTo(course.trail, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', ease: 'none', paused: true });
  // Render once so every marker sits on the start line before the first frame
  master.progress(0.0001).progress(0);

  return {
    master,
    runners,
    labels,
    markers,
    drawTrail(t) {
      const lead = standings(runners, t)[0]!;
      trail.progress(distAt(lead, t));
    },
  };
}
