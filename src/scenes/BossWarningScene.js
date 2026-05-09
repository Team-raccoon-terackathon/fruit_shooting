import Phaser from 'phaser';
import { WIDTH, HEIGHT } from '../constants.js';

export default class BossWarningScene extends Phaser.Scene {
  constructor() { super({ key: 'BossWarningScene', active: false }); }

  create() {
    const overlay = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0xff0000, 0.25);
    this.tweens.add({
      targets: overlay,
      alpha: 0,
      duration: 300,
      yoyo: true,
      repeat: 3,
    });

    const text = this.add.text(WIDTH / 2, HEIGHT / 2, '!! BOSS !!\n注意せよ！', {
      fontSize: '48px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff3333',
      stroke: '#000000',
      strokeThickness: 8,
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: text,
      alpha: 1,
      duration: 200,
      yoyo: true,
      repeat: 4,
    });

    this.time.delayedCall(2000, () => {
      this.scene.stop('BossWarningScene');
    });
  }
}
