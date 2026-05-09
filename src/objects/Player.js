import Phaser from 'phaser';
import { WIDTH, HEIGHT, POWER_LEVELS } from '../constants.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.body.setSize(40, 28);
    this.body.setOffset(10, 16);

    this.lives = 3;
    this.score = 0;
    this.powerLevel = 0;
    this.shootCooldown = 0;
    this.invincibleTimer = 0;

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Touch tracking
    this.touchActive = false;
    this.targetX = x;
    this.targetY = y;

    scene.input.on('pointermove', (p) => {
      if (p.isDown) {
        this.touchActive = true;
        this.targetX = Phaser.Math.Clamp(p.x, 30, WIDTH - 30);
        this.targetY = Phaser.Math.Clamp(p.y, 30, HEIGHT - 30);
      }
    });
    scene.input.on('pointerdown', (p) => {
      this.touchActive = true;
      this.targetX = Phaser.Math.Clamp(p.x, 30, WIDTH - 30);
      this.targetY = Phaser.Math.Clamp(p.y, 30, HEIGHT - 30);
    });
    scene.input.on('pointerup', () => { this.touchActive = false; });
  }

  update(bullets) {
    // Keyboard movement
    const speed = 260;
    this.setVelocity(0, 0);

    if (this.cursors.left.isDown)  this.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.setVelocityX(speed);
    if (this.cursors.up.isDown)    this.setVelocityY(-speed);
    if (this.cursors.down.isDown)  this.setVelocityY(speed);

    // Touch movement (smooth follow)
    if (this.touchActive) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 4) {
        const t = Math.min(dist, speed) / dist;
        this.setVelocity(dx * t * 5, dy * t * 5);
      }
    }

    // Shooting
    if (this.shootCooldown > 0) this.shootCooldown--;
    const wantShoot = Phaser.Input.Keyboard.JustDown(this.spaceKey) ||
                      this.spaceKey.isDown ||
                      this.touchActive;
    if (wantShoot && this.shootCooldown <= 0) {
      this._shoot(bullets);
      this.shootCooldown = POWER_LEVELS[this.powerLevel].cooldown;
    }

    // Invincibility
    if (this.invincibleTimer > 0) {
      this.invincibleTimer--;
      this.setAlpha(Math.floor(this.invincibleTimer / 5) % 2 === 0 ? 0.3 : 1.0);
    } else {
      this.setAlpha(1.0);
    }
  }

  _shoot(bullets) {
    const lvl = POWER_LEVELS[this.powerLevel];
    const count = lvl.bullets;
    const spread = lvl.spread;

    for (let i = 0; i < count; i++) {
      let angle;
      if (count === 1) {
        angle = -90;
      } else {
        const half = (count - 1) / 2;
        angle = -90 + (i - half) * spread;
      }
      const rad = Phaser.Math.DegToRad(angle);
      const bullet = this.scene.physics.add.sprite(this.x, this.y - 20, 'seed');
      bullet.setRotation(rad + Math.PI / 2);
      bullets.add(bullet);  // group.add resets velocity → set velocity AFTER
      bullet.setVelocity(Math.cos(rad) * 500, Math.sin(rad) * 500);
    }
  }

  hit() {
    if (this.invincibleTimer > 0) return false;
    this.lives--;
    this.invincibleTimer = 180;
    if (this.powerLevel > 2) this.powerLevel = 2;
    return true;
  }

  applyPowerUp(type) {
    if (type === 'life') {
      this.lives = Math.min(this.lives + 1, 5);
    } else {
      this.powerLevel = Math.min(this.powerLevel + 1, POWER_LEVELS.length - 1);
    }
  }
}
