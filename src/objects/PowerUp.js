import Phaser from 'phaser';

const TYPE_TEXTURES = {
  double: 'pu_double',
  spread: 'pu_spread',
  rapid:  'pu_rapid',
  life:   'pu_life',
};

export default class PowerUp extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type) {
    super(scene, x, y, TYPE_TEXTURES[type] || 'pu_double');
    this.puType = type;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    // NOTE: velocity is set by GameScene._tryDropPowerUp() AFTER powerUps.add(),
    // because Arcade.Group.createCallbackHandler always resets velocity to 0.

    // Scale pulse instead of y-bob to avoid conflict with the physics body's y position.
    // Direct y-tween + physics body sharing the same axis causes freeze on overlap detection.
    scene.tweens.add({
      targets: this,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Alpha glow (safe: alpha has no physics equivalent)
    scene.tweens.add({
      targets: this,
      alpha: 0.55,
      duration: 380,
      yoyo: true,
      repeat: -1,
    });
  }
}
