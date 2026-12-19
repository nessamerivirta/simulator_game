import type { Discovery, Point } from '../world/types';

export interface ExpeditionState {
  inventory: [string, string][];
  journal: Discovery[];
  openGates: string[];
  collected: string[];
  rings: [string, string][];
}

export interface SaveFile {
  version: 1;
  player: Point & { heading: number; pitch: number; vitality?: number };
  expedition: ExpeditionState;
}

const key = 'beneath.expedition.v1';
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isList = (value: unknown, predicate: (entry: unknown) => boolean): boolean =>
  Array.isArray(value) && value.every(predicate);
const isText = (value: unknown): value is string => typeof value === 'string';
const isPair = (value: unknown) => Array.isArray(value) && value.length === 2 && value.every(isText);

function isSave(value: unknown): value is SaveFile {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.player) || !isRecord(value.expedition)) return false;
  const { player, expedition } = value;
  const vitality = player.vitality;
  return (vitality === undefined || (typeof vitality === 'number' && Number.isFinite(vitality))) &&
    [player.x, player.y, player.heading, player.pitch].every(number => typeof number === 'number' && Number.isFinite(number)) &&
    isList(expedition.inventory, isPair) && isList(expedition.rings, isPair) &&
    isList(expedition.openGates, isText) && isList(expedition.collected, isText) &&
    isList(expedition.journal, clue => isRecord(clue) && isText(clue.id) && isText(clue.title) && isText(clue.text));
}

export function readSave(): SaveFile | undefined {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : undefined;
    if (isSave(parsed)) return parsed;
  } catch {
    // A corrupt save or blocked site storage leaves a fresh expedition available.
  }
  return undefined;
}

export function writeSave(file: SaveFile) {
  try {
    const serialized = JSON.stringify(file);
    if (localStorage.getItem(key) !== serialized) localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}
