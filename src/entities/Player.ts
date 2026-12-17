import Phaser from 'phaser';
import { actorTexture } from '../world/art';
import type { Point } from '../world/types';

const steps = ['player-step-left', 'player', 'player-step-right', 'player'];

export class Player {
  readonly maxHealth = 100;
  health = this.maxHealth;
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private readonly speed = 93;
  private readonly walk = new Phaser.Math.Vector2();

  constructor(scene: Phaser.Scene, spawn: Point) {
    actorTexture(scene, 'player', '#54868e', '#352737');
    actorTexture(scene, 'player-step-left', '#54868e', '#352737', 1);
    actorTexture(scene, 'player-step-right', '#54868e', '#352737', -1);
    this.sprite = scene.physics.add.sprite(spawn.x, spawn.y, 'player')
      .setOrigin(0.5, 1).setDepth(3).setCollideWorldBounds(true);
    this.sprite.setBodySize(10, 8, false).setOffset(3, 15);
  }

  move(horizontal: number, vertical: number, time: number) {
    this.walk.set(horizontal, vertical).normalize().scale(this.speed);
    this.sprite.setVelocity(this.walk.x, this.walk.y);
    if (horizontal !== 0) this.sprite.setFlipX(horizontal < 0);
    const frame = this.walk.lengthSq() > 0 ? steps[Math.floor(time / 95) % steps.length] : 'player';
    if (this.sprite.texture.key !== frame) this.sprite.setTexture(frame);
  }
}
