import { Ending } from '../ui/Ending';
import { daylight } from '../world/finale';
import { Wildlife } from '../exploration/Wildlife';
import Phaser from 'phaser';
import { WalkSway } from '../entities/WalkSway';
import { readSave, writeSave } from '../exploration/SaveFile';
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
  private readonly endingUI = new Ending();
  private ending?: { start: number; phase: 'ascending' | 'surface'; surfaceAt?: number };
  private readonly save = readSave();
  private readonly expedition = new Expedition(this.save?.expedition);
  private readonly wildlife: Wildlife;
  private readonly sway = new WalkSway();
  private nextSave = 0;
  private impactAt = -Infinity;
  private impactSide = 1;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly menu = new ExpeditionMenu(this.expedition);
  private readonly ambience = new Ambience();
  private arrows!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<Control, Phaser.Input.Keyboard.Key>;
  private mouseTurn = 0;
  private mousePitch = 0;
  private pitch = 0;
  private area = '';
  private nextGeodeNote = 0;
  private geodeNote = 0;
  private started = false;

  constructor(private readonly map: WorldMap) {
    super('world');
    this.expedition.refreshDescriptions(map, daylight);
    this.wildlife = new Wildlife(map.creatures ?? []);
  }

  create() {
    this.physics.world.setBounds(0, 0, this.map.columns * this.map.tileSize, this.map.rows * this.map.tileSize);
    this.player = new Player(this, this.map.spawn, this.map.spawnHeading);
    this.collision = createColliders(this, this.map);
    this.physics.add.collider(this.player.position, this.collision.solids);
    this.view = new FirstPersonView(this, this.map, this.wildlife.animals);
    try {
      this.hollow = new HollowView(this.map, this.wildlife.animals);
    } catch (error) {
      console.info('Using the compatible first-person renderer.', error);
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.hollow?.dispose());
    const previousPosition = this.save?.player;
    // Before the service door existed, saves could already be on its far side.
    const alreadyBeyondDoor = previousPosition && previousPosition.x >= 1856 && previousPosition.y < 416;
    if (alreadyBeyondDoor || this.expedition.openGates.has('upper-conduit')) {
      this.expedition.openGates.add('overgrowth-door');
    }
    for (const id of this.expedition.openGates) this.openGate(id);
    for (const object of this.map.interactables ?? []) {
      if (!this.expedition.visible(object)) this.hideObject(object.id);
    }
    const savedPlayer = this.save?.player;
    if (savedPlayer && this.isWalkable(savedPlayer)) {
      this.player.body.reset(savedPlayer.x, savedPlayer.y);
      this.player.heading = Phaser.Math.Angle.Wrap(savedPlayer.heading);
      this.pitch = Phaser.Math.Clamp(savedPlayer.pitch, -51, 65);
      this.player.health = Phaser.Math.Clamp(Math.round(savedPlayer.vitality ?? 100), 1, this.player.maxHealth);
    }
    this.hud.setHealth(this.player.health, this.player.maxHealth);

    const keyboard = this.input.keyboard!;
    this.arrows = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,SHIFT,CTRL') as typeof this.keys;

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.started || this.ending) return;
      this.ambience.start();
      if (this.dialogue.isOpen || this.menu.isOpen || pointer.button !== 0) return;
      if (this.input.mouse?.locked) this.ward();
      else this.input.mouse?.requestPointerLock();
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.ending && this.input.mouse?.locked && !this.dialogue.isOpen && !this.menu.isOpen) {
        this.mouseTurn += pointer.movementX;
        this.mousePitch += pointer.movementY;
      }
    });

    const events = new AbortController();
    const start = document.querySelector<HTMLButtonElement>('#start-game')!;
    if (this.save) start.textContent = 'Continue expedition';
    start.addEventListener('click', () => {
      this.started = true;
      document.querySelector<HTMLElement>('#main-menu')!.hidden = true;
      this.ambience.start();
      keyboard.resetKeys();
    }, { once: true, signal: events.signal });
    this.endingUI.onReturn(() => {
      this.ending = undefined;
      this.endingUI.close();
      this.hollow?.leaveSurface();
      this.ambience.setLevel(this.menu.volume);
      keyboard.resetKeys();
      this.saveProgress();
    }, events.signal);
    document.querySelector('#menu-save')!.addEventListener('click', () => {
      const success = this.saveProgress();
      document.querySelector('#menu-notice')!.textContent = success
        ? 'Expedition saved on this browser.' : 'This browser could not save the expedition.';
    }, { signal: events.signal });
    window.addEventListener('pagehide', () => this.saveProgress(), { signal: events.signal });
    document.addEventListener('keydown', event => this.handleMenuKey(event), { signal: events.signal });
    let wasLocked = false;
    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === this.game.canvas;
      if (wasLocked && !locked && !this.menu.isOpen && !this.ending) {
        if (this.dialogue.isOpen) this.dialogue.close();
        else this.openMenu('pause');
      }
      wasLocked = locked;
    }, { signal: events.signal });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => events.abort());
  }

  update(time: number, delta: number) {
    if (this.ending) {
      this.updateEnding(time);
      return;
    }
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
    if (!this.dialogue.isOpen && !this.menu.isOpen) this.updateWildlife(time, delta);
    const { x, y } = this.player.body.center;
    const area = this.map.areas?.filter(zone =>
      x >= zone.x && x < zone.x + zone.width && y >= zone.y && y < zone.y + zone.height).at(-1)?.name ?? this.map.name;
    if (area !== this.area) {
      this.area = area;
      this.hud.setLocation(area);
      this.ambience.echo(area === 'The Singing Geodes' ? 392 : area === 'Gloam Grove' ? 119 : 142);
    }
    if (area === 'The Singing Geodes' && time >= this.nextGeodeNote && !this.menu.isOpen) {
      const phrase = [294, 392, 330, 440];
      this.ambience.echo(phrase[this.geodeNote % phrase.length]);
      this.geodeNote++;
      this.nextGeodeNote = time + 3100;
    }
    this.ambience.setLevel(this.menu.volume);
    const gait = CTRL.isDown ? 'crouch' : SHIFT.isDown ? 'sprint' : 'walk';
    const grounded = this.player.grounded && !this.dialogue.isOpen && !this.menu.isOpen;
    const foot = this.sway.update(this.player.body.center, delta, grounded, gait);
    if (foot !== undefined) {
      const tile = this.map.tileSize;
      this.ambience.step(this.map.groundAt(Math.floor(x / tile), Math.floor(y / tile)), gait, foot);
    }
    if (time >= this.nextSave) {
      this.nextSave = time + 2200;
      this.saveProgress();
    }
    this.renderWorld(time);
  }

  private ward() {
    this.ambience.start();
    const result = this.wildlife.pulse(this.player.body.center, this.player.heading, this.time.now,
      (from, to) => this.view.canSee(from, to));
    if (!result) return;
    this.hud.signal(result === 'retreat' ? 'The shellback retreats.' : result === 'hit' ? 'The shellback recoils.' : 'Ward pulse');
    this.ambience.echo(result === 'miss' ? 160 : 211);
  }

  private updateWildlife(time: number, delta: number) {
    const position = this.player.body.center;
    if (position.x < 1040 && this.player.health < this.player.maxHealth) {
      this.player.health = this.player.maxHealth;
      this.hud.setHealth(this.player.health, this.player.maxHealth);
      this.hud.signal('Lantern Hollow is safe. Your health is full.');
    }
    const damage = this.wildlife.update(position, time, delta, point => this.isWalkable(point),
      (from, to) => this.view.canSee(from, to));
    if (!damage) return;
    this.impactAt = time;
    this.impactSide *= -1;
    this.hud.hit();
    this.ambience.echo(88);
    this.player.health = Math.max(0, this.player.health - damage);
    if (!this.player.health) {
      this.player.recover(this.map.spawn, this.map.spawnHeading);
      this.pitch = 0;
      this.input.keyboard?.resetKeys();
      this.hud.signal('You recover in Lantern Hollow. Your discoveries are safe.');
    } else {
      this.hud.signal(`Shellback hit · −${damage} health · back away or press Q.`);
    }
    this.hud.setHealth(this.player.health, this.player.maxHealth);
    this.saveProgress();
  }

  private isWalkable(point: { x: number; y: number }) {
    const { tileSize, columns, rows } = this.map;
    const { x, y } = point;
    if (x < 5 || y < 5 || x > columns * tileSize - 5 || y > rows * tileSize - 5) return false;
    const tile = this.map.groundAt(Math.floor(x / tileSize), Math.floor(y / tileSize));
    if (tile === 'wall' || tile === 'water' || tile === 'chasm') return false;
    return ![...this.map.buildings, ...(this.map.gates ?? []).filter(gate => !this.expedition.openGates.has(gate.id))]
      .some(wall => x >= wall.x && x <= wall.x + wall.width && y >= wall.y && y <= wall.y + wall.height);
  }

  private saveProgress() {
    if (!this.started) return false;
    const { x, y } = this.player.body.center;
    return writeSave({
      version: 1, player: { x, y, heading: this.player.heading, pitch: this.pitch, vitality: this.player.health },
      expedition: this.expedition.snapshot(),
    });
  }

  private beginLift() {
    if (this.ending) return;
    this.dialogue.close();
    this.player.body.setVelocity(0);
    this.input.keyboard?.resetKeys();
    this.ending = { start: this.time.now, phase: 'ascending' };
    if (document.pointerLockElement) document.exitPointerLock();
    this.hud.setNearby();
    this.saveProgress();
    this.endingUI.begin();
    this.ambience.echo(190);
  }

  private updateEnding(time: number) {
    const sequence = this.ending!;
    if (sequence.phase === 'ascending') {
      const progress = Phaser.Math.Clamp((time - sequence.start) / this.endingUI.duration, 0, 1);
      if (progress < 1) {
        this.renderWorld(time, progress * 93);
        return;
      }
      sequence.phase = 'surface';
      sequence.surfaceAt = time;
      this.expedition.record(daylight);
      this.saveProgress();
      this.ambience.setLevel(0);
      this.endingUI.arrive(!this.hollow);
    }
    this.hollow?.renderSurface(Phaser.Math.Clamp((time - sequence.surfaceAt!) / 2800, 0, 1));
  }

  private renderWorld(time: number, liftHeight = 0) {
    const origin = this.player.body.center;
    const elapsed = (time - this.impactAt) / 340;
    const impact = !this.reducedMotion.matches && elapsed >= 0 && elapsed < 1
      ? Math.sin(Math.PI * elapsed * 1.7) * (1 - elapsed) ** 2 : 0;
    const eye = this.player.eyeHeight + this.sway.height + liftHeight - 3.2 * impact;
    const sway = this.sway.side + this.impactSide * 4.5 * impact;
    const pitch = this.pitch - 8 * impact;
    const viewOrigin = sway ? {
      x: origin.x - Math.sin(this.player.heading) * sway,
      y: origin.y + Math.cos(this.player.heading) * sway,
    } : origin;
    const useHollow = this.hollow !== undefined;
    this.hollow?.setVisible(useHollow);
    if (useHollow) {
      this.hollow?.render(viewOrigin, this.player.heading, pitch, eye, this.menu.fov, time, (from, to) => this.view.canSee(from, to));
    } else {
      this.view.setFov(this.menu.fov);
      this.view.render(viewOrigin, this.player.heading, time, pitch, eye);
    }
  }

  private handleMenuKey(event: KeyboardEvent) {
    if (!this.started || this.ending || event.repeat || event.metaKey || event.altKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if (key === 'q' && !this.dialogue.isOpen && !this.menu.isOpen) {
      this.ward();
      return;
    }
    if (this.dialogue.isOpen && /^[1-4]$/.test(key) && this.dialogue.select(Number(key) - 1)) {
      event.preventDefault();
      return;
    }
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
    if (object.kind === 'mechanism') {
      if (object.form === 'rock') return 'Pry out';
      if (object.form === 'winch' || object.form === 'valve') return 'Turn';
      if (object.form === 'switch') return 'Check';
    }
    return { inspect: 'Inspect', collect: 'Take', mechanism: 'Use', lift: 'Board', gate: 'Examine' }[object.kind];
  }

  private hideObject(id: string) {
    this.view.hideObject(id);
    this.hollow?.hideObject(id);
  }

  private openGate(id: string, animate = false) {
    this.collision.openGate(id);
    this.view.openGate(id);
    this.hollow?.openGate(id, animate);
  }

  private talk(resident: Resident, lines = resident.dialogue) {
    if (resident.discovery) {
      this.expedition.record(resident.discovery);
      this.saveProgress();
    }
    this.dialogue.open({
      name: resident.name, dialogue: lines,
      choices: resident.topics?.map(topic => ({
        label: topic.label,
        choose: () => {
          if (topic.discovery) this.expedition.record(topic.discovery);
          this.saveProgress();
          this.talk(resident, topic.dialogue);
        },
      })),
    });
  }

  private interact(target: Target) {
    if (!('kind' in target)) {
      this.talk(target);
      return;
    }
    if (target.kind === 'lift') {
      if (!this.expedition.openGates.has(target.gate)) {
        this.dialogue.open({ name: target.name, dialogue: ['The lift is unpowered.'] });
      } else {
        this.dialogue.open({
          name: target.name, dialogue: ['The lift is ready. Iven steps onto the platform beside you.'],
          choices: [{ label: 'Take the lift to the surface', choose: () => this.beginLift() }],
        });
      }
      return;
    }
    if (target.kind === 'mechanism' && target.action && !this.expedition.openGates.has(target.gate) &&
      (!target.afterDiscovery || this.expedition.journal.has(target.afterDiscovery))) {
      const { action } = target;
      const choices = [{ label: action.label, choose: () => this.useObject(target) }];
      if (action.other) {
        const { label, response } = action.other;
        choices.push({ label, choose: () => this.dialogue.open({ name: target.name, dialogue: [response] }) });
      }
      this.dialogue.open({ name: target.name, dialogue: [target.hint], choices });
      return;
    }
    this.useObject(target);
  }

  private useObject(target: Interactable) {
    const result = this.expedition.interact(target);
    if (!this.expedition.visible(target)) this.hideObject(target.id);
    if (result.openedGate) {
      this.openGate(result.openedGate, true);
      for (const object of this.map.interactables ?? []) {
        if (object.kind === 'inspect' && object.afterGate === result.openedGate) {
          this.view.showObject(object.id);
          this.hollow?.showObject(object.id);
        }
      }
    }
    this.saveProgress();
    this.ambience.echo(target.kind === 'inspect' && target.tone !== undefined ? target.tone : result.openedGate ? 180 : 290);
    this.dialogue.open(result);
  }

  private findTarget() {
    let nearest: Target | undefined;
    let range = 43;
    const origin = this.player.body.center;
    const targets = [...this.map.residents.filter(resident => resident.dialogue.length), ...(this.map.interactables ?? [])];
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
