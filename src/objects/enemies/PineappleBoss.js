import Phaser from 'phaser';
import BaseEnemy from './BaseEnemy.js';
import { WIDTH, ENEMY_POINTS } from '../../constants.js';

export default class PineappleBoss extends BaseEnemy {
  constructor(scene, x, y, hp) {
    super(scene, x, y, 'pineapple', hp, 0.6, ENEMY_POINTS.pineapple);
    this.setScale(1.0);
    this.body.setSize(76, 86);
    this.body.setOffset(12, 22);

    this.moveDir = 1;
    this.shootTimer = 0;
    this.phaseTimer = 0;
    this.currentPhase = 1;
    this.entered = false;
    this.targetY = 130;
    // Velocity set by WaveManager after enemies.add() to avoid group default reset.

    // HP bar graphics
    this.hpBar = scene.add.graphics();
    this.hpBarBg = scene.add.graphics();
    this._drawHpBarBg();
  }

  _drawHpBarBg() {
    this.hpBarBg.clear();
    this.hpBarBg.fillStyle(0x000000, 0.6);
    this.hpBarBg.fillRect(20, 20, WIDTH - 40, 14);
    this.hpBarBg.lineStyle(1.5, 0xffffff, 0.8);
    this.hpBarBg.strokeRect(20, 20, WIDTH - 40, 14);
  }

  update(enemyBullets, player) {
    if (!this.active) return;

    // Entry phase
    if (!this.entered) {
      if (this.y >= this.targetY) {
        this.y = this.targetY;
        this.setVelocityY(0);
        this.entered = true;
      }
      return;
    }

    // Horizontal sweep
    this.x += this.moveDir * 1.4;
    if (this.x > WIDTH - 60 || this.x < 60) {
      this.moveDir *= -1;
    }

    // Phase transitions
    const ratio = this.hp / this.maxHp;
    if (ratio > 0.66) this.currentPhase = 1;
    else if (ratio > 0.33) this.currentPhase = 2;
    else this.currentPhase = 3;

    const intervals = { 1: 100, 2: 70, 3: 45 };
    this.shootTimer++;
    if (this.shootTimer >= intervals[this.currentPhase]) {
      this.shootTimer = 0;
      this._shoot(enemyBullets, player);
    }

    // Phase 3 red tint
    if (this.currentPhase === 3) {
      this.setTint(0xff8888);
    } else {
      this.clearTint();
    }

    // Update HP bar
    this._updateHpBar();
  }

  _shoot(enemyBullets, player) {
    const counts = { 1: 3, 2: 5, 3: 8 };
    const count = counts[this.currentPhase];

    if (this.currentPhase < 3) {
      const baseAngle = 90;
      const spreadTotal = (count - 1) * 20;
      for (let i = 0; i < count; i++) {
        const angle = baseAngle - spreadTotal / 2 + i * 20;
        const rad = Phaser.Math.DegToRad(angle);
        const b = this.scene.physics.add.sprite(this.x, this.y + 50, 'enemyBullet');
        b.setScale(1.3);
        enemyBullets.add(b);
        b.setVelocity(Math.cos(rad) * 300, Math.sin(rad) * 300);
      }

      if (this.currentPhase === 2 && player) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const b = this.scene.physics.add.sprite(this.x, this.y + 50, 'enemyBullet');
        b.setScale(1.5);
        enemyBullets.add(b);
        b.setVelocity((dx / len) * 360, (dy / len) * 360);
      }
    } else {
      for (let i = 0; i < 8; i++) {
        const rad = (i / 8) * Math.PI * 2;
        const b = this.scene.physics.add.sprite(this.x, this.y, 'enemyBullet');
        b.setScale(1.4);
        enemyBullets.add(b);
        b.setVelocity(Math.cos(rad) * 350, Math.sin(rad) * 350);
      }
    }
  }

  _updateHpBar() {
    this.hpBar.clear();
    const ratio = Math.max(0, this.hp / this.maxHp);
    const color = ratio > 0.5 ? 0x44ff44 : ratio > 0.25 ? 0xffff00 : 0xff4444;
    this.hpBar.fillStyle(color);
    this.hpBar.fillRect(20, 20, (WIDTH - 40) * ratio, 14);
  }

  die() {
    this.hpBar.destroy();
    this.hpBarBg.destroy();
    super.die();
  }
}
