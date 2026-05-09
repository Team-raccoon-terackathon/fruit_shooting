import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  create() {
    this._genWatermelon();
    this._genSeed();
    this._genLemon();
    this._genOrange();
    this._genGrape();
    this._genPineapple();
    this._genEnemyBullet();
    this._genPowerUps();
    this._genLeaves();
    this._genHeart();
    this.scene.start('TitleScene');
  }

  // ---- Player: watermelon slice ----
  _genWatermelon() {
    const size = 60;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const cx = size / 2, cy = size / 2, r = 26;

    // Green outer rind (half circle top)
    g.fillStyle(0x2d8a4e);
    g.beginPath();
    g.arc(cx, cy, r, Math.PI, 0, false);
    g.lineTo(cx + r, cy);
    g.lineTo(cx - r, cy);
    g.closePath();
    g.fillPath();

    // White inner rind
    g.fillStyle(0xe8f5e1);
    g.beginPath();
    g.arc(cx, cy, r - 4, Math.PI, 0, false);
    g.lineTo(cx + r - 4, cy);
    g.lineTo(cx - r + 4, cy);
    g.closePath();
    g.fillPath();

    // Red flesh
    g.fillStyle(0xff4d6d);
    g.beginPath();
    g.arc(cx, cy, r - 7, Math.PI, 0, false);
    g.lineTo(cx + r - 7, cy);
    g.lineTo(cx - r + 7, cy);
    g.closePath();
    g.fillPath();

    // Seeds — Phaser 4: use fillEllipse() instead of path ellipse()
    g.fillStyle(0x1a1a1a);
    const seeds = [[-9,-10],[0,-14],[9,-10],[-5,-5],[5,-5]];
    for (const [sx, sy] of seeds) {
      g.fillEllipse(cx + sx, cy + sy, 4, 7);
    }

    // Eyes
    g.fillStyle(0x1a1a1a);
    g.fillCircle(cx - 8, cy - 7, 3);
    g.fillCircle(cx + 8, cy - 7, 3);
    g.fillStyle(0xffffff);
    g.fillCircle(cx - 6, cy - 8, 1.5);
    g.fillCircle(cx + 10, cy - 8, 1.5);

    // Smile
    g.lineStyle(2, 0x1a1a1a);
    g.beginPath();
    g.arc(cx, cy - 3, 7, 0.15 * Math.PI, 0.85 * Math.PI, false);
    g.strokePath();

    g.generateTexture('player', size, size);
    g.destroy();
  }

  // ---- Player bullet: seed ----
  _genSeed() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1a1a1a);
    g.fillEllipse(6, 10, 9, 16);
    g.fillStyle(0x555555);
    g.fillCircle(5, 7, 2);
    g.generateTexture('seed', 12, 20);
    g.destroy();
  }

  // ---- Lemon enemy ----
  _genLemon() {
    const size = 50;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const cx = size / 2, cy = size / 2;

    // Body
    g.fillStyle(0xf7e733);
    g.fillEllipse(cx, cy, 28, 40);

    // Outline
    g.lineStyle(2, 0xb8a000);
    g.strokeEllipse(cx, cy, 28, 40);

    // Nubs
    g.fillStyle(0xd4c400);
    g.fillEllipse(cx - 15, cy, 10, 6);
    g.fillEllipse(cx + 15, cy, 10, 6);

    // Angry eyes
    g.fillStyle(0x333333);
    g.fillCircle(cx - 6, cy - 6, 3);
    g.fillCircle(cx + 6, cy - 6, 3);

    // Eyebrows (angry)
    g.lineStyle(2, 0x333333);
    g.beginPath();
    g.moveTo(cx - 10, cy - 11);
    g.lineTo(cx - 2, cy - 9);
    g.strokePath();
    g.beginPath();
    g.moveTo(cx + 10, cy - 11);
    g.lineTo(cx + 2, cy - 9);
    g.strokePath();

    // Frown
    g.beginPath();
    g.arc(cx, cy + 4, 7, 0.2 * Math.PI, 0.8 * Math.PI, false);
    g.strokePath();

    g.generateTexture('lemon', size, size);
    g.destroy();
  }

  // ---- Orange enemy ----
  _genOrange() {
    const size = 54;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const cx = size / 2, cy = size / 2, r = 22;

    g.fillStyle(0xff8c00);
    g.fillCircle(cx, cy, r);

    // Segments
    g.lineStyle(1.5, 0xc85a00, 0.5);
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      g.strokePath();
    }

    // Outline
    g.lineStyle(2, 0xc85a00);
    g.strokeCircle(cx, cy, r);

    // Stem
    g.fillStyle(0x4a7c1a);
    g.fillRect(cx - 2, cy - r - 6, 4, 8);

    // Angry eyes
    g.fillStyle(0x1a0000);
    g.fillCircle(cx - 7, cy - 5, 4);
    g.fillCircle(cx + 7, cy - 5, 4);
    g.fillStyle(0xffffff);
    g.fillCircle(cx - 5, cy - 6, 1.5);
    g.fillCircle(cx + 9, cy - 6, 1.5);

    g.generateTexture('orange', size, size);
    g.destroy();
  }

  // ---- Grape enemy (cluster of 3) ----
  _genGrape() {
    const size = 58;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const cx = size / 2, cy = size / 2;

    const balls = [
      { x: cx - 12, y: cy + 8 },
      { x: cx + 12, y: cy + 8 },
      { x: cx,      y: cy - 8 },
    ];

    for (const b of balls) {
      g.fillStyle(0x7b2d8b);
      g.fillCircle(b.x, b.y, 16);
      g.lineStyle(2, 0x4a1a55);
      g.strokeCircle(b.x, b.y, 16);
      // Shine
      g.fillStyle(0xc084d1, 0.6);
      g.fillCircle(b.x - 5, b.y - 5, 5);
    }

    // Eyes on top grape
    g.fillStyle(0x1a0000);
    g.fillCircle(cx - 5, cy - 14, 3);
    g.fillCircle(cx + 5, cy - 14, 3);

    // Stem
    g.lineStyle(2.5, 0x4a7c1a);
    g.beginPath();
    g.moveTo(cx, cy - 22);
    g.lineTo(cx, cy - 32);
    g.strokePath();

    g.generateTexture('grape', size, size);
    g.destroy();
  }

  // ---- Pineapple boss ----
  _genPineapple() {
    const w = 100, h = 130;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const cx = w / 2, cy = h / 2 + 10;

    // Body
    g.fillStyle(0xf5c518);
    g.fillEllipse(cx, cy, 80, 90);

    // Skin pattern (diamonds)
    g.lineStyle(1.5, 0xc49a00, 0.6);
    for (let row = -3; row <= 4; row++) {
      for (let col = -2; col <= 2; col++) {
        const px = cx + col * 17 + (row % 2) * 8;
        const py = cy + row * 14 - 5;
        g.beginPath();
        g.moveTo(px, py - 7);
        g.lineTo(px + 7, py);
        g.lineTo(px, py + 7);
        g.lineTo(px - 7, py);
        g.closePath();
        g.strokePath();
      }
    }

    // Crown leaves
    g.fillStyle(0x2d8a4e);
    const leafAngles = [-38, -22, -8, 8, 22, 38];
    for (const deg of leafAngles) {
      const rad = deg * Math.PI / 180;
      const bx = cx + Math.sin(rad) * 12;
      const by = cy - 46;
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx - 8 * Math.cos(rad) - Math.sin(rad) * 20,
               by - 8 * Math.sin(rad) + Math.cos(rad) * 20);
      g.lineTo(bx + Math.sin(rad) * 36, by - Math.cos(rad) * 36);
      g.lineTo(bx + 8 * Math.cos(rad) - Math.sin(rad) * 20,
               by + 8 * Math.sin(rad) + Math.cos(rad) * 20);
      g.closePath();
      g.fillPath();
    }

    // Eyes
    g.fillStyle(0x1a0000);
    g.fillCircle(cx - 18, cy - 5, 10);
    g.fillCircle(cx + 18, cy - 5, 10);
    g.fillStyle(0xffffff);
    g.fillCircle(cx - 14, cy - 8, 4);
    g.fillCircle(cx + 22, cy - 8, 4);

    // Outline
    g.lineStyle(3, 0xc49a00);
    g.strokeEllipse(cx, cy, 80, 90);

    g.generateTexture('pineapple', w, h);
    g.destroy();
  }

  // ---- Enemy bullet ----
  _genEnemyBullet() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xff3333);
    g.fillCircle(6, 6, 6);
    g.fillStyle(0xff9999, 0.6);
    g.fillCircle(4, 4, 3);
    g.generateTexture('enemyBullet', 12, 12);
    g.destroy();
  }

  // ---- Power-ups ----
  _genPowerUps() {
    const types = [
      { key: 'pu_double', color: 0xffdd00 },
      { key: 'pu_spread', color: 0x00ddff },
      { key: 'pu_rapid',  color: 0xff6600 },
      { key: 'pu_life',   color: 0xff4d6d },
    ];

    for (const t of types) {
      const size = 32;
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(t.color);
      g.fillCircle(size / 2, size / 2, 14);
      g.lineStyle(2, 0xffffff, 0.8);
      g.strokeCircle(size / 2, size / 2, 14);
      g.generateTexture(t.key, size, size);
      g.destroy();
    }
  }

  // ---- Background leaves ----
  _genLeaves() {
    const defs = [
      { key: 'leaf0', size: 60, color: 0x1a4a2e },
      { key: 'leaf1', size: 44, color: 0x2d6a4e },
      { key: 'leaf2', size: 30, color: 0x52b788 },
    ];
    for (const d of defs) {
      const s = d.size;
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Phaser 4: bezierCurveTo removed — use fillEllipse for leaf silhouette
      g.fillStyle(d.color, 0.7);
      g.fillEllipse(s / 2, s / 2, s * 0.55, s * 0.95);
      g.generateTexture(d.key, s, s);
      g.destroy();
    }
  }

  // ---- Heart (life icon) ----
  _genHeart() {
    const size = 22;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xff4d6d);
    const cx = size / 2, cy = size / 2;
    // Phaser 4: bezierCurveTo removed — approximate with two circles + triangle
    g.fillCircle(cx - 4, cy - 1, 5);
    g.fillCircle(cx + 4, cy - 1, 5);
    g.beginPath();
    g.moveTo(cx - 8, cy - 1);
    g.lineTo(cx + 8, cy - 1);
    g.lineTo(cx, cy + 8);
    g.closePath();
    g.fillPath();
    g.generateTexture('heart', size, size);
    g.destroy();
  }
}
