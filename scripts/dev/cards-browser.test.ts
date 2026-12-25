// The snapshot's browser: found on this machine, renders WebGL unless told otherwise, and explains a failed start
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { browserFlags, findBrowser, launchBrowser, noWebglMessage, SOFTWARE_WEBGL } from './cards-browser.ts';

it('gives Chrome software WebGL when the caller set no flags', () => {
  expect(browserFlags({})).toEqual(SOFTWARE_WEBGL);
  expect(browserFlags({ CARDS_CHROME_ARGS: '' })).toEqual(SOFTWARE_WEBGL);
});

it('leaves the caller’s own flags alone, for a machine with a GPU', () => {
  expect(browserFlags({ CARDS_CHROME_ARGS: '--use-angle=gl  --foo' })).toEqual(['--use-angle=gl', '--foo']);
});

it('says which flags left the browser without WebGL', () => {
  expect(noWebglMessage({ CARDS_CHROME_ARGS: '--disable-gpu' })).toMatch(/no WebGL.*--disable-gpu/);
});

describe('findBrowser', () => {
  const none = { onPath: () => false, sandboxed: () => [] };

  it('takes the one named, before any other', () => {
    expect(findBrowser({ CARDS_CHROME: '/opt/chrome' }, { onPath: () => true, sandboxed: () => ['/c/linux-150.0/chrome'] })).toBe('/opt/chrome');
  });

  it('prefers the newest Chrome that may build its sandbox to one on PATH', () => {
    const sandboxed = () => ['/c/linux-99.0.1/chrome', '/c/linux-150.0.2/chrome', '/c/linux-150.0.10/chrome'];
    expect(findBrowser({}, { onPath: () => true, sandboxed })).toBe('/c/linux-150.0.10/chrome');
  });

  it('else takes the first Chrome on PATH', () => {
    const onPath = (name: string) => name === 'chromium' || name === 'google-chrome';
    expect(findBrowser({}, { ...none, onPath })).toBe('google-chrome');
    expect(findBrowser({}, none)).toBeNull();
  });
});

/** Stands in for Chrome: node running `script`, with Chrome's arguments after it. */
const stub = (script: string): string[] => [process.execPath, '-e', script, '--'];

it('reads the address Chrome prints, passes the flags, and removes the profile on close', async () => {
  const browser = await launchBrowser(
    stub(`console.error('noise'); console.error('DevTools listening on ws://127.0.0.1:9/' + encodeURIComponent(process.argv.slice(1).join(' '))); setInterval(() => {}, 1000)`),
    ['--my-flag'],
  );
  const args = decodeURIComponent(browser.url);
  expect(args).toMatch(/^ws:\/\/127\.0\.0\.1:9\//);
  expect(args).toContain('--remote-debugging-port=0');
  expect(args).toContain('--my-flag');
  expect(args).toContain('--password-store=basic');
  const profile = /--user-data-dir=(\S+)/.exec(args)![1]!;
  expect(existsSync(profile)).toBe(true);
  await browser.close();
  expect(existsSync(profile)).toBe(false);
});

it('rejects with what Chrome said when it exits before listening', async () => {
  await expect(launchBrowser(stub(`console.error('missing libfoo.so'); process.exit(3)`), [])).rejects.toThrow(/missing libfoo\.so/);
});

it('rejects when the browser cannot be started at all', async () => {
  await expect(launchBrowser(['/nonexistent/chrome'], [])).rejects.toThrow(/ENOENT/);
});
