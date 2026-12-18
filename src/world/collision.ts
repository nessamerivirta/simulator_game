import type Phaser from 'phaser';
import type { WorldMap } from './types';

export function createColliders(scene: Phaser.Scene, map: WorldMap) {
  const size = map.tileSize;
  const solids = scene.physics.add.staticGroup();
  function add(x: number, y: number, width: number, height: number) {
    const zone = scene.add.zone(x, y, width, height).setOrigin(0);
    scene.physics.add.existing(zone, true);
    solids.add(zone);
    return zone;
  }

  // Group adjacent blocked tiles into one static body per horizontal run.
  for (let row = 0; row < map.rows; row++) {
    let start = -1;
    for (let column = 0; column <= map.columns; column++) {
      const tile = column < map.columns ? map.groundAt(column, row) : 'stone';
      const blocked = tile === 'wall' || tile === 'water' || tile === 'chasm';
      if (blocked && start === -1) start = column;
      if (!blocked && start !== -1) {
        add(start * size, row * size, (column - start) * size, size);
        start = -1;
      }
    }
  }

  for (const building of map.buildings) add(building.x, building.y, building.width, building.height);
  for (const prop of map.props) {
    if (prop.kind === 'fungus') continue;
    const width = prop.kind === 'lantern' ? 8 : 16;
    add(prop.x - width / 2, prop.y - 7, width, 9);
  }
  for (const resident of map.residents) add(resident.x - 5, resident.y - 8, 10, 8);
  const gates = new Map(map.gates?.map(gate =>
    [gate.id, add(gate.x, gate.y, gate.width, gate.height)] as const));
  return {
    solids,
    openGate(id: string) {
      const zone = gates.get(id);
      if (zone) {
        solids.remove(zone, true, true);
        gates.delete(id);
      }
    },
  };
}
