import { describe, it, expect } from 'vitest';
import { WaveLogic, ScoreTracker } from '../src/systems/WaveLogic.js';
import { DIFFICULTY, ENEMY_POINTS, WAVES } from '../src/constants.js';

// -----------------------------------------------------------------------
// WaveLogic: ボスウェーブ判定
// -----------------------------------------------------------------------
describe('WaveLogic.isBossWave()', () => {
  it('Wave 5 はボスウェーブ', () => {
    expect(WaveLogic.isBossWave(5)).toBe(true);
  });

  it('Wave 10 はボスウェーブ', () => {
    expect(WaveLogic.isBossWave(10)).toBe(true);
  });

  it('Wave 1 はボスウェーブでない', () => {
    expect(WaveLogic.isBossWave(1)).toBe(false);
  });

  it('Wave 3 はボスウェーブでない', () => {
    expect(WaveLogic.isBossWave(3)).toBe(false);
  });

  it('Wave 15 (2周目 Wave 5 相当) はボスウェーブ', () => {
    expect(WaveLogic.isBossWave(15)).toBe(true);
  });

  it('Wave 20 (2周目 Wave 10 相当) はボスウェーブ', () => {
    expect(WaveLogic.isBossWave(20)).toBe(true);
  });
});

// -----------------------------------------------------------------------
// WaveLogic: buildQueue でボスエントリが生成されること
// -----------------------------------------------------------------------
describe('WaveLogic.buildQueue() - ボスウェーブ', () => {
  it('Wave 5 のキューはボスエントリ 1 件のみ', () => {
    const queue = WaveLogic.buildQueue(5);
    expect(queue).toHaveLength(1);
    expect(queue[0].type).toBe('boss');
  });

  it('Wave 10 のキューにはボスエントリが含まれる', () => {
    const queue = WaveLogic.buildQueue(10);
    expect(queue.some(e => e.type === 'boss')).toBe(true);
  });
});

// -----------------------------------------------------------------------
// WaveLogic: 通常ウェーブの構成確認
// -----------------------------------------------------------------------
describe('WaveLogic.buildQueue() - 通常ウェーブ', () => {
  it('Wave 1 はレモンのみ 10 体', () => {
    const queue = WaveLogic.buildQueue(1);
    expect(queue.length).toBe(10);
    expect(queue.every(e => e.type === 'lemon')).toBe(true);
  });

  it('Wave 3 はオレンジとグレープの混合', () => {
    const queue = WaveLogic.buildQueue(3);
    const types = queue.map(e => e.type);
    expect(types).toContain('orange');
    expect(types).toContain('grape');
    expect(types).not.toContain('lemon');
  });

  it('全エントリに delay / hpM / spdM が存在する', () => {
    const queue = WaveLogic.buildQueue(2);
    for (const entry of queue) {
      expect(typeof entry.delay).toBe('number');
      expect(typeof entry.hpM).toBe('number');
      expect(typeof entry.spdM).toBe('number');
    }
  });

  it('delay は昇順になっている', () => {
    const queue = WaveLogic.buildQueue(4);
    for (let i = 1; i < queue.length; i++) {
      expect(queue[i].delay).toBeGreaterThanOrEqual(queue[i - 1].delay);
    }
  });
});

// -----------------------------------------------------------------------
// DIFFICULTY: 難易度係数の増加
// -----------------------------------------------------------------------
describe('DIFFICULTY - 難易度係数', () => {
  it('Wave 11 以降の HP 倍率は Wave 1-10 より高い', () => {
    expect(DIFFICULTY.hpMult(11)).toBeGreaterThan(DIFFICULTY.hpMult(1));
  });

  it('Wave 21 の HP 倍率は Wave 11 より高い', () => {
    expect(DIFFICULTY.hpMult(21)).toBeGreaterThan(DIFFICULTY.hpMult(11));
  });

  it('Wave 1-10 の HP 倍率は一定 (1.0)', () => {
    for (let w = 1; w <= 10; w++) {
      expect(DIFFICULTY.hpMult(w)).toBe(1.0);
    }
  });

  it('速度倍率はウェーブが進むほど増加する', () => {
    expect(DIFFICULTY.speedMult(5)).toBeGreaterThan(DIFFICULTY.speedMult(1));
    expect(DIFFICULTY.speedMult(10)).toBeGreaterThan(DIFFICULTY.speedMult(5));
  });

  it('スポーン間隔はウェーブが進むほど短くなる（最小 40 フレーム）', () => {
    expect(DIFFICULTY.spawnInterval(1)).toBeGreaterThan(DIFFICULTY.spawnInterval(10));
    expect(DIFFICULTY.spawnInterval(100)).toBe(40);
  });
});

// -----------------------------------------------------------------------
// WaveLogic.bossHp: ボスHP計算
// -----------------------------------------------------------------------
describe('WaveLogic.bossHp()', () => {
  it('Wave 5 のボス HP は正の整数', () => {
    const hp = WaveLogic.bossHp(5);
    expect(hp).toBeGreaterThan(0);
    expect(Number.isInteger(hp)).toBe(true);
  });

  it('Wave 10 のボス HP は Wave 5 より高い', () => {
    expect(WaveLogic.bossHp(10)).toBeGreaterThan(WaveLogic.bossHp(5));
  });

  it('Wave 11 以降のボス HP には難易度倍率が適用される', () => {
    expect(WaveLogic.bossHp(15)).toBeGreaterThan(WaveLogic.bossHp(5));
  });
});

// -----------------------------------------------------------------------
// ENEMY_POINTS: スコア加算
// -----------------------------------------------------------------------
describe('ENEMY_POINTS - スコア定数', () => {
  it('レモンは 100 点', () => {
    expect(ENEMY_POINTS.lemon).toBe(100);
  });

  it('オレンジは 200 点', () => {
    expect(ENEMY_POINTS.orange).toBe(200);
  });

  it('グレープは 300 点', () => {
    expect(ENEMY_POINTS.grape).toBe(300);
  });

  it('パイナップルボスは 5000 点', () => {
    expect(ENEMY_POINTS.pineapple).toBe(5000);
  });
});

// -----------------------------------------------------------------------
// ScoreTracker: スコア加算ロジック
// -----------------------------------------------------------------------
describe('ScoreTracker - スコア加算', () => {
  it('初期スコアは 0', () => {
    const tracker = new ScoreTracker();
    expect(tracker.score).toBe(0);
  });

  it('敵を倒すとスコアが加算される', () => {
    const tracker = new ScoreTracker();
    tracker.add(ENEMY_POINTS.lemon);
    expect(tracker.score).toBe(100);
  });

  it('複数の敵を倒したスコアが正しく合計される', () => {
    const tracker = new ScoreTracker();
    tracker
      .add(ENEMY_POINTS.lemon)    // 100
      .add(ENEMY_POINTS.orange)   // 200
      .add(ENEMY_POINTS.grape);   // 300
    expect(tracker.score).toBe(600);
  });

  it('ボスを倒すと大量スコアが加算される', () => {
    const tracker = new ScoreTracker();
    tracker.add(ENEMY_POINTS.pineapple);
    expect(tracker.score).toBe(5000);
  });

  it('reset() でスコアが 0 に戻る', () => {
    const tracker = new ScoreTracker();
    tracker.add(1000).reset();
    expect(tracker.score).toBe(0);
  });

  it('1 面クリア時の想定スコア (Wave 1: レモン 10 体) が正しい', () => {
    const tracker = new ScoreTracker();
    for (let i = 0; i < 10; i++) tracker.add(ENEMY_POINTS.lemon);
    expect(tracker.score).toBe(1000);
  });
});
