// The quick start's Web Components tab: register a bundle and <tegaki-renderer>, then use the tag
import { registerTegakiElement, TegakiEngine } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Register the font bundle so the element can find it by name, then the custom element.
TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '48px' : '96px';

  // The same markup as the docs' <tegaki-renderer font="Caveat" text="Hello World" loop>.
  const writer = document.createElement('tegaki-renderer');
  writer.setAttribute('font', 'Caveat');
  writer.setAttribute('text', 'Hello World');
  writer.setAttribute('loop', '');
  pane.append(writer);

  stage.say('<tegaki-renderer font="Caveat" text="Hello World" loop>');
  return stage.dispose;
};

export default mount;
