import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Expedition } from '../exploration/Expedition';
import { Ambience } from '../exploration/Ambience';
import { Dialogue } from '../ui/dialogue';
import { ExpeditionMenu } from '../ui/ExpeditionMenu';
import { Hud } from '../ui/hud';
import { createColliders } from '../world/collision';
import { HollowView } from '../world/three/HollowView';
import { FirstPersonView } from '../world/FirstPersonView';
import type { Interactable, Resident, WorldMap } from '../world/types';

type Target = Resident | Interactable;
type Control = 'W' | 'A' | 'S' | 'D' | 'E' | 'SHIFT' | 'CTRL';

export class WorldScene extends Phaser.Scene {
  private player!: Player;
  private view!: FirstPersonView;
  private hollow?: HollowView;
  private collision!: ReturnType<typeof createColliders>;
  private readonly hud = new Hud();
  private readonly dialogue = new Dialogue();
  private readonly expedition = new Expedition();
  private readonly menu = new ExpeditionMenu(this.expedition);
  private readonly ambience = new Ambience();
  private arrows!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<Control, Phaser.Input.Keyboard.Key>;
  private mouseTurn = 0;
  private mousePitch = 0;
  private pitch = 0;
  private area = '';
  private started = false;

  constructor(private readonly map: WorldMap) {
    super('world');
  }

  create() {
    this.physics.world.setBounds(0, 0, this.map.columns * this.map.tileSize, this.map.rows * this.map.tileSize);
    this.player = new Player(this, this.map.spawn, this.map.spawnHeading);
    this.collision = createColliders(this, this.map);
    this.physics.add.collider(this.player.position, this.collision.solids);
    this.view = new FirstPersonView(this, this.map);
    try {
      this.hollow = new HollowView(this.map);
    } catch (error) {
      console.info('Using the compatible first-person renderer.', error);
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.hollow?.dispose());
    this.hud.setHealth(this.player.health, this.player.maxHealth);

    const keyboard = this.input.keyboard!;
    this.arrows = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,SHIFT,CTRL') as typeof this.keys;

    this.input.on('pointerdown', () => {
      if (!this.started) return;
      this.ambience.start();
      if (!this.dialogue.isOpen && !this.menu.isOpen) this.input.mouse?.requestPointerLock();
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.input.mouse?.locked && !this.dialogue.isOpen && !this.menu.isOpen) {
        this.mouseTurn += pointer.movementX;
        this.mousePitch += pointer.movementY;
      }
    });

