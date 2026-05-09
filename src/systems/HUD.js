import Phaser from 'phaser';
import { WIDTH, HEIGHT } from '../constants.js';

export default class HUD {
  constructor(scene) {
    this.scene = scene;

    // Score text
    this.scoreText = scene.add.text(WIDTH - 16, 14, 'SCORE: 0', {
      fontSize: '18px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(10);

    // Wave text
    this.waveText = scene.add.text(WIDTH / 2, 14, 'WAVE 1', {
      fontSize: '18px',
      fontFamily: 'Arial Black, Arial',
      color: '#f7e733',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0).setDepth(10);

    // Lives container
    this.heartImages = [];
    for (let i = 0; i < 5; i++) {
      const h = scene.add.image(16 + i * 26, 22, 'heart')
        .setOrigin(0, 0.5)
        .setDepth(10)
        .setVisible(false);
      this.heartImages.push(h);
    }

    // Wave clear message
    this.waveMsg = scene.add.text(WIDTH / 2, HEIGHT / 2, '', {
      fontSize: '36px',
      fontFamily: 'Arial Black, Arial',
      color: '#f7e733',
      stroke: '#000000',
      strokeThickness: 6,
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    // Boss warning
    this.bossText = scene.add.text(WIDTH / 2, HEIGHT / 2, '', {
      fontSize: '44px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff3333',
      stroke: '#000000',
      strokeThickness: 8,
    }).setOrigin(0.5).setDepth(20).setAlpha(0);
  }

  update(player, waveNum) {
    this.scoreText.setText(`SCORE: ${player.score}`);
    this.waveText.setText(`WAVE ${waveNum}`);

    for (let i = 0; i < this.heartImages.length; i++) {
      this.heartImages[i].setVisible(i < player.lives);
    }
  }

  showWaveClear(waveNum) {
    this.waveMsg.setText(`WAVE ${waveNum} CLEAR!`).setAlpha(1);
    this.scene.tweens.add({
      targets: this.waveMsg,
      alpha: 0,
      duration: 800,
      delay: 900,
    });
  }

  showBossWarning() {
    this.bossText.setText('!! BOSS !!').setAlpha(1);
    this.scene.tweens.add({
      targets: this.bossText,
      alpha: 0,
      duration: 600,
      delay: 1200,
    });
    this.scene.cameras.main.flash(300, 255, 0, 0);
  }

  showScorePopup(x, y, points) {
    const txt = this.scene.add.text(x, y, `+${points}`, {
      fontSize: '20px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffff00',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(15);

    this.scene.tweens.add({
      targets: txt,
      y: y - 50,
      alpha: 0,
      duration: 700,
      onComplete: () => txt.destroy(),
    });
  }
}
