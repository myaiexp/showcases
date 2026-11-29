// Sign-up celebration: two corner cannons, then await both finished promises
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Enter an address and sign up.' });
  const form = document.createElement('form');
  form.style.cssText = `display:flex;flex-direction:column;gap:10px;padding:${stage.preview ? 12 : 22}px;border-radius:10px;
    background:var(--bg-surface);width:${stage.preview ? 200 : 300}px`;
  const email = document.createElement('input');
  Object.assign(email, { type: 'email', required: true, placeholder: 'you@example.com' });
  const submit = stage.button('Sign up', form);
  submit.type = 'submit';
  form.prepend(email);
  const done = document.createElement('div');
  done.style.cssText = 'font-size:20px;font-weight:600;display:none';
  stage.scene.append(form, done);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    // Targets can be points in page coordinates: the pane's two bottom corners.
    const r = stage.frame.getBoundingClientRect();
    const y = r.bottom + scrollY - 6;
    const shared = { count: range(60, 80), spread: 22, startVelocity: range(900, 1300), size: range(7, 13) };
    const left = stage.own(confetti({ x: r.left + scrollX + 6, y }, { ...shared, canvas: stage.canvas, angle: 65 }));
    const right = stage.own(confetti({ x: r.right + scrollX - 6, y }, { ...shared, canvas: stage.canvas, angle: 115 }));

    form.style.display = 'none';
    done.style.display = 'block';
    done.textContent = `Welcome aboard, ${email.value.split('@')[0]}!`;

    // finished resolves once the last piece of each cannon is gone ('completed'), or with
    // 'stopped' if the example unmounts first and stops them.
    const results = await Promise.all([left.finished, right.finished]);
    if (stage.disposed) return;
    stage.say(`finished: ${results.join(', ')}`);
    done.style.display = 'none';
    form.style.display = 'flex';
    submit.disabled = false;
    email.value = '';
  });

  stage.demo(5200, () => {
    email.value = 'mira@example.com';
    stage.after(400, () => stage.press(submit));
  });
  return stage.dispose;
};

export default mount;
