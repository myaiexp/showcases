// Code Studio: blocks to five languages live, and a run that lights each block
import * as Blockly from 'blockly';
import { dartGenerator } from 'blockly/dart';
import { javascriptGenerator } from 'blockly/javascript';
import { luaGenerator } from 'blockly/lua';
import { phpGenerator } from 'blockly/php';
import { pythonGenerator } from 'blockly/python';
import Interpreter from 'js-interpreter';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, toolbox } from './program.ts';

const LANGUAGES = {
  JavaScript: javascriptGenerator,
  Python: pythonGenerator,
  Lua: luaGenerator,
  Dart: dartGenerator,
  PHP: phpGenerator,
};
type Language = keyof typeof LANGUAGES;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 560, hint: 'Edit the program: the code follows every change. Run steps through it block by block.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox,
      renderer: 'zelos',
      trashcan: true,
      zoom: { controls: true, wheel: true, startScale: stage.preview ? 0.8 : 0.9 },
      grid: { spacing: 24, length: 2, colour: '#333', snap: true },
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  const code = stage.code('JavaScript', stage.preview ? 250 : 340);
  const output = stage.code('Output');
  let language: Language = 'JavaScript';

  // Continuous updates: regenerate on every change that alters the program (docs: "Generate and run code").
  const supportedEvents = new Set<string>([
    Blockly.Events.BLOCK_CHANGE,
    Blockly.Events.BLOCK_CREATE,
    Blockly.Events.BLOCK_DELETE,
    Blockly.Events.BLOCK_MOVE,
  ]);
  function updateCode(event?: Blockly.Events.Abstract) {
    if (event && (workspace.isDragging() || !supportedEvents.has(event.type))) return;
    code.textContent = LANGUAGES[language].workspaceToCode(workspace);
    code.previousElementSibling!.textContent = language;
  }
  workspace.addChangeListener(updateCode);
  updateCode();

  // Running: generate JavaScript with a highlightBlock() call before every statement and hand
  // it to JS-Interpreter, a sandbox. STATEMENT_PREFIX belongs to the page-wide generator, so it
  // is set only for this one synchronous call.
  function runnable(): string {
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
    output.textContent = '';
    interpreter = new Interpreter(runnable(), (it, globalObject) => {
      it.setProperty(globalObject, 'alert', it.createNativeFunction((text: string) => {
        output.textContent += `${text}\n`;
        output.scrollTop = output.scrollHeight;
      }));
      it.setProperty(globalObject, 'highlightBlock', it.createNativeFunction((id: string) => {
        workspace.highlightBlock(id);
        paused = true;
      }));
    });
    interpreter.REGEXP_MODE = 1;
  }
  /** Steps until the next highlightBlock() call: one block per tick. */
  function tick(): boolean {
    if (!interpreter) return false;
    paused = false;
    let more = true;
    while (more && !paused) more = interpreter.step();
    if (!more) {
      interpreter = null;
      workspace.highlightBlock(null);
    }
    return more;
  }

  if (stage.preview) {
    // Cards cycle the languages and keep a run going.
    const names = Object.keys(LANGUAGES) as Language[];
    stage.every(2400, (i) => {
      language = names[(i + 1) % names.length]!;
      updateCode();
    });
    start();
    stage.every(260, () => {
      if (!tick()) stage.after(900, start);
    });
  } else {
    stage.select('Language', {
      options: (Object.keys(LANGUAGES) as Language[]).map((l) => ({ label: l, value: l })),
      value: language,
      onChange: (l) => {
        language = l;
        updateCode();
      },
    });
    let stop: (() => void) | null = null;
    stage.button('Run', {
      onClick: () => {
        stop?.();
        start();
        stop = stage.every(220, () => {
          if (!tick()) stop?.();
        });
      },
    });
    stage.button('Run instantly', {
      onClick: () => {
        stop?.();
        start();
        while (tick());
      },
    });
  }

  return stage.dispose;
}
