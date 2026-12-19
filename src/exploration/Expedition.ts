import type { ExpeditionState } from './SaveFile';
import type { Discovery, Interactable, ResonancePuzzle } from '../world/types';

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
  private readonly rings = new Map<string, string>();

  constructor(saved?: ExpeditionState) {
    if (!saved) return;
    for (const [item, text] of saved.inventory) this.inventory.set(item, text);
    for (const discovery of saved.journal) this.record(discovery);
    for (const gate of saved.openGates) this.openGates.add(gate);
    for (const id of saved.collected) this.collected.add(id);
    for (const [slot, symbol] of saved.rings) this.rings.set(slot, symbol);
  }

  snapshot(): ExpeditionState {
    return {
      inventory: [...this.inventory], journal: [...this.journal.values()],
      openGates: [...this.openGates], collected: [...this.collected], rings: [...this.rings],
    };
  }

  record(discovery: Discovery) {
    this.journal.set(discovery.id, discovery);
  }

  ring(puzzle: ResonancePuzzle, index: number) {
    return this.rings.get(`${puzzle.id}/${index}`);
  }

  setRing(puzzle: ResonancePuzzle, index: number, symbol: string) {
    if (puzzle.rings[index] && puzzle.symbols.includes(symbol)) this.rings.set(`${puzzle.id}/${index}`, symbol);
  }

  testPuzzle(name: string, puzzle: ResonancePuzzle): InteractionResult {
    if (this.openGates.has(puzzle.gate)) return { name, dialogue: [puzzle.success.text] };
    if (puzzle.prerequisite && !this.journal.has(puzzle.prerequisite)) {
      return { name, dialogue: [puzzle.lockedHint ?? 'The control markings are unfamiliar.'] };
    }
    if (!puzzle.rings.every(({ solution }, index) => this.ring(puzzle, index) === solution)) {
      return { name, dialogue: [puzzle.failure] };
    }
    this.openGates.add(puzzle.gate);
    this.record(puzzle.success);
    return { name, dialogue: [puzzle.success.text], openedGate: puzzle.gate };
  }

  visible(object: Interactable) {
    return !this.collected.has(object.id) &&
      (object.kind !== 'gate' || !this.openGates.has(object.gate));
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
      case 'puzzle':
        return message(object.puzzle.instruction);
      case 'lift':
        return message('The lift waits beneath the shaft.');
      case 'gate':
        return message(object.hint);
      case 'mechanism':
        if (this.openGates.has(object.gate)) return message('The engine holds its note.');
        if (object.requires && !this.inventory.has(object.requires)) return message(object.hint);
        if (object.requires) this.inventory.delete(object.requires);
        this.openGates.add(object.gate);
        this.record(object.success);
        return { ...message(object.success.text), openedGate: object.gate };
    }
  }
}
