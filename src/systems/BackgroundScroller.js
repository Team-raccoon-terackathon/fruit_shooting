import Phaser from 'phaser';
import { WIDTH, HEIGHT } from '../constants.js';

const LAYERS = [
  { key: 'leaf0', speed: 0.4, count: 10 },
  { key: 'leaf1', speed: 1.0, count: 12 },
  { key: 'leaf2', speed: 1.8, count: 14 },
];

export default class BackgroundScroller {
  constructor(scene) {
    this.scene = scene;
    this.layers = [];

    for (const def of LAYERS) {
      const items = [];
      for (let i = 0; i < def.count; i++) {
        const x = Phaser.Math.Between(0, WIDTH);
        const y = Phaser.Math.Between(-HEIGHT, HEIGHT);
        const img = scene.add.image(x, y, def.key)
          .setAlpha(0.55)
          .setAngle(Phaser.Math.Between(0, 360));
        items.push({ img, speed: def.speed });
      }
      this.layers.push(items);
    }
  }

  update() {
    for (const layer of this.layers) {
      for (const item of layer) {
        item.img.y += item.speed;
        if (item.img.y > HEIGHT + 60) {
          item.img.y = -60;
          item.img.x = Phaser.Math.Between(0, WIDTH);
          item.img.setAngle(Phaser.Math.Between(0, 360));
        }
      }
    }
  }
}
