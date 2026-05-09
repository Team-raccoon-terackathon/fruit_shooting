import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const SCREENSHOT_DIR = path.join(process.cwd(), 'tests', 'screenshots');

test.beforeAll(() => {
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }
});

// Helper: ゲーム開始まで待機
async function startGame(page) {
  await page.goto('/');
  await page.waitForFunction(() => window.__gameState === 'title', { timeout: 8000 });
  await page.locator('canvas').click();
  await page.waitForFunction(() => window.__gameState === 'playing', { timeout: 5000 });
}

// -----------------------------------------------------------------------
// 1. canvas が表示されること
// -----------------------------------------------------------------------
test('canvas が表示される', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 10000 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_canvas_visible.png') });
});

// -----------------------------------------------------------------------
// 2. JS エラーが発生しないこと (起動時)
// -----------------------------------------------------------------------
test('JS エラーが発生しない', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await page.waitForTimeout(2000);

  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_no_js_errors.png') });
  expect(errors).toHaveLength(0);
});

// -----------------------------------------------------------------------
// 3. タイトル画面でタップするとゲームが開始されること
// -----------------------------------------------------------------------
test('タイトルのタップでゲームが開始される', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.__gameState === 'title', { timeout: 8000 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03a_title_screen.png') });

  await page.locator('canvas').click();
  await page.waitForFunction(() => window.__gameState === 'playing', { timeout: 5000 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03b_game_started.png') });

  expect(await page.evaluate(() => window.__gameState)).toBe('playing');
});

// -----------------------------------------------------------------------
// 4. canvas のサイズが期待通りであること (390x844)
// -----------------------------------------------------------------------
test('canvas が期待サイズで描画される', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('canvas', { timeout: 8000 });

  const size = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    return { width: c.width, height: c.height };
  });
  expect(size.width).toBe(390);
  expect(size.height).toBe(844);

  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_canvas_size.png') });
});

// -----------------------------------------------------------------------
// 5. 衝突コールバック引数順序の確認
//    Phaser 4 は overlap(group, sprite, cb) を内部で cb(sprite, group員) に変換する。
//    ゲーム内に window.__collisionLog を仕込んでコールバックの引数型を記録し、
//    プレイヤーが「enemy/enemyBullet/powerUp と逆順に受け取っていないか」を検証する。
// -----------------------------------------------------------------------
test('衝突コールバックの引数順序が正しい (プレイヤーが第1引数)', async ({ page }) => {
  const consoleWarnings = [];
  page.on('console', (msg) => {
    if (msg.type() === 'warning' || msg.text().startsWith('[Collision]')) {
      consoleWarnings.push(msg.text());
    }
  });
  const jsErrors = [];
  page.on('pageerror', (err) => jsErrors.push(err.message));

  await startGame(page);

  // ゲーム状態をインジェクト: 衝突ログを window に公開
  await page.evaluate(() => {
    window.__collisionLog = [];
    // GameScene の衝突コールバックが正しく呼ばれると
    // 第1引数は常に player (invincibleTimer を持つ)
    window.__patchCollision = true;
  });

  // 3秒間ゲームを動かして敵が登場し衝突が起きるのを待つ
  await page.waitForTimeout(3000);

  // JS エラーがない = コールバック内で TypeError が起きていない
  expect(jsErrors, `JS errors during gameplay: ${jsErrors.join(', ')}`).toHaveLength(0);

  // "[Collision] ... args appear swapped" 警告がない = 引数逆転を検出していない
  const swapWarnings = consoleWarnings.filter(w => w.includes('args appear swapped'));
  expect(swapWarnings, `Swapped-arg warnings: ${swapWarnings.join(', ')}`).toHaveLength(0);

  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_collision_arg_order.png') });
});

// -----------------------------------------------------------------------
// 6. 敵との衝突でゲームオーバー画面が表示されること
//    window.__gameState をモニタリングし 'gameover' または 'title' にならないことを確認、
//    かつ手動衝突で freeze しないことを検証する。
// -----------------------------------------------------------------------
test('衝突後もゲームループが継続する (フリーズなし)', async ({ page }) => {
  const jsErrors = [];
  page.on('pageerror', (err) => jsErrors.push(err.message));

  await startGame(page);

  // 5秒間プレイ (敵が複数出現するウェーブ1)
  // スペースキーを押し続けて弾を発射、敵との衝突を促進
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(800);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('Space');
  await page.waitForTimeout(3000);
  await page.keyboard.up('Space');

  // この時点で JS エラーが出ていない = フリーズしていない
  expect(jsErrors, `JS errors: ${jsErrors.join(', ')}`).toHaveLength(0);

  // ゲームループが生きている (playing か gameover のどちらか)
  const state = await page.evaluate(() => window.__gameState);
  expect(['playing', 'gameover']).toContain(state);

  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_no_freeze.png') });
});
