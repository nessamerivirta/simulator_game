import Phaser from 'phaser';
import type { Point } from '../world/types';

export class Player {
  readonly maxHealth = 100;
  health = this.maxHealth;
  heading: number;
  readonly body: Phaser.Physics.Arcade.Body;
  readonly position: Phaser.GameObjects.Zone;
  private readonly speed = 93;
  private readonly walk = new Phaser.Math.Vector2();

  constructor(scene: Phaser.Scene, spawn: Point, heading: number) {
    this.heading = heading;
    this.position = scene.add.zone(spawn.x, spawn.y, 10, 10);
    scene.physics.add.existing(this.position);
    this.body = this.position.body as Phaser.Physics.Arcade.Body;
    this.body.setCollideWorldBounds(true);
  }

  move(forward: number, strafe: number) {
    const cosine = Math.cos(this.heading);
    const sine = Math.sin(this.heading);
    this.walk.set(forward * cosine - strafe * sine, forward * sine + strafe * cosine)
      .normalize().scale(this.speed);
    this.body.setVelocity(this.walk.x, this.walk.y);
  }
}
