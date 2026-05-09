import Phaser from 'phaser';
import { WIDTH } from '../constants.js';
import { WaveLogic } from './WaveLogic.js';
import LemonEnemy from '../objects/enemies/LemonEnemy.js';
import OrangeEnemy from '../objects/enemies/OrangeEnemy.js';
import GrapeEnemy from '../objects/enemies/GrapeEnemy.js';
import PineappleBoss from '../objects/enemies/PineappleBoss.js';

export default class WaveManager {
  constructor(scene, enemies, enemyBullets) {
    this.scene = scene;
    this.enemies = enemies;
    this.enemyBullets = enemyBullets;
    this.wave = 1;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.boss = null;
    this.bossFightActive = false;
    this.waveClearing = false;
  }

  startWave(waveNum) {
    this.wave = waveNum;
    this.spawnQueue = this._buildQueue(waveNum);
    this.spawnTimer = 0;
    this.waveClearing = false;
  }

  _buildQueue(waveNum) {
    return WaveLogic.buildQueue(waveNum);
  }

  update() {
    if (this.bossFightActive) {
      if (this.boss && !this.boss.active) {
        this.boss = null;
        this.bossFightActive = false;
        this.waveClearing = true;
        this.scene.events.emit('bossDefeated');
      }
      return;
    }

    if (this.spawnQueue.length === 0 && !this.waveClearing) {
      if (this.enemies.countActive() === 0) {
        this.waveClearing = true;
        this.scene.events.emit('waveCleared', this.wave);
      }
      return;
    }

    this.spawnTimer++;

    while (this.spawnQueue.length > 0 && this.spawnTimer >= this.spawnQueue[0].delay) {
      const entry = this.spawnQueue.shift();
      this._spawn(entry);
    }
  }

  _spawn(entry) {
    const x = Phaser.Math.Between(40, WIDTH - 40);
    const scene = this.scene;
    const hpM = entry.hpM;
    const spdM = entry.spdM;

    // IMPORTANT: velocity must be set AFTER enemies.add() because
    // Phaser.Physics.Arcade.Group.createCallbackHandler always resets velocity to 0.
    switch (entry.type) {
      case 'lemon': {
        const e = new LemonEnemy(scene, x, -40, Math.ceil(1 * hpM), 2.2 * spdM);
        this.enemies.add(e, true);
        e.setVelocityY(e.moveSpeed * 120);
        break;
      }
      case 'orange': {
        const e = new OrangeEnemy(scene, x, -40, Math.ceil(2 * hpM), 1.8 * spdM);
        this.enemies.add(e, true);
        e.setVelocityY(e.moveSpeed * 120);
        break;
      }
      case 'grape': {
        const e = new GrapeEnemy(scene, x, -50, Math.ceil(3 * hpM), 1.5 * spdM);
        this.enemies.add(e, true);
        e.setVelocityY(e.moveSpeed * 120);
        break;
      }
      case 'boss': {
        const bossHp = Math.ceil((100 + this.wave * 20) * hpM);
        const boss = new PineappleBoss(scene, WIDTH / 2, -80, bossHp);
        this.enemies.add(boss, true);
        boss.setVelocityY(120);   // entry velocity, stopped when boss.y >= boss.targetY
        this.boss = boss;
        this.bossFightActive = true;
        this.spawnQueue = [];
        this.scene.events.emit('bossSpawned', boss);
        break;
      }
    }
  }

  nextWave() {
    this.startWave(this.wave + 1);
  }
}
