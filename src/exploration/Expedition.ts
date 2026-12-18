import type { Discovery, Interactable } from '../world/types';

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

  visible(object: Interactable) {
    return !this.collected.has(object.id) &&
      (object.kind !== 'gate' || !this.openGates.has(object.gate));
  }

  interact(object: Interactable): InteractionResult {
    const message = (text: string): InteractionResult => ({ name: object.name, dialogue: [text] });
    switch (object.kind) {
      case 'inspect':
        this.journal.set(object.discovery.id, object.discovery);
        return message(object.discovery.text);
      case 'collect':
        this.collected.add(object.id);
        this.inventory.set(object.item, object.description);
        return message(object.description);
      case 'gate':
        return message(object.hint);
      case 'mechanism':
        if (this.openGates.has(object.gate)) return message('The engine holds its note.');
        if (object.requires && !this.inventory.has(object.requires)) return message(object.hint);
        if (object.requires) this.inventory.delete(object.requires);
        this.openGates.add(object.gate);
        this.journal.set(object.success.id, object.success);
        return { ...message(object.success.text), openedGate: object.gate };
    }
  }
}
