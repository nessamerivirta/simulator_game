export interface Point {
  x: number;
  y: number;
}

export type Ground = 'wall' | 'stone' | 'path' | 'water' | 'bridge';

export interface Building extends Point {
  width: number;
  height: number;
  roof: 'copper' | 'slate' | 'violet';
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
}

export interface WorldMap {
  name: string;
  columns: number;
  rows: number;
  tileSize: number;
  groundAt: (column: number, row: number) => Ground;
  spawn: Point;
  spawnHeading: number; // Radians, clockwise from east.
  buildings: readonly Building[];
  props: readonly Prop[];
  residents: readonly Resident[];
  ceilingCrystals?: readonly Point[];
}
