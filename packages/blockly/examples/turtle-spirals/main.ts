// Turtle Spirals: custom turtle blocks, run step by step, draw on a canvas
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import Interpreter from 'js-interpreter';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, toolbox } from './blocks.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 560, hint: 'Change the turn angle or the loop, then Draw. The block that is running lights up.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox,
      renderer: 'zelos',
      zoom: { startScale: 0.85 },
      trashcan: true,
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  // The drawing surface the turtle API paints on.
  const size = stage.preview ? 360 : 400;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * 2;
  canvas.style.width = canvas.style.height = `${size}px`;
  stage.aside(size + 20).append(canvas);
  const g = canvas.getContext('2d')!;

  let x = 0;
  let y = 0;
  let heading = 0;
  function reset() {
    g.fillStyle = '#0b0d12';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.lineCap = 'round';
    g.strokeStyle = '#ffcc33';
    g.lineWidth = 4;
    x = y = canvas.width / 2;
    heading = -90;
  }

  // Each statement gets a highlightBlock() call first, so a run can pause on every block. The
  // prefix lives on the page-wide generator, so it is set only for this synchronous call.
  function generate(): string {
    javascriptGenerator.STATEMENT_PREFIX = 'highlightBlock(%1);\n';
    try {
      return javascriptGenerator.workspaceToCode(workspace);
    } finally {
      javascriptGenerator.STATEMENT_PREFIX = null;
    }
  }

  let interpreter: Interpreter | null = null;
  let paused = false;
  function start() {
    reset();
    interpreter = new Interpreter(generate(), (it, globalObject) => {
      const api = (name: string, fn: (...args: never[]) => unknown) =>
        it.setProperty(globalObject, name, it.createNativeFunction(fn));
      api('forward', (d: number) => {
        const r = (heading * Math.PI) / 180;
        g.beginPath();
        g.moveTo(x, y);
        x += Math.cos(r) * d * 2;
        y += Math.sin(r) * d * 2;
        g.lineTo(x, y);
        g.stroke();
      });
      api('turn', (a: number) => {
        heading += a;
      });
      api('penColour', (c: string) => {
        g.strokeStyle = c;
      });
      api('penHue', (h: number) => {
        g.strokeStyle = `hsl(${h % 360} 90% 60%)`;
      });
      api('penWidth', (w: number) => {
        g.lineWidth = w * 2;
      });
      api('highlightBlock', (id: string) => {
        workspace.highlightBlock(id);
        paused = true;
      });
    });
    interpreter.REGEXP_MODE = 1;
  }

  /** Runs `blocks` blocks' worth of steps; false when the program has finished. */
  function advance(blocks: number): boolean {
    for (let n = 0; n < blocks && interpreter; n++) {
      paused = false;
      let more = true;
      while (more && !paused) more = interpreter.step();
      if (!more) {
        interpreter = null;
        workspace.highlightBlock(null);
      }
    }
    return interpreter !== null;
  }

  let speed = stage.preview ? 6 : 3;
  let rest = 0;
  stage.frame(() => {
    if (interpreter) advance(speed);
    else if (stage.preview && --rest <= 0) start();
  });

  if (stage.preview) {
    // Cards retune the turn angle between runs: the shadow block's field changes in place.
    const angles = [91, 121, 89, 144, 61];
    let k = 0;
    const next = () => {
      k = (k + 1) % angles.length;
      workspace.getBlockById('angle')?.setFieldValue(angles[k], 'NUM');
    };
    stage.every(9000, () => {
      next();
      interpreter = null;
      rest = 1;
    });
    start();
  } else {
    stage.button('Draw', { onClick: start });
    stage.button('Clear', {
      onClick: () => {
        interpreter = null;
        workspace.highlightBlock(null);
        reset();
      },
    });
    stage.slider('Blocks per frame', { min: 1, max: 40, step: 1, value: speed, onInput: (v) => (speed = v) });
    stage.select('Turn angle', {
      options: [91, 121, 89, 144, 61, 90].map((a) => ({ label: `${a}°`, value: a })),
      value: 91,
      onChange: (a) => {
        workspace.getBlockById('angle')?.setFieldValue(a, 'NUM');
        start();
      },
    });
    start();
  }

  return stage.dispose;
}
