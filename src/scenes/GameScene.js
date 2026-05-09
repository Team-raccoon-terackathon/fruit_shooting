import Phaser from 'phaser';
import { WIDTH, HEIGHT } from '../constants.js';
import BackgroundScroller from '../systems/BackgroundScroller.js';
import WaveManager from '../systems/WaveManager.js';
import HUD from '../systems/HUD.js';
import Player from '../objects/Player.js';
import PowerUp from '../objects/PowerUp.js';
import OrangeEnemy from '../objects/enemies/OrangeEnemy.js';
import GrapeEnemy from '../objects/enemies/GrapeEnemy.js';
import PineappleBoss from '../objects/enemies/PineappleBoss.js';

const POWERUP_TYPES = ['double', 'spread', 'rapid', 'life'];
const POWERUP_CHANCES = { lemon: 0.10, orange: 0.15, grape: 0.20, pineapple: 1.0 };

export default class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create() {
    window.__gameState = 'playing';
    this.bg = new BackgroundScroller(this);

    // Physics groups
    this.enemies     = this.physics.add.group();
    this.playerBullets = this.physics.add.group();
    this.enemyBullets  = this.physics.add.group();
    this.powerUps      = this.physics.add.group();

    // Player
    this.player = new Player(this, WIDTH / 2, HEIGHT - 120);

    // Systems
    this.waveManager = new WaveManager(this, this.enemies, this.enemyBullets);
    this.hud = new HUD(this);

    // Collision: player bullets → enemies
    this.physics.add.overlap(
      this.playerBullets,
      this.enemies,
      this._onBulletHitEnemy,
      null,
      this
    );

    // Collision: enemy bullets → player
    this.physics.add.overlap(
      this.enemyBullets,
      this.player,
      this._onEnemyBulletHitPlayer,
      null,
      this
    );

    // Collision: enemies → player (kamikaze)
    this.physics.add.overlap(
      this.enemies,
      this.player,
      this._onEnemyHitPlayer,
      null,
      this
    );

    // Collision: power-ups → player
    this.physics.add.overlap(
      this.powerUps,
      this.player,
      this._onPickupPowerUp,
      null,
      this
    );

    // Wave events
    this.events.on('waveCleared', (waveNum) => {
      this.hud.showWaveClear(waveNum);
      this.time.delayedCall(1800, () => this.waveManager.nextWave());
    });

    this.events.on('bossSpawned', () => {
      this.hud.showBossWarning();
      this.cameras.main.shake(400, 0.012);
    });

    this.events.on('bossDefeated', () => {
      this.cameras.main.shake(600, 0.020);
      this.cameras.main.flash(500, 255, 255, 0);
      this.time.delayedCall(2000, () => this.waveManager.nextWave());
    });

    // Game-over single-fire guard
    this.gameOverTriggered = false;

    // Start first wave
    this.waveManager.startWave(1);

