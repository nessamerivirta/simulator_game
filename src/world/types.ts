export interface Point {
  x: number;
  y: number;
}

export type Ground = 'wall' | 'stone' | 'path' | 'water' | 'bridge' | 'moss' | 'chasm';

export interface Building extends Point {
  width: number;
  height: number;
  elevation?: number;
  roof: 'copper' | 'slate' | 'violet' | 'ancient';
}

export interface Prop extends Point {
  kind: 'crystal' | 'fungus' | 'lantern' | 'crate' | 'ruin';
  tint?: 'cyan' | 'purple';
}

export interface Resident extends Point {
  id: string;
  name: string;
  coat: string;
  dialogue: readonly string[];
  topics?: readonly Topic[];
  discovery?: Discovery;
}

export interface Creature extends Point {
  id: string;
  species: 'glider' | 'crawler';
}

export interface WorldMap {
  name: string;
  columns: number;
  rows: number;
  tileSize: number;
  heightAt?: (x: number, y: number) => number;
  heightFieldStartX?: number;
  groundAt: (column: number, row: number) => Ground;
  spawn: Point;
  spawnHeading: number; // Radians, clockwise from east.
  buildings: readonly Building[];
  props: readonly Prop[];
  residents: readonly Resident[];
  creatures?: readonly Creature[];
  areas?: readonly Area[];
  interactables?: readonly Interactable[];
  gates?: readonly Gate[];
  ceilingCrystals?: readonly Point[];
}

export interface Discovery {
  id: string;
  title: string;
  text: string;
  category?: 'field';
}

export interface Topic {
  label: string;
  dialogue: readonly string[];
  discovery?: Discovery;
}

export interface ResonancePuzzle {
  id: string;
  gate: string;
  symbols: readonly string[];
  rings: readonly {
    label: string;
    solution: string;
    clue?: { landmark: string; discoveryId: string; directions: string; observation: string };
  }[];
  instruction: string;
  failure: string;
  success: Discovery;
  prerequisite?: string;
  lockedHint?: string;
}

export type Interactable = Point & { id: string; name: string } & (
  | { kind: 'inspect'; discovery: Discovery; form?: 'plant' }
  | { kind: 'collect'; item: string; description: string; discovery?: Discovery }
  | { kind: 'mechanism'; gate: string; requires?: string; hint: string; success: Discovery }
  | { kind: 'puzzle'; puzzle: ResonancePuzzle }
  | { kind: 'lift'; gate: string }
  | { kind: 'gate'; gate: string; hint: string }
);

export interface Gate extends Building {
  id: string;
}

export interface Area extends Point {
  name: string;
  width: number;
  height: number;
}
