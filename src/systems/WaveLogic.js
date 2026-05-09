import { WAVES, DIFFICULTY } from '../constants.js';

/**
 * Phaser 非依存の純粋なウェーブロジック。
 * ユニットテスト可能にするためシーンや敵クラスを import しない。
 */
export class WaveLogic {
  /**
   * 指定ウェーブのスポーンキューを返す。
   * @param {number} waveNum
   * @returns {{ type: string, delay: number, hpM: number, spdM: number }[]}
   */
  static buildQueue(waveNum) {
    const idx = (waveNum - 1) % WAVES.length;
    const def = WAVES[idx];
    const hpM = DIFFICULTY.hpMult(waveNum);
    const spdM = DIFFICULTY.speedMult(waveNum);
    const interval = DIFFICULTY.spawnInterval(waveNum);
    const queue = [];

    if (def.boss) {
      queue.push({ type: 'boss', delay: 0, hpM, spdM });
      return queue;
    }

    for (let i = 0; i < def.lemons; i++)
      queue.push({ type: 'lemon', delay: i * interval, hpM, spdM });
    for (let i = 0; i < def.oranges; i++)
      queue.push({ type: 'orange', delay: (def.lemons + i) * interval, hpM, spdM });
    for (let i = 0; i < def.grapes; i++)
      queue.push({ type: 'grape', delay: (def.lemons + def.oranges + i) * interval, hpM, spdM });

    return queue;
  }

  /**
   * そのウェーブがボス戦かどうかを返す。
   * @param {number} waveNum
   */
  static isBossWave(waveNum) {
    const idx = (waveNum - 1) % WAVES.length;
    return WAVES[idx].boss === true;
  }

  /**
   * ボスの最大HPを計算する。
   * @param {number} waveNum
   */
  static bossHp(waveNum) {
    const hpM = DIFFICULTY.hpMult(waveNum);
    return Math.ceil((100 + waveNum * 20) * hpM);
  }
}

/**
 * スコアを蓄積する純粋クラス。Phaser 非依存。
 */
export class ScoreTracker {
  constructor() {
    this._score = 0;
  }

  add(points) {
    this._score += points;
    return this;
  }

  get score() {
    return this._score;
  }

  reset() {
    this._score = 0;
    return this;
  }
}
