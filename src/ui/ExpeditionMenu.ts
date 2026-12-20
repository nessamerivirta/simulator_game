import type { Expedition } from '../exploration/Expedition';
import { storyHint } from '../world/storyHint';

export type MenuView = 'pause' | 'inventory' | 'journal';

export class ExpeditionMenu {
  private readonly panel = document.querySelector<HTMLElement>('#expedition-menu')!;
  private readonly title = document.querySelector<HTMLElement>('#menu-title')!;
  private readonly entries = document.querySelector<HTMLElement>('#menu-entries')!;
  private readonly settings = document.querySelector<HTMLElement>('#menu-settings')!;
  private readonly frame = document.querySelector<HTMLElement>('.game-frame')!;
  private readonly resume = document.querySelector<HTMLButtonElement>('#menu-resume')!;
  private current?: MenuView;
  sensitivity = 1;
  fov = 76;
  volume = 0.45;

  constructor(private readonly expedition: Expedition) {
    this.resume.addEventListener('click', () => this.close());
    document.querySelector('#menu-fullscreen')!.addEventListener('click', () => void this.fullscreen());
    this.bind('sensitivity', value => { this.sensitivity = value; });
    this.bind('fov', value => { this.fov = value; });
    this.bind('volume', value => { this.volume = value; });
  }

  get isOpen() {
    return this.current !== undefined;
  }

  get isPaused() { return this.current === 'pause'; }

  toggle(view: MenuView) {
    if (this.current === view) {
      this.close();
      return;
    }
    const entering = !this.isOpen;
    this.current = view;
    this.panel.hidden = false;
    this.settings.hidden = view !== 'pause';
    this.entries.hidden = view === 'pause';
    this.title.textContent = { pause: 'Paused', inventory: 'Inventory', journal: 'Discovery journal' }[view];
    this.entries.replaceChildren();

    if (view === 'inventory') {
      for (const [title, description] of this.expedition.inventory) this.append(title, description);
      if (!this.expedition.inventory.size) this.append('Nothing carried', 'Important objects you collect appear here.');
    }
    if (view === 'journal') {
      this.append('Where to look next', storyHint(this.expedition));
      const paths = document.createElement('details');
      const pathTitle = document.createElement('summary');
      pathTitle.textContent = 'Side routes and landmarks';
      paths.append(pathTitle);
      const routes = [
        'Lantern Hollow: head south from the beacon plaza through the Lamplighters’ Terraces. Take the west path to the Cloth Market. The Wash Garden is farther south on that side. The path along the homes leads to Bell Court and the Water Steps.',
        'Stillwater Lake: follow the shore east past Mirror Shore and talk to Aro and look for the boardwalk by the pale standing stones.',
        'Gloam Grove: head south under the violet caps into Sporefall Dell and look for the field station under the deeper canopy.',
        'The Glowbeds: go south from Sela’s garden to Growers’ Spring. Talk to Solvi where the families trade seeds.',
        'Relay Archive: head south past the old shelves into Archive Overflow and its lower stacks.',
        'Overgrowth: head east past the Sunwell to Rootglass Hollow. From the eastern trail, turn south toward the violet crystals of the Singing Geodes.',
        'Upper Conduit: follow the maintenance bay south into the reservoir. Amber gauges mark the path.',
      ];
      const list = document.createElement('ul');
      for (const route of routes) {
        const item = document.createElement('li');
        item.textContent = route;
        list.append(item);
      }
      paths.append(list);
      this.entries.append(paths);
      const entries = [...this.expedition.journal.values()];
      for (const [heading, field] of [['Expedition notes', false], ['Field discoveries', true]] as const) {
        const section = entries.filter(entry => (entry.category === 'field') === field);
        if (!section.length) continue;
        const title = document.createElement('h3');
        title.className = 'journal-section';
        title.textContent = heading;
        this.entries.append(title);
        for (const clue of section) this.append(clue.title, clue.text);
      }
      if (!this.expedition.journal.size) this.append('No entries yet', 'Inspect objects and inscriptions to record what you find.');
    }
    if (document.pointerLockElement) document.exitPointerLock();
    if (entering) this.resume.focus({ preventScroll: true });
  }

  close() {
    this.current = undefined;
    this.panel.hidden = true;
    if (this.panel.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  }

  async fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await this.frame.requestFullscreen();
    } catch {
      document.querySelector('#menu-notice')!.textContent = 'Fullscreen is unavailable in this browser window.';
    }
  }

  private append(title: string, text: string) {
    const heading = document.createElement('h3');
    const body = document.createElement('p');
    heading.textContent = title;
    body.textContent = text;
    this.entries.append(heading, body);
  }

  private bind(id: string, update: (value: number) => void) {
    const input = document.querySelector<HTMLInputElement>(`#setting-${id}`)!;
    const value = document.querySelector<HTMLOutputElement>(`#value-${id}`)!;
    input.addEventListener('input', () => {
      update(input.valueAsNumber);
      value.value = input.value;
    });
  }
}
