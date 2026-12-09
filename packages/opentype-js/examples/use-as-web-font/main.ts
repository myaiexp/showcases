// A crafted font saved with toArrayBuffer, added to document.fonts through FontFace, and used by plain HTML text
import type { Mount } from '@/types.ts';
import { makeSampleFont } from '../../shared/sample-font.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['WEB FONT', 'MADE IN CODE', 'NO FILE', 'HELLO 123'];
let faceId = 0;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'This HTML text is ordinary DOM. The browser draws it with the font bytes opentype.js just wrote.' });

  const font = makeSampleFont();
  // Bytes in, FontFace out: the browser parses what toArrayBuffer wrote.
  const family = `otjs-use-as-web-font-${++faceId}`;
  const face = new FontFace(family, font.toArrayBuffer());
  await face.load();
  document.fonts.add(face);
  stage.onDispose(() => document.fonts.delete(face));

  const box = document.createElement('div');
  box.style.cssText = `position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
    font-family:'${family}',monospace;color:${INK};text-align:center;padding:0 16px`;
  const big = document.createElement('div');
  big.style.cssText = `font-size:${stage.preview ? 44 : 84}px;line-height:1.1;outline:none;max-width:100%;word-break:break-word`;
  big.textContent = WORDS[0]!;
  const note = document.createElement('div');
  note.style.cssText = `font:${stage.preview ? 11 : 13}px ui-monospace,monospace;color:${GUIDE}`;
  note.textContent = `font-family: ${family}`;
  const plain = document.createElement('div');
  plain.style.cssText = `font:${stage.preview ? 12 : 16}px system-ui,sans-serif;color:${ACCENT}`;
  box.append(big, note, plain);
  stage.pane.append(box);

  function show(text: string) {
    big.textContent = text;
    plain.textContent = `${document.fonts.check(`16px '${family}'`) ? 'loaded' : 'not loaded'} · ${[...text].length} characters`;
  }
  show(big.textContent);

  if (stage.preview) {
    let n = 0;
    stage.every(1400, () => show(WORDS[++n % WORDS.length]!));
  } else {
    // Editable: the browser relays every keystroke, and uppercases it for this caps-only font.
    big.contentEditable = 'plaintext-only';
    big.style.textTransform = 'uppercase';
    big.style.cursor = 'text';
    big.addEventListener('input', () => show(big.textContent ?? ''), { signal: stage.signal });
    stage.say('Click the big text and type. Letters and digits exist; anything else has no glyph.');
  }
  return stage.dispose;
};

export default mount;
