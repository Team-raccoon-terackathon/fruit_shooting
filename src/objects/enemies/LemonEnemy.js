import BaseEnemy from './BaseEnemy.js';
import { ENEMY_POINTS } from '../../constants.js';

export default class LemonEnemy extends BaseEnemy {
  constructor(scene, x, y, hp, speed) {
    super(scene, x, y, 'lemon', hp, speed, ENEMY_POINTS.lemon);
    this.setScale(0.85);
    this.body.setSize(30, 38);
    this.body.setOffset(10, 6);
  }
}
