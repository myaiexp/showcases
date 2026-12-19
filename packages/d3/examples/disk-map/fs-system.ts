// Disk Map: the machine's own corners of the file system: projects with node_modules, .cache, Library
import type { Kit } from './fs-kit.ts';
import type { DiskNode } from './tree.ts';
import { APPS, MODELS, PACKAGE_KINDS, PACKAGE_WORDS, PROJECTS } from './words.ts';

const KB = 1e3;
const MB = 1e6;
const GB = 1e9;

const HEAVY: [string, string, number][] = [
  ['@swc/core-linux-x64-gnu', 'swc.linux-x64-gnu.node', 112 * MB],
  ['esbuild', 'bin/esbuild', 9.4 * MB],
  ['typescript', 'lib/typescript.js', 9.1 * MB],
  ['electron', 'dist/electron', 172 * MB],
  ['@playwright/browsers', 'chromium/chrome', 288 * MB],
  ['@next/swc-linux-x64-gnu', 'next-swc.node', 131 * MB],
  ['sharp', 'vendor/lib/libvips.so', 16 * MB],
];

/** A nested path of folders under `parent`, made as needed. */
function dirs(k: Kit, parent: DiskNode, path: string): DiskNode {
  let n = parent;
  for (const part of path.split('/')) n = n.children?.find((c) => c.name === part) ?? k.dir(n, part);
  return n;
}

function nodeModules(k: Kit, project: DiskNode, heavyCount: number): void {
  const nm = k.dir(project, 'node_modules');
  const word = k.deck(PACKAGE_WORDS);
  const heavy = new Set(k.deck(HEAVY.map((h) => h[0]))().length ? Array.from({ length: heavyCount }, () => k.pick(HEAVY)) : []);
  for (const [pkg, file, bytes] of heavy) {
    const d = dirs(k, nm, pkg);
    const sub = file.includes('/') ? dirs(k, d, file.slice(0, file.lastIndexOf('/'))) : d;
    k.file(sub, file.slice(file.lastIndexOf('/') + 1), Math.round(bytes * (0.9 + k.int(0, 20) / 100)));
    k.file(d, 'package.json', k.size(2 * KB, 0.5, 400, 8 * KB));
  }
  for (let p = k.int(15, 19); p > 0; p--) {
    const scoped = k.chance(0.3);
    const name = `${word()}-${k.pick(PACKAGE_KINDS)}`;
    const d = dirs(k, nm, scoped ? `@${k.pick(PACKAGE_WORDS)}/${name}` : name);
    k.file(d, 'package.json', k.size(2.2 * KB, 0.5, 500, 9 * KB));
    k.file(d, 'README.md', k.size(5 * KB, 0.9, 400, 40 * KB));
    k.file(d, 'LICENSE', k.size(1.1 * KB, 0.1, 900, 1.3 * KB));
    for (const folder of ['dist/esm', 'dist/cjs', 'lib/internal']) {
      if (!k.chance(0.65)) continue;
      const sub = dirs(k, d, folder);
      for (let f = k.int(1, 3); f > 0; f--) {
        const stem = k.pick(['index', 'core', 'parse', 'util', 'emit', 'plugin', 'types']);
        k.file(sub, `${stem}.${k.pick(['js', 'js', 'mjs', 'cjs'])}`, k.size(14 * KB, 1.2, 300, 1.4 * MB));
        if (k.chance(0.5)) k.file(sub, `${stem}.d.ts`, k.size(3 * KB, 1, 120, 90 * KB));
        if (k.chance(0.3)) k.file(sub, `${stem}.js.map`, k.size(30 * KB, 1.2, 800, 2 * MB));
      }
    }
  }
}

export function buildProjects(k: Kit, root: DiskNode): void {
  const top = k.dir(root, 'Projects');
  PROJECTS.forEach((name, i) => {
    const p = k.dir(top, name);
    nodeModules(k, p, i === 0 ? 3 : i < 3 ? 2 : 1);
    const src = k.dir(p, 'src');
    for (const part of ['components', 'routes', 'lib', 'styles']) {
      const d = k.dir(src, part);
      for (let n = k.int(4, 9); n > 0; n--) k.file(d, `${k.pick(PACKAGE_WORDS)}-${k.int(1, 99)}.${part === 'styles' ? 'css' : k.pick(['ts', 'tsx', 'ts'])}`, k.size(4.5 * KB, 0.8, 300, 60 * KB));
    }
    const dist = k.dir(p, 'dist');
    for (let n = k.int(8, 14); n > 0; n--) k.file(dist, `chunk-${k.hex(6)}.js`, k.size(80 * KB, 1, 3 * KB, 1.6 * MB));
    for (const f of ['package.json', 'tsconfig.json', 'README.md', 'pnpm-lock.yaml']) k.file(p, f, k.size(8 * KB, 1.1, 600, 400 * KB));
    const pack = dirs(k, p, '.git/objects/pack');
    k.file(pack, `pack-${k.hex(12)}.pack`, k.size(160 * MB, 0.9, 20 * MB, 700 * MB));
    for (let n = k.int(6, 12); n > 0; n--) k.file(dirs(k, p, `.git/objects/${k.hex(2)}`), k.hex(10), k.size(3 * KB, 1, 150, 90 * KB));
    if (i === 1 || i === 3) {
      const data = k.dir(p, 'data');
      for (let n = 0; n < 4; n++) k.file(data, `export-${2021 + n}.csv`, k.size(0.7 * GB, 0.6, 0.2 * GB, 2.4 * GB));
    }
  });
}

