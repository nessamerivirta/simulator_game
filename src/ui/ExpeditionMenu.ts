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
