import type { ExpeditionState } from './SaveFile';
import type { Discovery, Interactable, WorldMap } from '../world/types';

export interface InteractionResult {
  name: string;
  dialogue: readonly string[];
  openedGate?: string;
}

export class Expedition {
  readonly inventory = new Map<string, string>();
  readonly journal = new Map<string, Discovery>();
  readonly openGates = new Set<string>();
  private readonly collected = new Set<string>();

  constructor(saved?: ExpeditionState) {
    if (!saved) return;
    for (const [item, text] of saved.inventory) this.inventory.set(item, text);
    for (const discovery of saved.journal) this.record(discovery);
    for (const gate of saved.openGates) this.openGates.add(gate);
    for (const id of saved.collected) this.collected.add(id);
  }

  refreshDescriptions(map: WorldMap, surface: Discovery) {
    const refresh = (discovery?: Discovery) => {
      if (discovery && this.journal.has(discovery.id)) this.record(discovery);
    };
    for (const object of map.interactables ?? []) {
      if (object.kind === 'inspect' || object.kind === 'collect') refresh(object.discovery);
      if (object.kind === 'mechanism') refresh(object.success);
      if (object.kind === 'collect' && this.inventory.has(object.item)) {
        this.inventory.set(object.item, object.description);
      }
    }
    for (const resident of map.residents) {
      refresh(resident.discovery);
      for (const topic of resident.topics ?? []) refresh(topic.discovery);
    }
    refresh(surface);
  }

  snapshot(): ExpeditionState {
    return {
      inventory: [...this.inventory], journal: [...this.journal.values()],
      openGates: [...this.openGates], collected: [...this.collected], rings: [],
    };
  }

  record(discovery: Discovery) {
    this.journal.set(discovery.id, discovery);
  }

  visible(object: Interactable) {
    return !this.collected.has(object.id) &&
      (object.kind !== 'gate' || !this.openGates.has(object.gate)) &&
      (object.kind !== 'inspect' || !object.afterGate || this.openGates.has(object.afterGate)) &&
      (object.kind !== 'mechanism' || !object.once || !this.openGates.has(object.gate));
  }

  interact(object: Interactable): InteractionResult {
    const message = (text: string): InteractionResult => ({ name: object.name, dialogue: [text] });
    switch (object.kind) {
      case 'inspect':
        this.record(object.discovery);
        return message(object.discovery.text);
      case 'collect':
        this.collected.add(object.id);
        this.inventory.set(object.item, object.description);
        if (object.discovery) this.record(object.discovery);
        return message(object.description);
      case 'lift':
        return message('The lift waits beneath the shaft.');
      case 'gate':
        return message(object.hint);
      case 'mechanism':
        if (this.openGates.has(object.gate)) return message(object.success.text);
        if ((object.requires && !this.inventory.has(object.requires)) ||
          (object.afterDiscovery && !this.journal.has(object.afterDiscovery))) return message(object.hint);
        if (object.requires) this.inventory.delete(object.requires);
        this.openGates.add(object.gate);
        this.record(object.success);
        return { ...message(object.success.text), openedGate: object.gate };
    }
  }
}
