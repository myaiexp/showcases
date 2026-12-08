// Pricing plans: a monthly/yearly switch rolls every price and its suffix at once
import 'number-flow';
import 'number-flow/group';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// Yearly is twelve months at 20% off.
const PLANS = [
  { name: 'Starter', monthly: 9, yearly: 86.4 },
  { name: 'Team', monthly: 29, yearly: 278.4 },
  { name: 'Scale', monthly: 99, yearly: 950 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Yearly prices are for twelve months at 20% off.' });
  // One group around all the cards: every price changes in the same update.
  const plans = document.createElement('number-flow-group');
  plans.className = 'plans';
  plans.style.fontSize = stage.preview ? '9.5px' : '18px';
  stage.root.append(plans);

  const prices = PLANS.map((plan) => {
    const card = document.createElement('div');
    card.className = 'plan';
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = plan.name;

    const price = document.createElement('number-flow');
    price.className = 'price';
    // The docs' pricing format: whole dollars drop their cents ($9, $950), others keep them ($86.40).
    price.format = { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' };
    price.numberSuffix = '/mo';

    card.append(name, price);
    plans.append(card);
    price.update(plan.monthly);
    return { plan, price };
  });

  const badge = document.createElement('div');
  badge.className = 'badge';
  const saving = document.createElement('number-flow');
  saving.format = { style: 'percent' };
  saving.numberPrefix = 'save ';
  badge.append(saving);
  stage.root.append(badge);
  saving.update(0);

  const setYearly = (yearly: boolean) => {
    for (const { plan, price } of prices) {
      // The suffix changes with the value: the old one fades out as the new one fades in.
      price.numberSuffix = yearly ? '/yr' : '/mo';
      price.update(yearly ? plan.yearly : plan.monthly);
    }
    saving.update(yearly ? 0.2 : 0);
    badge.classList.toggle('on', yearly);
    stage.say(yearly ? 'Billed yearly: 20% off every plan' : 'Billed monthly');
  };
  setYearly(false);

  if (stage.preview) stage.every(2400, (i) => setYearly(i % 2 === 0));
  stage.toggle('Billed yearly', { checked: false, onChange: setYearly });

  return stage.dispose;
};

export default mount;
