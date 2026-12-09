// The Blockly media plugin serves only files inside blockly/media
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOCKLY_MEDIA_URL_DIR, blocklyMediaDir } from './blockly-media.ts';
import { resolveStaticPath } from './static-dir.ts';

describe('blockly media', () => {
  const root = blocklyMediaDir();
  const dir = { urlDir: BLOCKLY_MEDIA_URL_DIR };

  it('finds the files Blockly loads at run time', () => {
    for (const f of ['sprites.svg', 'handclosed.cur', 'handdelete.cur', 'delete-icon.svg', 'foldout-icon.svg', 'resize-handle.svg', 'click.mp3']) {
      expect(existsSync(join(root, f)), f).toBe(true);
    }
  });

  it('maps a served path to its file, dropping the query', () => {
    expect(resolveStaticPath(dir, root, '/blockly-media/sprites.svg?x=1')).toBe(join(root, 'sprites.svg'));
  });

  it('refuses other paths and climbs out of the root', () => {
    expect(resolveStaticPath(dir, root, '/blockly-media/../package.json')).toBeNull();
    expect(resolveStaticPath(dir, root, '/blockly-media/%2e%2e/package.json')).toBeNull();
    expect(resolveStaticPath(dir, root, '/src/main.ts')).toBeNull();
  });
});
