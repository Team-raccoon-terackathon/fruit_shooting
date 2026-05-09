import Phaser from 'phaser';
import { WIDTH, HEIGHT } from '../constants.js';
import BackgroundScroller from '../systems/BackgroundScroller.js';

export default class TitleScene extends Phaser.Scene {
  constructor() { super('TitleScene'); }

  create() {
    window.__gameState = 'title';
    this.bg = new BackgroundScroller(this);

    // Logo fruit decoration
    const fruits = ['lemon', 'orange', 'grape'];
    fruits.forEach((key, i) => {
      const x = WIDTH / 2 + (i - 1) * 90;
      const img = this.add.image(x, 220, key).setScale(0.9);
      this.tweens.add({
        targets: img,
        y: 230,
        duration: 900 + i * 150,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // Player preview
    const player = this.add.image(WIDTH / 2, 340, 'player').setScale(1.6);
    this.tweens.add({
      targets: player,
      y: 355,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Title text
    this.add.text(WIDTH / 2, 430, 'FRUIT SHOOTER', {
      fontSize: '42px',
      fontFamily: 'Arial Black, Arial',
      color: '#f7e733',
      stroke: '#2d8a4e',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(WIDTH / 2, 488, 'フルーツシューター', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffffff',
      stroke: '#0d1b0f',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Blinking start prompt
    const startText = this.add.text(WIDTH / 2, 580, 'タップしてスタート', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
      stroke: '#0d1b0f',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Controls hint
    this.add.text(WIDTH / 2, 650, 'PC: 矢印キー移動  スペース射撃\nスマホ: ドラッグで移動 (自動射撃)', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#aaffaa',
      stroke: '#0d1b0f',
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5);

    // Start on any pointer/key
    this.input.once('pointerdown', () => this.scene.start('GameScene'));
    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('GameScene'));
  }

  update() {
    this.bg.update();
  }
}
