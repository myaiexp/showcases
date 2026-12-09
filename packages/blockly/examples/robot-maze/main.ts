// Robot Maze: maze blocks run one at a time while a robot walks the maze
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import Interpreter from 'js-interpreter';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, toolbox } from './blocks.ts';
import { canMove, drawMaze, E, HEADINGS, makeMaze, step, type Maze } from './maze.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    height: 540,
    hint: 'Rearrange the blocks and Run: the robot follows them, one lit block at a time. Can you beat the right-hand rule?',
  });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      // Cards have no pointer input, so they leave the toolbox out and show the program.
      toolbox: stage.preview ? undefined : toolbox,
      renderer: 'zelos',
      zoom: { startScale: stage.preview ? 0.9 : 0.8 },
      trashcan: true,
      // Only one program loop: the student builds inside it.
      maxInstances: { robot_maze_until_goal: 1 },
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  const size = stage.preview ? 280 : 420;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * 2;
  canvas.style.width = canvas.style.height = `${size}px`;
  stage.aside(size + 20).append(canvas);
  const g = canvas.getContext('2d')!;

  let seed = 7;
  let maze: Maze = makeMaze(1, 1, seed);
  const robot = { x: 0, y: 0, d: E };
  let trail: [number, number][] = [];
  const draw = () => drawMaze(g, maze, robot, trail);

  // The program gets a highlightBlock() before each statement and a step budget in each loop.
  // Both settings belong to the page-wide generator, so they are set for this call only.
  function generate(): string {
    javascriptGenerator.STATEMENT_PREFIX = 'highlightBlock(%1);\n';
    javascriptGenerator.INFINITE_LOOP_TRAP = 'if (--LoopTrap == 0) throw "The robot is going round in circles.";\n';
    try {
      return `var LoopTrap = 400;\n${javascriptGenerator.workspaceToCode(workspace)}`;
    } finally {
      javascriptGenerator.STATEMENT_PREFIX = null;
      javascriptGenerator.INFINITE_LOOP_TRAP = null;
    }
  }

  let interpreter: Interpreter | null = null;
  let paused = false;
  function start() {
    maze = makeMaze(stage.preview ? 8 : 10, stage.preview ? 8 : 10, seed);
    Object.assign(robot, { x: 0, y: 0, d: E });
    trail = [[0, 0]];
    stage.say('');
    draw();
    const turnTo = (dir: string) => HEADINGS[(HEADINGS.indexOf(robot.d) + (dir === 'LEFT' ? 3 : dir === 'RIGHT' ? 1 : 0)) % 4]!;
    interpreter = new Interpreter(generate(), (it, globalObject) => {
      const api = (name: string, fn: (...args: never[]) => unknown) =>
        it.setProperty(globalObject, name, it.createNativeFunction(fn));
      api('moveForward', () => {
        if (!canMove(maze, robot.x, robot.y, robot.d)) {
          finish('Bump! There is a wall in the way.');
          return;
        }
        [robot.x, robot.y] = step(robot.x, robot.y, robot.d);
        trail.push([robot.x, robot.y]);
      });
      api('turn', (dir: string) => {
        robot.d = turnTo(dir);
      });
      api('isPath', (dir: string) => canMove(maze, robot.x, robot.y, turnTo(dir)));
      api('notDone', () => robot.x !== maze.goal[0] || robot.y !== maze.goal[1]);
      api('highlightBlock', (id: string) => {
        workspace.highlightBlock(id);
        paused = true;
      });
    });
    interpreter.REGEXP_MODE = 1;
  }

  function finish(message: string) {
    interpreter = null;
    workspace.highlightBlock(null);
    stage.say(message);
    draw();
  }

  /** Runs to the next highlighted block, so each tick is one block. */
  function tick() {
    if (!interpreter) return;
    paused = false;
    let more = true;
    try {
      while (more && !paused && interpreter) more = interpreter.step();
    } catch (err) {
      finish(String(err).replace(/^Error: /, ''));
      return;
    }
    if (!interpreter) return;
    draw();
    if (!more) finish(robot.x === maze.goal[0] && robot.y === maze.goal[1] ? `Goal! ${trail.length - 1} moves.` : 'The program ended before the goal.');
  }

  let stopRun: (() => void) | null = null;
  function run(ms: number) {
    stopRun?.();
    start();
    stopRun = stage.every(ms, () => {
      tick();
      if (!interpreter) stopRun?.();
    });
  }

  if (stage.preview) {
    // Cards solve a new maze each time the robot arrives.
    stage.every(90, () => {
      if (interpreter) tick();
      else {
        seed++;
        start();
      }
    });
    start();
  } else {
    let speed = 160;
    stage.button('Run', { onClick: () => run(speed) });
    stage.button('Step', {
      onClick: () => {
        stopRun?.();
        if (!interpreter) start();
        tick();
      },
    });
    stage.button('New maze', {
      onClick: () => {
        stopRun?.();
        seed++;
        start();
      },
    });
    stage.slider('Delay (ms)', { min: 20, max: 600, step: 20, value: speed, onInput: (v) => (speed = v) });
    start();
  }

  return stage.dispose;
}
