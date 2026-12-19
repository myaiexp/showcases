// Disk Map: the generated disk, delete and restore, byte formatting, the visible marks, state and layout
import { describe, expect, it } from 'vitest';
import { heaviestDive } from '../packages/d3/examples/disk-map/card.ts';
import { makeDisk } from '../packages/d3/examples/disk-map/fs.ts';
import { bytes } from '../packages/d3/examples/disk-map/format.ts';
import { kindOf } from '../packages/d3/examples/disk-map/kinds.ts';
import { arrange } from '../packages/d3/examples/disk-map/layout.ts';
import { analyze, MIN_ANGLE, RINGS, sunMarks, treeMarks } from '../packages/d3/examples/disk-map/scene.ts';
import { createState } from '../packages/d3/examples/disk-map/state.ts';
import { countFiles, find, remove, restore, type DiskNode } from '../packages/d3/examples/disk-map/tree.ts';

const walk = (n: DiskNode, fn: (n: DiskNode) => void): void => {
  fn(n);
  n.children?.forEach((c) => walk(c, fn));
};

describe('makeDisk', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    expect(makeDisk(7)).toEqual(makeDisk(7));
    expect(makeDisk(8).size).not.toBe(makeDisk(7).size);
  });

  it('has about 3,000 files and 150 to 300 GB, for several seeds', () => {
    for (const seed of [7, 1, 2, 99]) {
      const disk = makeDisk(seed);
      expect(countFiles(disk)).toBeGreaterThan(2700);
      expect(countFiles(disk)).toBeLessThan(3500);
      expect(disk.size).toBeGreaterThan(150e9);
      expect(disk.size).toBeLessThan(300e9);
    }
  });

  it('sums every folder from its children, with whole-byte file sizes and unique paths', () => {
    const paths = new Set<string>();
    walk(makeDisk(), (n) => {
      expect(paths.has(n.path)).toBe(false);
      paths.add(n.path);
      if (n.children) expect(n.size).toBe(n.children.reduce((s, c) => s + c.size, 0));
      else {
        expect(Number.isInteger(n.size)).toBe(true);
        expect(n.size).toBeGreaterThan(0);
        expect(n.kind).toBe(kindOf(n.name));
      }
    });
  });

  it('has the expected places, with node_modules deep and full of small files', () => {
    const disk = makeDisk();
    expect(disk.children?.map((c) => c.name)).toEqual(['Photos', 'Videos', 'Music', 'Projects', 'Downloads', 'Documents', '.cache', 'Library']);
    const [, project, nm] = heaviestDive(createState(disk));
    expect(project).toMatch(/^~\/Projects\//);
    const node = find(disk, nm ?? '');
    expect(node && countFiles(node)).toBeGreaterThan(80);
    let deepest = 0;
    if (node) walk(node, (n) => (deepest = Math.max(deepest, n.path.split('/').length)));
    expect(deepest).toBeGreaterThanOrEqual(8);
  });
});

describe('remove and restore', () => {
  it('restoring a removed node gives the original tree back, totals included', () => {
    const disk = makeDisk();
    const before = structuredClone(disk);
    for (const path of ['~/Videos', '~/Projects/webshop/node_modules', '~/Photos/2021']) {
      const target = find(disk, path);
      const r = remove(disk, path);
      expect(r?.node).toBe(target);
      expect(find(disk, path)).toBeNull();
      restore(disk, path, r?.node as DiskNode, r?.index);
    }
    expect(disk).toEqual(before);
  });

  it('takes the node out and subtracts its size from every folder above', () => {
    const disk = makeDisk();
    const size = find(disk, '~/Projects/webshop/node_modules')?.size ?? 0;
    const projects = find(disk, '~/Projects')?.size ?? 0;
    const total = disk.size;
    remove(disk, '~/Projects/webshop/node_modules');
    expect(find(disk, '~/Projects')?.size).toBe(projects - size);
    expect(disk.size).toBe(total - size);
    expect(remove(disk, '~/Projects/webshop/node_modules')).toBeNull();
  });

  it('refuses to restore under a folder that is gone', () => {
    const disk = makeDisk();
    const inner = remove(disk, '~/Projects/webshop/src');
    remove(disk, '~/Projects/webshop');
    expect(restore(disk, '~/Projects/webshop/src', inner?.node as DiskNode)).toBe(false);
  });
});

describe('bytes', () => {
  it('writes SI units with a space', () => {
    expect(bytes(1.2e9)).toBe('1.2 GB');
    expect(bytes(12.4e6)).toBe('12.4 MB');
    expect(bytes(950)).toBe('950 B');
    expect(bytes(0)).toBe('0 B');
    expect(bytes(58.3e9)).toBe('58.3 GB');
  });
});

