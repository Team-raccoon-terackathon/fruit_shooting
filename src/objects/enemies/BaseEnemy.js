import Phaser from 'phaser';
import { WIDTH } from '../../constants.js';

export default class BaseEnemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture, hp, speed, points) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.hp = hp;
    this.maxHp = hp;
    this.moveSpeed = speed;
    this.points = points;
    this.phase = 0;
    this.dead = false;
    this.powerUpDrop = null;

    // HP bar (for boss, overridden per enemy)
    this.showHpBar = false;

    // NOTE: velocity must be set AFTER adding to physics group (group.add resets it to 0).
    //       Call e.setVelocityY() in WaveManager after enemies.add(e).
  }

  takeDamage(dmg) {
    // Phaser 4 sets this.scene = undefined on destroy(), so guard first.
    if (this.isDestroyed || !this.active) return;
    this.hp -= dmg;
    this.setTint(0xffffff);
    // Capture scene ref now; this.scene will be undefined after destroy().
    const scene = this.scene;
    scene.time.delayedCall(80, () => {
      if (this.active) this.clearTint();
    });
    if (this.hp <= 0) this.die();
  }

  die() {
    this.dead = true;
    this.destroy();
  }

  isOffScreen() {
    if (!this.scene) return true;
    return this.y > this.scene.scale.height + 80;
  }
}
