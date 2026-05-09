import Phaser from 'phaser';
import { WIDTH, HEIGHT } from '../constants.js';
import BackgroundScroller from '../systems/BackgroundScroller.js';

const HI_KEY = 'fruitShooterHiScore';

export default class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }

  init(data) {
    this.finalScore = data.score || 0;
    this.hiScore = Math.max(
      this.finalScore,
      parseInt(localStorage.getItem(HI_KEY) || '0')
    );
    localStorage.setItem(HI_KEY, this.hiScore);
  }

  create() {
    window.__gameState = 'gameover';
    this.bg = new BackgroundScroller(this);

    // Dark overlay
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.65);

    this.add.text(WIDTH / 2, 220, 'GAME OVER', {
      fontSize: '54px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 8,
    }).setOrigin(0.5);

    this.add.text(WIDTH / 2, 350, `SCORE\n${this.finalScore.toLocaleString()}`, {
      fontSize: '28px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 5,
      align: 'center',
    }).setOrigin(0.5);

    this.add.text(WIDTH / 2, 460, `BEST\n${this.hiScore.toLocaleString()}`, {
      fontSize: '22px',
      fontFamily: 'Arial',
      color: '#f7e733',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
    }).setOrigin(0.5);

    const restart = this.add.text(WIDTH / 2, 590, 'タップして再スタート', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#aaffaa',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: restart,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Delay before allowing restart
    this.time.delayedCall(1000, () => {
      this.input.once('pointerdown', () => this.scene.start('GameScene'));
      this.input.keyboard.once('keydown-SPACE', () => this.scene.start('GameScene'));
    });
  }

  update() {
    this.bg.update();
  }
}