export function buildCache(k: Kit, root: DiskNode): void {
  const cache = k.dir(root, '.cache');
  const models = dirs(k, cache, 'huggingface/hub');
  for (const model of MODELS) {
    const snap = dirs(k, models, `models--${model}/snapshots/${k.hex(10)}`);
    for (let s = 1; s <= k.int(2, 4); s++) k.file(snap, `model-0000${s}.safetensors`, k.size(1.9 * GB, 0.25, 0.9 * GB, 2.8 * GB));
    k.file(snap, 'config.json', 1 * KB + k.int(0, 900));
  }
  const wheels = dirs(k, cache, 'pip/wheels');
  for (let n = 0; n < 24; n++) k.file(wheels, `${k.pick(PACKAGE_WORDS)}_${k.pick(PACKAGE_KINDS)}-${k.int(0, 4)}.${k.int(0, 20)}-py3-none-any.whl`, k.size(1.2 * MB, 1.3, 20 * KB, 80 * MB));
  const yarn = dirs(k, cache, 'yarn/v6');
  for (let n = 0; n < 50; n++) k.file(yarn, `npm-${k.pick(PACKAGE_WORDS)}-${k.hex(8)}.tgz`, k.size(0.4 * MB, 1.1, 8 * KB, 14 * MB));
  const thumbs = dirs(k, cache, 'thumbnails/large');
  for (let n = 0; n < 60; n++) k.file(thumbs, `${k.hex(16)}.png`, k.size(70 * KB, 0.5, 20 * KB, 260 * KB));
}

export function buildLibrary(k: Kit, root: DiskNode): void {
  const lib = k.dir(root, 'Library');
  const support = k.dir(lib, 'Application Support');
  const docker = dirs(k, lib, 'Containers/docker/Data/vms/0');
  k.file(docker, 'Docker.qcow2', Math.round(k.size(58 * GB, 0.04, 54 * GB, 62 * GB)));
  const mail = dirs(k, support, 'Mail/V10/Accounts');
  for (const acct of ['personal', 'work']) {
    const msgs = dirs(k, mail, `${acct}/Messages`);
    for (let n = 0; n < 45; n++) k.file(msgs, `${10000 + n * 3 + k.int(0, 2)}.emlx`, k.size(36 * KB, 1.1, 2 * KB, 4 * MB));
    const att = dirs(k, mail, `${acct}/Attachments`);
    for (let n = 0; n < 18; n++) k.file(att, `${k.pick(PACKAGE_WORDS)}-${k.int(1, 99)}.${k.pick(['pdf', 'zip', 'jpg', 'pptx'])}`, k.size(4 * MB, 1.1, 0.2 * MB, 90 * MB));
  }
  for (const app of APPS.slice(0, 5)) {
    const c = dirs(k, support, `${app}/Cache/Cache_Data`);
    for (let n = 0; n < 28; n++) k.file(c, `f_${k.hex(6)}.cache`, k.size(app === 'Spotify' ? 6 * MB : 0.2 * MB, 1.1, 4 * KB, app === 'Spotify' ? 30 * MB : 8 * MB));
    k.file(dirs(k, support, app), 'state.sqlite', k.size(app === 'Slack' ? 1.4 * GB : 90 * MB, 0.5, 5 * MB, 2.5 * GB));
  }
  const logs = k.dir(lib, 'Logs');
  for (let n = 0; n < 30; n++) k.file(logs, `${k.pick(APPS)}-${k.hex(4)}.log`, k.size(0.4 * MB, 1.6, 4 * KB, 90 * MB));
  const prefs = k.dir(lib, 'Preferences');
  for (let n = 0; n < 40; n++) k.file(prefs, `com.${k.pick(PACKAGE_WORDS)}.${k.pick(PACKAGE_WORDS)}.plist`, k.size(9 * KB, 1, 400, 200 * KB));
}
