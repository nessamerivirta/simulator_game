import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Dialogue } from '../ui/dialogue';
import { Hud } from '../ui/hud';
import { createColliders } from '../world/collision';
import { FirstPersonView } from '../world/FirstPersonView';
import type { Resident, WorldMap } from '../world/types';

export class WorldScene extends Phaser.Scene {
  private player!: Player;
  private view!: FirstPersonView;
  private readonly hud = new Hud();
  private readonly dialogue = new Dialogue();
  private arrows!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'E' | 'ESC', Phaser.Input.Keyboard.Key>;
  private mouseTurn = 0;

  constructor(private readonly map: WorldMap) {
    super('world');
  }

  create() {
    this.physics.world.setBounds(0, 0, this.map.columns * this.map.tileSize, this.map.rows * this.map.tileSize);
    this.player = new Player(this, this.map.spawn, this.map.spawnHeading);
    this.physics.add.collider(this.player.position, createColliders(this, this.map));
    this.view = new FirstPersonView(this, this.map);
    this.hud.setLocation(this.map.name);
    this.hud.setHealth(this.player.health, this.player.maxHealth);
    this.dialogue.close();

    const keyboard = this.input.keyboard!;
    this.arrows = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,ESC') as typeof this.keys;

    this.input.on('pointerdown', () => {
      if (!this.dialogue.isOpen) this.input.mouse?.requestPointerLock();
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.input.mouse?.locked && !this.dialogue.isOpen) this.mouseTurn += pointer.movementX;
    });
  }

  update(time: number, delta: number) {
    const { W, A, S, D, E, ESC } = this.keys;
    if (Phaser.Input.Keyboard.JustDown(ESC)) this.dialogue.close();
    if (!this.dialogue.isOpen) {
      const turn = Number(this.arrows.right.isDown) - Number(this.arrows.left.isDown);
      this.player.heading = Phaser.Math.Angle.Wrap(
        this.player.heading + turn * Math.min(delta, 50) * 0.0025 + this.mouseTurn * 0.003,
      );
    }
    this.mouseTurn = 0;

    const nearby = this.findResident();
    if (Phaser.Input.Keyboard.JustDown(E)) {
      if (this.dialogue.isOpen) this.dialogue.advance();
      else if (nearby) this.dialogue.open(nearby);
    }

    if (this.dialogue.isOpen) {
      this.player.body.setVelocity(0);
      this.hud.setNearby();
    } else {
      const forward = Number(W.isDown || this.arrows.up.isDown) - Number(S.isDown || this.arrows.down.isDown);
      const strafe = Number(D.isDown) - Number(A.isDown);
      this.player.move(forward, strafe, delta);
      this.hud.setNearby(nearby?.name);
    }
    this.view.render(this.player.body.center, this.player.heading, time);
  }

  private findResident() {
    let nearest: Resident | undefined;
    let range = 43;
    for (const resident of this.map.residents) {
      const dx = resident.x - this.player.position.x;
      const dy = resident.y - this.player.position.y;
      const distance = Math.hypot(dx, dy);
      const difference = Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - this.player.heading);
      if (distance < range && Math.abs(difference) < 0.48 &&
          this.view.canSee(this.player.position, resident)) {
        nearest = resident;
        range = distance;
      }
    }
    return nearest;
  }
}
