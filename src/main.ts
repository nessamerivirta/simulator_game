import Phaser from 'phaser';
import { WorldScene } from './scenes/WorldScene';
import { settlement } from './world/settlement';
import './style.css';

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  width: 480,
  height: 288,
  backgroundColor: '#171426',
  pixelArt: true,
  physics: { default: 'arcade', arcade: { fixedStep: false } },
  scene: [new WorldScene(settlement)],
});
