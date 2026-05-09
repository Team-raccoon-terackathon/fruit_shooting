import Phaser from 'phaser';
import BaseEnemy from './BaseEnemy.js';
import { WIDTH, ENEMY_POINTS } from '../../constants.js';

export default class GrapeEnemy extends BaseEnemy {
  constructor(scene, x, y, hp, speed) {
    super(scene, x, y, 'grape', hp, speed, ENEMY_POINTS.grape);
    this.setScale(0.85);
    this.body.setSize(44, 44);
    this.body.setOffset(7, 7);

    this.zigDir = Math.random() < 0.5 ? 1 : -1;
    this.zigTimer = 0;
    this.zigInterval = 50;
    this.shootTimer = Phaser.Math.Between(0, 90);
    this.shootInterval = 120;
  }

  update(enemyBullets) {
    if (!this.active) return;
    if (this.isOffScreen()) { this.destroy(); return; }

    this.zigTimer++;
    if (this.zigTimer >= this.zigInterval) {
      this.zigTimer = 0;
      this.zigDir *= -1;
    }

    const newX = this.x + this.zigDir * 2.5;
    if (newX < 30 || newX > WIDTH - 30) this.zigDir *= -1;
    this.x = Phaser.Math.Clamp(newX, 30, WIDTH - 30);

    this.shootTimer++;
    if (this.shootTimer >= this.shootInterval) {
      this.shootTimer = 0;
      this._shoot(enemyBullets);
    }
  }

  _shoot(enemyBullets) {
    for (const angle of [-20, 20]) {
      const rad = Phaser.Math.DegToRad(90 + angle);
      const b = this.scene.physics.add.sprite(this.x, this.y + 20, 'enemyBullet');
      enemyBullets.add(b);
      b.setVelocity(Math.cos(rad) * 260, Math.sin(rad) * 260);
    }
  }
}
