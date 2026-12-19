import Phaser from 'phaser';
import type { Point } from '../world/types';

export class Player {
  readonly maxHealth = 100;
  health = this.maxHealth;
  heading: number;
  readonly body: Phaser.Physics.Arcade.Body;
  readonly position: Phaser.GameObjects.Zone;
  private elevation = 0;
  private lift = 0;
  private posture = 18;

  get grounded() { return this.elevation === 0 && this.lift === 0; }
  get eyeHeight() { return this.posture + this.elevation; }
  private readonly walk = new Phaser.Math.Vector2();

  constructor(scene: Phaser.Scene, spawn: Point, heading: number) {
    this.heading = heading;
    this.position = scene.add.zone(spawn.x, spawn.y, 10, 10);
    scene.physics.add.existing(this.position);
    this.body = this.position.body as Phaser.Physics.Arcade.Body;
    this.body.setCollideWorldBounds(true);
  }

  recover(spawn: Point, heading: number) {
    this.body.reset(spawn.x, spawn.y);
    this.heading = heading;
    this.elevation = this.lift = 0;
    this.posture = 18;
    this.health = this.maxHealth;
  }

  move(forward: number, strafe: number, delta: number, sprint = false, crouch = false, jump = false) {
    const step = Math.min(delta, 50) / 1000;
    const speed = crouch ? 52 : sprint ? 147 : 93;
    this.posture = Phaser.Math.Linear(this.posture, crouch ? 11 : 18, 1 - Math.exp(-step * 15));
    if (jump && !crouch && this.elevation === 0) this.lift = 73;
    if (this.lift || this.elevation) {
      this.lift -= 240 * step;
      this.elevation = Math.max(0, this.elevation + this.lift * step);
      if (this.elevation === 0) this.lift = 0;
    }
    const cosine = Math.cos(this.heading);
    const sine = Math.sin(this.heading);
    this.walk.set(forward * cosine - strafe * sine, forward * sine + strafe * cosine)
      .normalize().scale(speed);
    const response = 1 - Math.exp(-Math.min(delta, 50) / 42);
    const x = Phaser.Math.Linear(this.body.velocity.x, this.walk.x, response);
    const y = Phaser.Math.Linear(this.body.velocity.y, this.walk.y, response);
    this.body.setVelocity(Math.abs(x) < 0.1 ? 0 : x, Math.abs(y) < 0.1 ? 0 : y);
  }
}
