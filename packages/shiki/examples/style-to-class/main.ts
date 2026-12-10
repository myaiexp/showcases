// transformerStyleToClass: inline styles become classes, getCSS() hands back the rules to put in a stylesheet
import { codeToHtml } from 'shiki';
import { transformerStyleToClass } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const user = { name: 'Ada', age: 36 }
function greet(u) {
  return \`Hi \${u.name}\`
}
console.log(greet(user))`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const frame = stage.pane('sc-frame');
  const out = stage.pane('sc-out');
  const toClass = transformerStyleToClass({ classPrefix: '__shiki_' });
  let dark = true;
  let ticket = 0;
  // The rules are added as a stylesheet inside the stage, and go away with it.
  const sheet = document.createElement('style');
  stage.root.append(sheet);
  const paint = async () => {
    const mine = ++ticket;
    toClass.clearRegistry();
    const html = await codeToHtml(code, {
      lang: 'js',
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      defaultColor: false,
      transformers: [toClass],
    });
    if (stage.disposed || mine !== ticket) return;
    sheet.textContent = toClass.getCSS();
    frame.classList.toggle('sc-dark', dark);
    frame.classList.toggle('sc-light', !dark);
    stage.show(frame, html);
    const classes = toClass.getClassRegistry().size;
    out.textContent = `${classes} classes, ${toClass.getCSS().length} bytes of CSS, ${html.includes('style=') ? 'inline styles left' : 'no style attributes in the HTML'}\n${toClass.getCSS().split('}')[0]}}`;
    stage.say(`The page picks ${dark ? 'dark' : 'light'}: the same classes, switched by one CSS variable.`);
  };
  const t = stage.toggle('Dark', { checked: dark, onChange: (v) => { dark = v; void paint(); } });
  void paint();
  stage.every(stage.preview ? 1800 : 2600, () => { dark = !dark; t?.set(dark); void paint(); });
  return stage.dispose;
};

export default mount;