    const events = new AbortController();
    document.querySelector('#start-game')!.addEventListener('click', () => {
      this.started = true;
      document.querySelector<HTMLElement>('#main-menu')!.hidden = true;
      this.ambience.start();
      keyboard.resetKeys();
    }, { once: true, signal: events.signal });
    document.addEventListener('keydown', event => this.handleMenuKey(event), { signal: events.signal });
    let wasLocked = false;
    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === this.game.canvas;
      if (wasLocked && !locked && !this.menu.isOpen) {
        if (this.dialogue.isOpen) this.dialogue.close();
        else this.openMenu('pause');
      }
      wasLocked = locked;
    }, { signal: events.signal });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => events.abort());
  }

  update(time: number, delta: number) {
    if (!this.started) {
      this.renderWorld(time);
      return;
    }
    const { W, A, S, D, E, SHIFT, CTRL } = this.keys;
    const blocked = this.dialogue.isOpen || this.menu.isOpen;
    const keyboard = this.input.keyboard!;
    if (this.menu.isOpen && keyboard.enabled) {
      keyboard.resetKeys();
      keyboard.enabled = false;
      keyboard.disableGlobalCapture();
    } else if (!this.menu.isOpen && !keyboard.enabled) {
      keyboard.enabled = true;
      keyboard.enableGlobalCapture();
    }
    if (!blocked) {
      const turn = Number(this.arrows.right.isDown) - Number(this.arrows.left.isDown);
      this.player.heading = Phaser.Math.Angle.Wrap(
        this.player.heading + turn * Math.min(delta, 50) * 0.0025 +
        this.mouseTurn * 0.003 * this.menu.sensitivity,
      );
      this.pitch = Phaser.Math.Clamp(this.pitch - this.mousePitch * 0.37 * this.menu.sensitivity, -51, 65);
    }
    this.mouseTurn = 0;
    this.mousePitch = 0;

    const nearby = this.findTarget();
    if (Phaser.Input.Keyboard.JustDown(E) && !this.menu.isOpen) {
      if (this.dialogue.isOpen) this.dialogue.advance();
      else if (nearby) this.interact(nearby);
    }
    const jump = Phaser.Input.Keyboard.JustDown(this.arrows.space);
    if (this.dialogue.isOpen || this.menu.isOpen) {
      this.player.body.setVelocity(0);
      this.hud.setNearby();
    } else {
      const forward = Number(W.isDown || this.arrows.up.isDown) - Number(S.isDown || this.arrows.down.isDown);
      const strafe = Number(D.isDown) - Number(A.isDown);
      this.player.move(forward, strafe, delta, SHIFT.isDown, CTRL.isDown, jump);
      this.hud.setNearby(nearby?.name, nearby && 'kind' in nearby ? this.verb(nearby) : 'Talk to');
    }
    const { x, y } = this.player.body.center;
    const area = this.map.areas?.filter(zone =>
      x >= zone.x && x < zone.x + zone.width && y >= zone.y && y < zone.y + zone.height).at(-1)?.name ?? this.map.name;
    if (area !== this.area) {
      this.area = area;
      this.hud.setLocation(area);
      this.ambience.echo(142);
    }
    this.ambience.setLevel(this.menu.volume);
    this.renderWorld(time);
  }

  private renderWorld(time: number) {
    const origin = this.player.body.center;
    const useHollow = this.hollow !== undefined && origin.x < 1040;
    this.hollow?.setVisible(useHollow);
    if (useHollow) {
      this.hollow?.render(origin, this.player.heading, this.pitch, this.player.eyeHeight, this.menu.fov, time);
    } else {
      this.view.setFov(this.menu.fov);
      this.view.render(origin, this.player.heading, time, this.pitch, this.player.eyeHeight);
    }
  }

  private handleMenuKey(event: KeyboardEvent) {
    if (!this.started || event.repeat || event.metaKey || event.altKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if (key === 'escape' && document.pointerLockElement) return;
    if (key === 'tab' && this.menu.isPaused) return;
    if (!['escape', 'tab', 'j', 'f'].includes(key)) return;
    event.preventDefault();
    this.ambience.start();
    if (key === 'f') void this.menu.fullscreen();
    if (key === 'escape') {
      if (this.dialogue.isOpen) this.dialogue.close();
      else if (this.menu.isOpen) this.menu.close();
      else this.openMenu('pause');
    }
    if (key === 'tab') this.openMenu('inventory');
    if (key === 'j') this.openMenu('journal');
  }

  private openMenu(view: 'inventory' | 'journal' | 'pause') {
    this.dialogue.close();
    this.menu.toggle(view);
    this.input.keyboard?.resetKeys();
  }

  private verb(object: Interactable) {
    return { inspect: 'Inspect', collect: 'Take', mechanism: 'Use', gate: 'Examine' }[object.kind];
  }

  private interact(target: Target) {
    if (!('kind' in target)) {
      this.dialogue.open(target);
      return;
    }
    const result = this.expedition.interact(target);
    if (!this.expedition.visible(target)) {
      this.view.hideObject(target.id);
      this.hollow?.hideObject(target.id);
    }
    if (result.openedGate) {
      this.collision.openGate(result.openedGate);
      this.view.openGate(result.openedGate);
    }
    this.ambience.echo(result.openedGate ? 180 : 290);
    this.dialogue.open(result);
  }

  private findTarget() {
    let nearest: Target | undefined;
    let range = 43;
    const origin = this.player.body.center;
    const targets = [...this.map.residents, ...(this.map.interactables ?? [])];
    for (const target of targets) {
      if ('kind' in target && !this.expedition.visible(target)) continue;
      const dx = target.x - origin.x;
      const dy = target.y - origin.y;
      const distance = Math.hypot(dx, dy);
      const difference = Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - this.player.heading);
      if (distance < range && Math.abs(difference) < 0.48 && this.view.canSee(origin, target)) {
        nearest = target;
        range = distance;
      }
    }
    return nearest;
  }
}
