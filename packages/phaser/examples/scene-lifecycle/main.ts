// Scene lifecycle: init(data), preload(), create(data), update() and scene.restart()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A 1 x 1 PNG as a data: URL, so preload() has a real file to load without fetching anything.
const DOT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Steps extends Phaser.Scene {
    private lines: string[] = [];
    private frames = 0;
    private runs = 0;
    private out!: Phaser.GameObjects.Text;

    constructor() {
      super('Steps');
    }
    // init() runs on every start, so per-run state is reset here and not in the constructor.
    init() {
      this.runs++;
      this.frames = 0;
      this.lines = [`1  init()            run #${this.runs}`];
    }
    preload() {
      this.lines.push('2  preload()');
      this.load.image('dot', DOT);
      this.load.once('complete', () => this.lines.push('   loader complete'));
    }
    create() {
      this.lines.push('3  create()          dot: ' + this.textures.exists('dot'));
      this.out = this.add.text(50, 70, '', { fontFamily: 'ui-monospace, monospace', fontSize: '32px', color: '#e6e9ef', lineSpacing: 18 });
      this.time.delayedCall(3600, () => this.scene.restart());
    }
    override update() {
      this.frames++;
      this.out.setText([...this.lines, `4  update()          x${this.frames}`].join('\n'));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Steps }));
  stage.say('init -> preload -> create -> update, then scene.restart() after 3.6 s');
  return stage.dispose;
};

export default mount;
