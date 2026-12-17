import Phaser from 'phaser';
import type { WorldMap } from './types';

const glowColors = {
  amber: '255,133,61',
  aqua: '63,220,192',
  violet: '179,93,248',
};

export function addLighting(scene: Phaser.Scene, map: WorldMap) {
  for (const [name, rgb] of Object.entries(glowColors)) {
    const key = `glow-${name}`;
    if (scene.textures.exists(key)) continue;
    const texture = scene.textures.createCanvas(key, 96, 96)!;
    const context = texture.context;
    const gradient = context.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, `rgba(${rgb},0.50)`);
    gradient.addColorStop(0.35, `rgba(${rgb},0.22)`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 96, 96);
    texture.refresh();
  }

  for (const [index, prop] of map.props.entries()) {
    if (prop.kind !== 'lantern' && prop.kind !== 'crystal' && prop.kind !== 'fungus') continue;
    const lantern = prop.kind === 'lantern';
    const color = lantern ? 'amber' : prop.tint === 'purple' ? 'violet' : 'aqua';
    const scale = lantern ? 1.15 : prop.kind === 'crystal' ? 0.9 : 0.45;
    const glow = scene.add.image(prop.x, prop.y - (lantern ? 22 : 8), `glow-${color}`)
      .setScale(scale).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.66).setDepth(1);
    scene.tweens.add({
      targets: glow,
      alpha: 0.92,
      duration: 850 + (index % 7) * 145,
      yoyo: true,
      repeat: -1,
      delay: index * 29,
    });
  }

  const random = new Phaser.Math.RandomDataGenerator([map.name]);
  for (let index = 0; index < 130; index++) {
    const column = random.between(1, map.columns - 2);
    const row = random.between(1, map.rows - 2);
    const ground = map.groundAt(column, row);
    if (ground === 'wall' || ground === 'bridge') continue;
    const water = ground === 'water';
    const speck = scene.add.rectangle(
      column * map.tileSize + random.between(3, 10),
      row * map.tileSize + random.between(3, 10),
      water ? 4 : 1, 1, water ? 0x7ad4c4 : 0xe9a577, 0.18,
    ).setDepth(2);
    scene.tweens.add({
      targets: speck,
      x: speck.x + (water ? 4 : 2),
      y: speck.y - (water ? 2 : 5),
      alpha: water ? 0.52 : 0.75,
      duration: random.between(1000, 3100),
      delay: random.between(0, 1800),
      yoyo: true,
      repeat: -1,
    });
  }
}
