// Disk Map: the card's script: dive into the heaviest node_modules, switch to tiles, back out, delete, undo
import type { Stage } from '../../shared/stage.ts';
import type { DiskState } from './state.ts';

/** Projects, then the project whose node_modules is heaviest, then that node_modules. */
export function heaviestDive(state: DiskState): string[] {
  const projects = state.root.children?.find((c) => c.name === 'Projects');
  let best: { project: string; nm: string; size: number } | null = null;
  for (const p of projects?.children ?? []) {
    const nm = p.children?.find((c) => c.name === 'node_modules');
    if (nm && (!best || nm.size > best.size)) best = { project: p.path, nm: nm.path, size: nm.size };
  }
  return projects && best ? [projects.path, best.project, best.nm] : [];
}

export function runCard(stage: Stage, state: DiskState): void {
  const dive = heaviestDive(state);
  const steps: [number, () => void][] = [
    [1400, () => state.focus(dive[0] ?? state.root.path)],
    [1500, () => state.focus(dive[1] ?? state.root.path)],
    [1500, () => state.focus(dive[2] ?? state.root.path)],
    [2000, () => state.setMode('tiles')],
    [2600, () => state.setMode('rings')],
    [1100, () => state.focus(state.root.path)],
    [1700, () => void (state.largest(1)[0] && state.remove(state.largest(1)[0]?.path ?? ''))],
    [2300, () => void state.undoLast()],
    [2200, () => state.reset()],
  ];
  const next = (i: number): void => {
    const step = steps[i % steps.length];
    if (!step) return;
    stage.after(step[0], () => {
      step[1]();
      next(i + 1);
    });
  };
  next(0);
}