    // Depth: player above enemies above bullets
    this.player.setDepth(5);
  }

  update() {
    this.bg.update();
    this.player.update(this.playerBullets);
    this.waveManager.update();

    // Update enemies that have custom update logic
    this.enemies.getChildren().forEach((e) => {
      if (e.active) {
        if (e instanceof OrangeEnemy || e instanceof GrapeEnemy) {
          e.update(this.enemyBullets);
        } else if (e instanceof PineappleBoss) {
          e.update(this.enemyBullets, this.player);
        } else if (e.isOffScreen && e.isOffScreen()) {
          e.destroy();
        }
      }
    });

    // Clean off-screen bullets
    this._purgeOffScreen(this.playerBullets);
    this._purgeOffScreen(this.enemyBullets);
    this._purgeOffScreen(this.powerUps);

    // HUD
    this.hud.update(this.player, this.waveManager.wave);
  }

  _onBulletHitEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active) return;
    bullet.destroy();

    enemy.takeDamage(1);

    if (enemy.dead || !enemy.active) {
      this.player.score += enemy.points;
      this.hud.showScorePopup(enemy.x, enemy.y, enemy.points);
      this._spawnParticles(enemy.x, enemy.y, this._enemyColor(enemy), 10);
      this._tryDropPowerUp(enemy);
    } else {
      this._spawnParticles(enemy.x, enemy.y, this._enemyColor(enemy), 3);
    }
  }

  // NOTE on Phaser 4 argument order:
  // physics.add.overlap(GROUP, sprite, cb) → Phaser internally calls
  // collideSpriteVsGroup(sprite, GROUP, cb), so cb always receives (sprite, groupMember).
  // All group-vs-player callbacks must have (player, groupMember) as param order.

  _onEnemyBulletHitPlayer(player, enemyBullet) {
    // Defensive type guard — log if args look swapped (groupMember has no invincibleTimer)
    if (typeof player.invincibleTimer === 'undefined') {
      console.warn('[Collision] _onEnemyBulletHitPlayer: args appear swapped', player, enemyBullet);
      return;
    }
    if (!enemyBullet.active || !player.active) return;
    if (player.invincibleTimer > 0) return;
    enemyBullet.destroy();
    const died = player.hit();
    if (died) {
      this._spawnParticles(player.x, player.y, 0xff4d6d, 8);
      this.cameras.main.shake(200, 0.01);
      if (player.lives <= 0) this._triggerGameOver();
    }
  }

  _onEnemyHitPlayer(player, enemy) {
    // Defensive type guard — enemy must have takeDamage, player must have invincibleTimer
    if (typeof player.invincibleTimer === 'undefined' || typeof enemy.takeDamage !== 'function') {
      console.warn('[Collision] _onEnemyHitPlayer: args appear swapped', player, enemy);
      return;
    }
    // Guard: enemy may have been destroyed by a bullet in the same physics step.
    // In Phaser 4, destroy() sets this.scene = undefined, so calling takeDamage()
    // on a destroyed enemy throws TypeError — causing the game loop to freeze.
    if (!enemy.active || !player.active) return;
    if (player.invincibleTimer > 0) return;
    enemy.takeDamage(999);
    const died = player.hit();
    if (died) {
      this._spawnParticles(player.x, player.y, 0xff4d6d, 8);
      this.cameras.main.shake(200, 0.01);
      if (player.lives <= 0) this._triggerGameOver();
    }
  }

  _triggerGameOver() {
    if (this.gameOverTriggered) return;
    this.gameOverTriggered = true;

    // Disable player physics so it stops moving/shooting during the death pause.
    if (this.player && this.player.body) {
      this.player.body.setEnable(false);
    }

    const score = this.player ? this.player.score : 0;
    this.time.delayedCall(600, () => {
      this.scene.start('GameOverScene', { score });
    });
  }

  _onPickupPowerUp(player, powerUp) {
    // Defensive type guard — powerUp must have puType, player must have applyPowerUp
    if (typeof player.applyPowerUp !== 'function' || typeof powerUp.puType === 'undefined') {
      console.warn('[Collision] _onPickupPowerUp: args appear swapped', player, powerUp);
      return;
    }
    // Guard: same-frame double-fire protection
    if (!powerUp.active) return;

    // Save values before destroy (Phaser 4 sets .scene=undefined on destroy)
    const px = powerUp.x;
    const py = powerUp.y;
    const puType = powerUp.puType;

    powerUp.destroy();
    player.applyPowerUp(puType);
    this._spawnParticles(px, py, 0xffffff, 8);
  }

  _tryDropPowerUp(enemy) {
    const typeName = enemy.texture.key;
    const chance = POWERUP_CHANCES[typeName] || 0.10;
    if (Math.random() > chance) return;

    const type = (typeName === 'pineapple')
      ? 'life'
      : Phaser.Utils.Array.GetRandom(POWERUP_TYPES.slice(0, 3));

    const pu = new PowerUp(this, enemy.x, enemy.y, type);
    this.powerUps.add(pu, true);
    // velocity reset fix: set AFTER group.add()
    pu.setVelocityY(100);
  }

  _enemyColor(enemy) {
    const map = {
      lemon:     0xf7e733,
      orange:    0xff8c00,
      grape:     0x7b2d8b,
      pineapple: 0xf5c518,
    };
    return map[enemy.texture.key] || 0xffffff;
  }

  _spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 160;
      const p = this.add.circle(x, y, 3 + Math.random() * 3, color);
      p.setDepth(8);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * speed * 0.6,
        y: y + Math.sin(angle) * speed * 0.6,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 400 + Math.random() * 300,
        onComplete: () => p.destroy(),
      });
    }
  }

  _purgeOffScreen(group) {
    group.getChildren().forEach((obj) => {
      if (!obj.active) return;
      if (obj.y > HEIGHT + 80 || obj.y < -80 ||
          obj.x < -80 || obj.x > WIDTH + 80) {
        obj.destroy();
      }
    });
  }
}