describe('visible marks', () => {
  const disk = makeDisk();
  const a = analyze(disk);

  it('keeps arcs to three rings, none thinner than 0.2 degrees, inside the circle', () => {
    for (const focus of ['~', '~/Projects', ...heaviestDive(createState(disk))]) {
      const marks = sunMarks(a, focus);
      expect(marks.length).toBeGreaterThan(0);
      for (const m of marks) {
        expect(m.rel).toBeGreaterThanOrEqual(1);
        expect(m.rel).toBeLessThanOrEqual(RINGS);
        expect(m.geom.x1 - m.geom.x0).toBeGreaterThanOrEqual(MIN_ANGLE - 1e-9);
        expect(m.geom.x0).toBeGreaterThanOrEqual(0);
        expect(m.geom.x1).toBeLessThanOrEqual(2 * Math.PI + 1e-9);
        expect(m.geom.y1).toBeLessThanOrEqual(RINGS + 1 + 1e-9);
      }
      expect(new Set(marks.map((m) => m.path)).size).toBe(marks.length);
    }
  });

  it('first-ring arcs fill the circle in proportion to size', () => {
    const ring1 = sunMarks(a, '~').filter((m) => m.rel === 1);
    const total = ring1.reduce((s, m) => s + (m.geom.x1 - m.geom.x0), 0);
    expect(total).toBeGreaterThan(2 * Math.PI * 0.999);
    const videos = ring1.find((m) => m.name === 'Videos');
    expect((videos?.geom.x1 ?? 0) - (videos?.geom.x0 ?? 0)).toBeCloseTo((2 * Math.PI * (videos?.size ?? 0)) / disk.size, 6);
  });

  it('tiles stay inside the box and a folder is coloured by its dominant kind', () => {
    const marks = treeMarks(a, '~/Videos', 600, 400);
    for (const m of marks) {
      expect(m.geom.x0).toBeGreaterThanOrEqual(0);
      expect(m.geom.x1).toBeLessThanOrEqual(600 + 1e-6);
      expect(m.geom.y1).toBeLessThanOrEqual(400 + 1e-6);
    }
    expect(a.kinds.get('~/Videos')).toBe('video');
    expect(a.kinds.get('~/Music')).toBe('audio');
    expect(a.kinds.get('~/Photos')).toBe('images');
  });
});

describe('state', () => {
  it('delete moves to the trash and counts freed bytes; undo puts it back', () => {
    const disk = makeDisk();
    const before = structuredClone(disk);
    const s = createState(disk);
    const events: string[] = [];
    s.on((c) => events.push(c));
    const big = s.largest(1)[0] as DiskNode;
    expect(s.remove(big.path)).toBe(true);
    expect(s.freed).toBe(big.size);
    expect(s.trash).toHaveLength(1);
    expect(s.analysis.byPath.has(big.path)).toBe(false);
    expect(s.undoLast()).toBe(true);
    expect(s.freed).toBe(0);
    expect(disk).toEqual(before);
    expect(events).toEqual(['tree', 'tree']);
  });

  it('undoing something inside a deleted folder brings the folder back first', () => {
    const s = createState(makeDisk());
    s.remove('~/Projects/webshop/src');
    s.remove('~/Projects/webshop');
    expect(s.undo('~/Projects/webshop/src')).toBe(true);
    expect(s.trash).toHaveLength(0);
    expect(find(s.root, '~/Projects/webshop/src')).not.toBeNull();
  });

  it('deleting the focus folder or one above it moves the focus up', () => {
    const s = createState(makeDisk());
    s.focus('~/Projects/webshop/node_modules');
    s.remove('~/Projects/webshop');
    expect(s.focusPath).toBe('~/Projects');
  });

  it('largest is sorted by size and focus only accepts folders', () => {
    const s = createState(makeDisk());
    const top = s.largest(8);
    expect(top.map((n) => n.size)).toEqual([...top.map((n) => n.size)].sort((x, y) => y - x));
    s.focus('~/Videos');
    s.focus('~/Videos/not-there');
    expect(s.focusPath).toBe('~/Videos');
    s.up();
    expect(s.focusPath).toBe('~');
  });

  it('search counts matching names and lights them, their ancestors less, the rest not at all', () => {
    const s = createState(makeDisk());
    expect(s.light('~/Videos')).toBe(2);
    s.search('node_modules');
    expect(s.matchCount()).toBe(7);
    expect(s.light('~/Projects/webshop/node_modules')).toBe(2);
    expect(s.light('~/Projects')).toBe(1);
    expect(s.light('~/Music')).toBe(0);
    s.search('');
    expect(s.matchCount()).toBe(0);
  });

  it('reset restores everything', () => {
    const disk = makeDisk();
    const before = structuredClone(disk);
    const s = createState(disk);
    s.remove('~/Videos');
    s.remove('~/Music');
    s.focus('~/Projects');
    s.setMode('tiles');
    s.reset();
    expect(disk).toEqual(before);
    expect([s.focusPath, s.mode, s.trash.length]).toEqual(['~', 'rings', 0]);
  });
});

describe('arrange', () => {
  it('puts the panel beside the map when wide and under it when narrow, never overlapping', () => {
    for (const [w, h] of [[340, 320], [390, 600], [560, 420], [719, 500], [900, 600], [1200, 720]] as const) {
      for (const preview of [false, true]) {
        const a = arrange(w, h, preview);
        const { map: m, panel: p } = a;
        const apart = m.x + m.w <= p.x + 1e-9 || p.x + p.w <= m.x + 1e-9 || m.y + m.h <= p.y + 1e-9 || p.y + p.h <= m.y + 1e-9;
        expect(apart).toBe(true);
        for (const r of [m, p]) {
          expect(r.x).toBeGreaterThanOrEqual(0);
          expect(r.y).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w).toBeLessThanOrEqual(w);
          expect(r.y + r.h).toBeLessThanOrEqual(h);
        }
        expect(m.w).toBeGreaterThan(150);
        expect(m.h).toBeGreaterThan(150);
        expect(a.mode).toBe(w >= (preview ? 480 : 720) ? 'wide' : preview ? 'strip' : 'stacked');
      }
    }
  });
});
