// Phaser examples stay offline, build every game on the shared stage and leave page-wide Phaser state alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metaFileOf } from './meta-file.ts';
import { exampleSources } from './example-sources.ts';
import { callArgs, emptyStrings, stripComments } from './source-text.ts';

const pkgDir = join(import.meta.dirname, '../packages/phaser');
// Every .ts under shared/, including the showcase games' shared/game/.
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'), { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.ts'))
  .sort()
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('phaser');
const mains = examples.filter(([n]) => n.endsWith('/main.ts'));
const metaOf = (name: string): string =>
  readFileSync(metaFileOf(join(pkgDir, 'examples', name.split('/')[0]!)).path, 'utf8');

/**
 * Whether a file can sound in a card, so the card must never mount. A game config's own `audio`
 * can; sound on a stage made with `sound: true` cannot, because that stage's cards have none.
 */
function needsAudioMeta(src: string, main: string): boolean {
  const code = emptyStrings(stripComments(src));
  if (/\baudio\s*:\s*\{(?!\s*noAudio)/.test(code)) return true;
  if (!/\bthis\.sound\.|\.sound\.(add|play|decodeAudio)\b/.test(code)) return false;
  return !callArgs(emptyStrings(stripComments(main)), 'createStage').some(({ args }) => /\bsound:\s*true\b/.test(args));
}

/** A quoted asset path such as 'hero.png' or "map.json" that is not a data: URL. */
const ASSET_FILE =
  /['"`](?!data:)[^'"`\s]*\.(png|jpe?g|gif|webp|svg|json|xml|mp3|ogg|wav|m4a|aac|mp4|webm|fnt|glsl|frag|vert|ttf|otf|woff2?|csv|tmx|ktx2?|pvr|basis)['"`]/i;

describe('Phaser examples make no network requests', () => {
  it('finds the examples', () => {
    expect(mains.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(
      /(?<![\w$.])fetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker)\b|\bsendBeacon\b/,
    );
    expect(code, 'no remote URLs').not.toMatch(/https?:\/\//i);
    expect(code, 'no protocol-relative URLs').not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code, 'assets are drawn in code or loaded from data: URLs, never from files').not.toMatch(ASSET_FILE);
    expect(code, 'no base URL or path for the loader to fetch from').not.toMatch(/\.load\.(setBaseURL|setPath)\s*\(/);
  });
});

describe('Phaser examples build every game on the shared stage', () => {
  it.each(mains)('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(/);
    expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
  });

  it.each(examples)('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    for (const { args, index } of callArgs(code, 'new Phaser.Game')) {
      expect(args.trimStart(), 'spread ...stage.config first').toMatch(/^\{\s*\.\.\.stage\.config\b/);
      const before = code.slice(Math.max(0, index - 30), index);
      expect(before, 'new Phaser.Game(...) goes straight into stage.own(').toMatch(/\bown\(\s*$/);
      // A config key replaces the stage's whole sub-object, so these two spread the stage's first.
      for (const key of ['scale', 'input']) {
        const m = args.match(new RegExp(`\\b${key}\\s*:\\s*([^,}]*)`));
        if (m) expect(m[1], `${key}: { ...stage.config.${key}, … }`).toMatch(new RegExp(`^\\{\\s*\\.\\.\\.stage\\.config\\.${key}\\b`));
      }
      expect(args, 'the keyboard target stays the scene box').not.toMatch(/\btarget\s*:/);
      expect(args, 'no parent but the stage root').not.toMatch(/\bparent\s*:/);
    }
    expect(code, 'the stage destroys the game: never call game.destroy yourself').not.toMatch(/\bgame\.destroy\s*\(/);
    expect(code, 'WebGL belongs to the game').not.toMatch(/\bgetContext\s*\(\s*''\s*\)\s*as\s+WebGL/);
  });
});

describe('Phaser examples free what they start', () => {
  // shared/game/ is written like game code; stage.ts itself owns cleanup (its setTimeout runs after
  // a game's DESTROY) and is held to the network rules only.
  it.each([...examples, ...shared.filter(([n]) => n.startsWith('shared/game/'))])('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    expect(code, 'animate in update() or with tweens, not requestAnimationFrame').not.toMatch(
      /\brequestAnimationFrame\s*\(/,
    );
    expect(code, 'time with this.time or stage.every/after/wait, not bare timers').not.toMatch(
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
    expect(stripComments(src), 'a canvas of your own is 2d; WebGL belongs to the game').not.toMatch(
      /\.getContext\s*\(\s*['"`](webgl|webgl2|experimental-webgl)/,
    );
    const created = (code.match(/\bURL\.createObjectURL\s*\(/g) ?? []).length;
    const revoked = (code.match(/\bURL\.revokeObjectURL\s*\(/g) ?? []).length;
    expect(revoked, 'every blob: url is revoked').toBeGreaterThanOrEqual(created);
  });

  it.each(examples)('%s saves files only from a full-view button', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    for (const m of code.matchAll(/\.download\s*=|\bdownload:/g)) {
      const before = code.slice(Math.max(0, m.index - 600), m.index);
      expect(before, 'the download link is made in a stage.button onClick').toMatch(/stage\.button\(/);
    }
  });

  it.each(examples)('%s makes sound only as an audio example', (name, src) => {
    const main = mains.find(([n]) => n.split('/')[0] === name.split('/')[0])?.[1] ?? '';
    if (!needsAudioMeta(src, main)) return;
    expect(metaOf(name), 'createStage(…, { sound: true }) for a silent card, or audio: true in meta.ts for none').toMatch(
      /\baudio:\s*true\b/,
    );
  });

  it('takes sound without audio: true only through the stage, which keeps the card silent', () => {
    const play = "this.sound.play('hit');";
    const quiet = 'const stage = createStage(el, ctx, { fill: true, sound: true });';
    expect(needsAudioMeta(play, 'const stage = createStage(el, ctx, { fill: true });')).toBe(true);
    expect(needsAudioMeta(play, quiet)).toBe(false);
    expect(needsAudioMeta('new Phaser.Game({ ...stage.config, audio: {} })', quiet)).toBe(true);
    expect(needsAudioMeta('this.add.text(0, 0, label);', '')).toBe(false);
  });
});

describe('Phaser examples leave page-wide Phaser state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = emptyStrings(stripComments(src));
    // Factory and creator registrations patch prototypes every game on the page shares.
    for (const kind of ['GameObjectFactory', 'GameObjectCreator']) {
      const reg = (code.match(new RegExp(`\\b${kind}\\.register\\s*\\(`, 'g')) ?? []).length;
      const rem = (code.match(new RegExp(`\\b${kind}\\.remove\\s*\\(`, 'g')) ?? []).length;
      expect(rem, `${kind}.register is undone with ${kind}.remove on cleanup`).toBeGreaterThanOrEqual(reg);
    }
    expect(code, 'PluginCache is page-wide: install plugins per game through the config').not.toMatch(
      /\bPluginCache\.(register|registerCustom|registerCore)\s*\(/,
    );
    expect(code, 'never write into Phaser namespaces or prototypes').not.toMatch(
      /\bPhaser\.[\w.]+\.prototype\.\w+\s*=(?!=)|\bPhaser\.\w+\s*=(?!=)/,
    );
    expect(code, 'window.PHASER_GAME and friends are page-wide').not.toMatch(/\bwindow\.(PHASER|__PHASER)\w*/);
  });
});
