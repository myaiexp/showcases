// Cliff Runner: an Arcade Physics runner on a tilemap, followed by the camera, collecting coins
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { buildLevel, ROWS, TILE } from './level.ts';

const COLS = 140;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'It runs itself. Click the game, then use the arrow keys to take over (up jumps).',
  });

  class Run extends Phaser.Scene {
    player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
    layer!: Phaser.Tilemaps.TilemapLayer | Phaser.Tilemaps.TilemapGPULayer;
    cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    score = 0;
    scoreText!: Phaser.GameObjects.Text;

    create() {
      // Textures: a three-tile strip (grass, dirt, brick), the runner, a coin and distant hills.
      const g = this.add.graphics();
      g.fillStyle(0x6b4a2f).fillRect(0, 0, 96, 32);
      g.fillStyle(0x58c25a).fillRect(0, 0, 32, 9).fillStyle(0x3e9a45).fillRect(0, 9, 32, 3);
      g.fillStyle(0x7d5636).fillRect(36, 6, 6, 6).fillRect(52, 20, 8, 5);
      g.fillStyle(0xb5533c).fillRect(64, 0, 32, 32).lineStyle(2, 0x6e2c1f).strokeRect(65, 1, 30, 30);
      g.lineBetween(64, 16, 96, 16).lineBetween(80, 0, 80, 16);
      g.generateTexture('tiles', 96, 32);
      g.clear().fillStyle(0xffd166).fillRoundedRect(0, 0, 22, 30, 6).fillStyle(0x1b1f2a).fillRect(13, 8, 4, 6);
      g.generateTexture('runner', 22, 30);
      g.clear().fillStyle(0xffe066).fillCircle(8, 8, 8).fillStyle(0xfff3b0).fillCircle(6, 6, 3);
      g.generateTexture('coin', 16, 16);
      g.clear().fillStyle(0x24304a);
      for (let x = 0; x < 800; x += 160) g.fillTriangle(x - 40, 200, x + 80, 40 + (x % 3) * 30, x + 200, 200);
      g.generateTexture('hills', 800, 200);
      g.destroy();

      const width = COLS * TILE;
      const height = ROWS * TILE;
      this.add.tileSprite(0, 420, 800, 200, 'hills').setOrigin(0).setScrollFactor(0.25, 0);

      // The level is a plain 2D array of tile indexes; make.tilemap turns it into a map.
      const level = buildLevel(COLS);
      const map = this.make.tilemap({ data: level.data, tileWidth: TILE, tileHeight: TILE });
      const tileset = map.addTilesetImage('tiles')!;
      this.layer = map.createLayer(0, tileset, 0, 0)!;
      this.layer.setCollision([0, 1, 2]);

      this.player = this.physics.add.sprite(64, 200, 'runner');
      this.physics.world.setBounds(0, 0, width, height + 200);
      this.physics.add.collider(this.player, this.layer);

      const coins = this.physics.add.staticGroup();
      for (const c of level.coins) coins.create(c.x, c.y, 'coin');
      const sparkle = this.add.particles(0, 0, 'coin', {
        emitting: false,
        speed: { min: 60, max: 160 },
        lifespan: 400,
        scale: { start: 0.6, end: 0 },
      });
      this.physics.add.overlap(this.player, coins, (_p, coin) => {
        const c = coin as Phaser.Physics.Arcade.Sprite;
        c.disableBody(true, true);
        sparkle.explode(8, c.x, c.y);
        this.scoreText.setText(`coins ${++this.score}`);
      });

      // The camera follows with a little lag, and never shows past the level's edges.
      this.cameras.main.setBounds(0, 0, width, height);
      this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
      this.scoreText = this.add.text(16, 12, 'coins 0', { fontFamily: 'monospace', fontSize: '22px', color: '#ffe066' });
      this.scoreText.setScrollFactor(0);

      this.cursors = this.input.keyboard!.createCursorKeys();
    }

    override update() {
      const p = this.player;
      const onFloor = p.body.blocked.down;
      const manual = this.cursors.left.isDown || this.cursors.right.isDown || this.cursors.up.isDown;
      if (manual) {
        p.setVelocityX(this.cursors.left.isDown ? -220 : this.cursors.right.isDown ? 220 : 0);
        if (this.cursors.up.isDown && onFloor) p.setVelocityY(-560);
      } else {
        // The autopilot runs right and jumps at walls and at gaps just ahead.
        p.setVelocityX(220);
        const ahead = this.layer.getTileAtWorldXY(p.x + 34, p.y + 40);
        const below = this.layer.getTileAtWorldXY(p.x + 34, p.y + 80);
        if (onFloor && (p.body.blocked.right || (!ahead && !below))) p.setVelocityY(-560);
      }
      p.setFlipX(p.body.velocity.x < 0);

      // Off the end, or down a gap: fade out and start again.
      if (p.x > COLS * TILE - 60 || p.y > ROWS * TILE + 60) this.restart();
    }

    restart() {
      if (this.cameras.main.fadeEffect.isRunning) return;
      this.cameras.main.fadeOut(300);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.score = 0;
        this.scene.restart();
      });
    }
  }

  stage.own(
    new Phaser.Game({
      ...stage.config,
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1400 } } },
      scene: Run,
    }),
  );
  stage.say('make.tilemap from an array, physics.add.collider, overlap, cameras.main.startFollow');
  return stage.dispose;
};

export default mount;
