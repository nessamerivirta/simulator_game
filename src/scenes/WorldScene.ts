import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Dialogue } from '../ui/dialogue';
import { Hud } from '../ui/hud';
import { actorTexture, paintWorld } from '../world/art';
import { createColliders } from '../world/collision';
import { addLighting } from '../world/lighting';
import type { Resident, WorldMap } from '../world/types';

export class WorldScene extends Phaser.Scene {
  private player!: Player;
  private readonly hud = new Hud();
  private readonly dialogue = new Dialogue();
  private arrows!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'E' | 'ESC', Phaser.Input.Keyboard.Key>;
  private nearby?: Resident;

  constructor(private readonly map: WorldMap) {
    super('world');
  }

  create() {
    const width = this.map.columns * this.map.tileSize;
    const height = this.map.rows * this.map.tileSize;
    paintWorld(this, this.map);
    addLighting(this, this.map);
    for (const resident of this.map.residents) {
      const texture = `npc-${resident.id}`;
      actorTexture(this, texture, resident.coat, '#4b3444');
      this.add.image(resident.x, resident.y, texture).setOrigin(0.5, 1).setDepth(3);
      this.add.rectangle(resident.x, resident.y - 28, 4, 4, 0xf8c58f)
        .setAngle(45).setDepth(3);
    }

    this.physics.world.setBounds(0, 0, width, height);
    this.player = new Player(this, this.map.spawn);
    this.physics.add.collider(this.player.sprite, createColliders(this, this.map));
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.startFollow(this.player.sprite, true, 0.13, 0.13);
    this.hud.setLocation(this.map.name);
    this.hud.setHealth(this.player.health, this.player.maxHealth);
    this.dialogue.close();

    const keyboard = this.input.keyboard!;
    this.arrows = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,ESC') as typeof this.keys;
  }

  update(time: number) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) this.dialogue.close();
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
      if (this.dialogue.isOpen) this.dialogue.advance();
      else if (this.nearby) this.dialogue.open(this.nearby);
    }

    if (this.dialogue.isOpen) {
      this.player.move(0, 0, time);
      this.hud.setNearby();
      return;
    }

    const { W, A, S, D } = this.keys;
    const horizontal = Number(D.isDown || this.arrows.right.isDown) - Number(A.isDown || this.arrows.left.isDown);
    const vertical = Number(S.isDown || this.arrows.down.isDown) - Number(W.isDown || this.arrows.up.isDown);
    this.player.move(horizontal, vertical, time);
    this.nearby = this.findResident();
    this.hud.setNearby(this.nearby?.name);
  }

  private findResident() {
    let nearest: Resident | undefined;
    let range = 34;
    for (const resident of this.map.residents) {
      const distance = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, resident.x, resident.y);
      if (distance < range) {
        nearest = resident;
        range = distance;
      }
    }
    return nearest;
  }
}
