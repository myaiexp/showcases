// Smart Home Rules: event hats compiled by a custom generator run a simulated house
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { rulesGenerator, theme, toolbox } from './blocks.ts';
import { drawHouse, isNight, ROOM_KEYS, type HouseState } from './house.ts';
import { program } from './program.ts';

type Action = { light?: string; level?: number; allOff?: true; heating?: number; ifNight?: Action[] };
type Rule = { id: string; when: 'motion' | 'clock'; room?: string; hour?: number; do: Action[] };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 560, hint: 'Edit the rules: the house follows them as the day goes by. A rule lights up when it fires.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      theme,
      // Cards have no pointer input, so they leave the toolbox out and show the rules.
      toolbox: stage.preview ? undefined : toolbox,
      zoom: { startScale: stage.preview ? 0.62 : 0.75 },
      trashcan: true,
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  const size = stage.preview ? 250 : 380;
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2 + 70;
  canvas.style.width = `${size}px`;
  stage.aside(size + 20).append(canvas);
  const json = stage.preview ? null : stage.code('Generated rules (JSON)', size + 20);
  const g = canvas.getContext('2d')!;

  // Compile: only the trigger blocks (hats) become rules; loose action blocks are ignored.
  let rules: Rule[] = [];
  function compile() {
    const hats = workspace.getTopBlocks(true).filter((b) => b.type.startsWith('smart_home_when_') && b.isEnabled());
    const code = `[\n${hats.map((b) => rulesGenerator.blockToCode(b)).join(',\n')}\n]`;
    rules = JSON.parse(code) as Rule[];
    if (json) json.textContent = JSON.stringify(rules, null, 1);
  }
  workspace.addChangeListener((e) => {
    if (!e.isUiEvent && !workspace.isDragging()) compile();
  });
  compile();

  const house: HouseState = { hour: 6, minute: 0, resident: 'BEDROOM', lights: {}, heating: 18 };
  function apply(actions: Action[]) {
    for (const a of actions) {
      if (a.light) house.lights[a.light] = a.level ?? 0;
      if (a.allOff) house.lights = {};
      if (a.heating !== undefined) house.heating = a.heating;
      if (a.ifNight && isNight(house)) apply(a.ifNight);
    }
  }
  function fire(match: (r: Rule) => boolean, why: string) {
    for (const rule of rules.filter(match)) {
      apply(rule.do);
      workspace.highlightBlock(rule.id);
      stage.log(`${String(house.hour).padStart(2, '0')}:${String(house.minute).padStart(2, '0')}  ${why}`);
    }
  }

  // Half an hour per tick; the resident sometimes walks to another room.
  let seed = 3;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  stage.every(stage.preview ? 600 : 900, () => {
    workspace.highlightBlock(null);
    house.minute += 30;
    if (house.minute === 60) {
      house.minute = 0;
      house.hour = (house.hour + 1) % 24;
      fire((r) => r.when === 'clock' && r.hour === house.hour, `clock reached ${house.hour}:00`);
    }
    if (rand() < 0.35) {
      const others = ROOM_KEYS.filter((k) => k !== house.resident);
      house.resident = others[Math.floor(rand() * others.length)]!;
      fire((r) => r.when === 'motion' && r.room === house.resident, `motion in ${house.resident.toLowerCase()}`);
    }
    drawHouse(g, house);
  });
  drawHouse(g, house);

  stage.button('Skip to 19:00', {
    onClick: () => {
      house.hour = 19;
      house.minute = 0;
    },
  });

  return stage.dispose;
}
