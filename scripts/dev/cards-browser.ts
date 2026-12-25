// The headless Chrome cards-snapshot.ts drives: finding, starting and stopping it
import { spawn } from 'node:child_process';
import { globSync, mkdtempSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const ARGS = 'CARDS_CHROME_ARGS';

/** Renders WebGL on the CPU. Headless Chrome creates no WebGL context without these. */
export const SOFTWARE_WEBGL: readonly string[] = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'];

/** Tried on PATH in this order: the shell is Chrome without its interface, so it is the lightest. */
const NAMES = ['chrome-headless-shell', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];

const START_TIMEOUT_MS = 60_000;

type Env = Record<string, string | undefined>;

export function browserFlags(env: Env): readonly string[] {
  const own = env[ARGS]?.split(/\s+/).filter(Boolean) ?? [];
  return own.length > 0 ? own : SOFTWARE_WEBGL;
}

/**
 * The Chrome that caxi's setup installs. Ubuntu's AppArmor stops a program without a profile from
 * building Chrome's sandbox, and Chrome then refuses to start; that setup gives this path a profile.
 */
export const sandboxedChromes = (): string[] => globSync(join(homedir(), '.cache/caxi-chrome/chrome/linux-*/chrome-linux64/chrome'));

export interface Installed {
  onPath(name: string): boolean;
  sandboxed(): string[];
}

/** CARDS_CHROME, else caxi's newest Chrome, else the first one on PATH; null when there is none. */
export function findBrowser(env: Env, { onPath, sandboxed }: Installed): string | null {
  const newest = sandboxed().sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
  return env['CARDS_CHROME'] || (newest ?? NAMES.find(onPath) ?? null);
}

/** Asked of the browser itself, because each library words a missing context its own way, and some only fail later on a null. */
export const WEBGL_PROBE = "document.createElement('canvas').getContext('webgl2') !== null";

/**
 * Without WebGL every WebGL card throws, before and after alike, so the two snapshots compare
 * clean having tested nothing (idea #9250). The run stops instead.
 */
export const noWebglMessage = (env: Env): string =>
  `the browser has no WebGL, so WebGL cards would fail in every snapshot alike. Its Chrome flags (${ARGS}): ${browserFlags(env).join(' ')}`;

export interface Browser {
  /** The WebSocket address its DevTools listen on. */
  url: string;
  close(): Promise<void>;
}

/** Starts `command` (Chrome, or a wrapper that execs it) headless with a throwaway profile. */
export async function launchBrowser(command: readonly string[], flags: readonly string[]): Promise<Browser> {
  const profile = mkdtempSync(join(tmpdir(), 'cards-chrome-'));
  const [bin, ...args] = command;
  const child = spawn(
    bin!,
    [
      ...args,
      '--headless',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      // Else the first page waits 25 s for a desktop keyring that no session here has.
      '--password-store=basic',
      '--window-size=1440,820',
      ...flags,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const exited = new Promise<void>((resolve) => {
    child.once('exit', () => resolve());
    child.once('error', () => resolve());
  });
  const close = async (): Promise<void> => {
    child.kill();
    const force = setTimeout(() => child.kill('SIGKILL'), 5000);
    await exited;
    clearTimeout(force);
    // Chrome's helper processes can write to the profile for a moment after it exits.
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };

  let said = '';
  try {
    const url = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`the browser did not start in ${START_TIMEOUT_MS / 1000}s: ${said.trim()}`)), START_TIMEOUT_MS);
      const settle = (act: () => void): void => {
        clearTimeout(timer);
        act();
      };
      // Read for as long as Chrome runs: a full pipe would block it.
      child.stderr.on('data', (chunk: Buffer) => {
        said = (said + chunk.toString()).slice(-4000);
        const address = /DevTools listening on (ws:\S+)\s/.exec(said)?.[1];
        if (address) settle(() => resolve(address));
      });
      child.once('error', (err) => settle(() => reject(err)));
      // 'close' comes after the last output, which says why it exited.
      child.once('close', (code) => settle(() => reject(new Error(`the browser exited (${code}) before it listened: ${said.trim()}`))));
    });
    return { url, close };
  } catch (err) {
    await close();
    throw err;
  }
}
