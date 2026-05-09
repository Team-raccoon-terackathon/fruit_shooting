import Phaser from 'phaser';
import BaseEnemy from './BaseEnemy.js';
import { WIDTH, ENEMY_POINTS } from '../../constants.js';

export default class OrangeEnemy extends BaseEnemy {
  constructor(scene, x, y, hp, speed) {
    super(scene, x, y, 'orange', hp, speed, ENEMY_POINTS.orange);
    this.setScale(0.9);
    this.body.setSize(38, 38);
    this.body.setOffset(8, 8);

    this.startX = x;
    this.sineTime = Phaser.Math.Between(0, 628);
    this.shootTimer = 0;
    this.shootInterval = 180;
  }

  update(enemyBullets) {
    if (!this.active) return;
    if (this.isOffScreen()) { this.destroy(); return; }
    this.sineTime += 2;
    this.x = Phaser.Math.Clamp(
      this.startX + Math.sin(this.sineTime / 60) * 80,
      30, WIDTH - 30
    );

    this.shootTimer++;
    if (this.shootTimer >= this.shootInterval) {
      this.shootTimer = 0;
      this._shoot(enemyBullets);
    }
  }

  _shoot(enemyBullets) {
    const b = this.scene.physics.add.sprite(this.x, this.y + 20, 'enemyBullet');
    enemyBullets.add(b);
    b.setVelocityY(280);
  }
}
