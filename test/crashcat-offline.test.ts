// crashcat examples stay offline, free what they start, and leave page-wide crashcat state alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { callArgs, emptyStrings, stripComments } from './source-text.ts';

const pkgDir = join(import.meta.dirname, '../packages/crashcat');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('crashcat');
const mains = examples.filter(([n]) => n.endsWith('/main.ts'));

describe('crashcat examples make no network requests', () => {
  it('finds the examples', () => {
    expect(mains.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(
      /(?<![\w$.])fetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/,
    );
    expect(code, 'no remote URLs').not.toMatch(/https?:\/\//i);
    expect(code, 'no protocol-relative URLs').not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // Scenes are built in code; loaders would fetch models and textures.
    expect(code, 'no three.js loaders').not.toMatch(/\b\w*Loader\b\s*\(|new\s+\w+Loader\b/);
  });
});

describe('crashcat examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = emptyStrings(stripComments(src));
    expect(code, 'animate with stage.tick, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(
      /(?<![.\w])set(Interval|Timeout)\s*\(/,
    );
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const { args } of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML/);
    expect(code, 'the stage owns the one renderer and loses its context on cleanup').not.toMatch(
      /\bnew\s+(THREE\.)?WebGL(1|2)?Renderer\b/,
    );
    expect(stripComments(src), 'a canvas of your own is 2d; WebGL belongs to the stage').not.toMatch(
      /\.getContext\s*\(\s*['"`](webgl|webgl2|experimental-webgl)/,
    );
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(/);
      expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });

  it.each(examples)('%s hands GPU objects from crashcat/three to the stage', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    // The debug renderer and shape helpers hold geometries and materials the stage must free.
    for (const { index } of callArgs(code, 'debugRenderer.init')) {
      const before = code.slice(Math.max(0, index - 40), index);
      expect(before, 'debugRenderer.init(...) goes straight into stage.debug(').toMatch(/\bdebug\(\s*$/);
    }
    for (const { index } of callArgs(code, 'createShapeHelper')) {
      const before = code.slice(Math.max(0, index - 40), index);
      expect(before, 'createShapeHelper(...) goes straight into stage.own(').toMatch(/\bown\(\s*$/);
    }
  });
});

describe('crashcat examples leave page-wide crashcat state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    // The shape and constraint registries are module state every card shares.
    expect(code, 'never write the shape registry directly').not.toMatch(/\bshapeDefs\s*\[[^\]]*\]\s*=(?!=)/);
    expect(code, 'never write the constraint registry directly').not.toMatch(/\bconstraintDefs\s*\[[^\]]*\]\s*=(?!=)/);
  });

  it('gives each custom shape its own ShapeType.USER_n slot', () => {
    // A custom shape registers under a USER_n type for the whole page; two examples on one slot
    // would replace each other's collision functions.
    const owners = new Map<string, string>();
    for (const [name, src] of examples) {
      for (const m of stripComments(src).matchAll(/\bShapeType\.(USER_\d+)\b/g)) {
        const slot = m[1]!;
        const dir = name.split('/')[0]!;
        const prev = owners.get(slot);
        expect(prev === undefined || prev === dir, `${slot} is used by ${prev} and ${dir}`).toBe(true);
        owners.set(slot, dir);
      }
    }
  });
});
