// DataManager bulk operations: query(regex), merge(obj, overwrite), freeze, pop(key), getAll(), count
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Store extends Phaser.Scene {
    private table!: Phaser.GameObjects.Text;
    private result!: Phaser.GameObjects.Text;
    create() {
      this.table = this.add.text(40, 40, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#7dd3fc', lineSpacing: 6 });
      this.result = this.add.text(400, 420, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#ffd166', align: 'center' }).setOrigin(0.5, 0);
      const show = (what: string, out: string) => this.result.setText(`${what}\n${out}`);
      const reset = () => {
        this.data.reset();
        this.data.set({ enemy_1_hp: 50, enemy_2_hp: 80, player_hp: 100 });
      };
      reset();

      const steps: [string, () => void][] = [
        ['query(/^enemy_/)', () => show('data.query(/^enemy_/)', JSON.stringify(this.data.query(/^enemy_/)))],
        ['merge({ player_hp: 1, armor: 5 }, false)', () => {
          this.data.merge({ player_hp: 1, armor: 5 }, false);
          show('merge(…, false): existing keys kept', `player_hp ${this.data.get('player_hp')}, armor ${this.data.get('armor')}`);
        }],
        ['freeze = true; set(player_hp, 0)', () => {
          this.data.freeze = true;
          this.data.set('player_hp', 0);
          show('frozen: the write was ignored', `player_hp ${this.data.get('player_hp')}`);
        }],
        ['freeze = false; set(player_hp, 0)', () => {
          this.data.freeze = false;
          this.data.set('player_hp', 0);
          show('unfrozen: the write took effect', `player_hp ${this.data.get('player_hp')}`);
        }],
        ['pop("armor")', () => show('data.pop("armor") reads and removes it', `got ${this.data.pop('armor')}`)],
        ['remove(["enemy_1_hp"])', () => {
          this.data.remove(['enemy_1_hp']);
          show('data.remove([...]) then count', `count ${this.data.count}`);
        }],
        ['reset and refill', () => {
          reset();
          show('data.reset(); data.set({…})', `count ${this.data.count}`);
        }],
      ];
      let i = 0;
      const refresh = () => this.table.setText(Object.entries(this.data.getAll()).map(([k, v]) => `${k.padEnd(11)} ${v}`).join('\n') + `\n\ncount ${this.data.count}${this.data.freeze ? '   FROZEN' : ''}`);
      refresh();
      this.time.addEvent({
        delay: 1800,
        loop: true,
        startAt: 1000,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          refresh();
          stage.say(`this.data.${name}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Store }));
  stage.say('DataManager: query, merge, freeze, pop, remove, reset');
  return stage.dispose;
};

export default mount;
