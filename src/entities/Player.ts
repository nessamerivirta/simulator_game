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

  move(forward: number, strafe: number, delta: number) {
    const cosine = Math.cos(this.heading);
    const sine = Math.sin(this.heading);
    this.walk.set(forward * cosine - strafe * sine, forward * sine + strafe * cosine)
      .normalize().scale(this.speed);
    const response = 1 - Math.exp(-Math.min(delta, 50) / 42);
    const x = Phaser.Math.Linear(this.body.velocity.x, this.walk.x, response);
    const y = Phaser.Math.Linear(this.body.velocity.y, this.walk.y, response);
    this.body.setVelocity(Math.abs(x) < 0.1 ? 0 : x, Math.abs(y) < 0.1 ? 0 : y);
  }
}
