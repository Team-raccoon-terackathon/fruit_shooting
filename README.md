# Fruit Shooter

フルーツの敵を撃ち落とす縦スクロールシューティングゲームです。  
Phaser 4 + Vite で構築しており、PC・スマホどちらでも遊べます。

## 技術スタック

- [Phaser 4](https://phaser.io/) — ゲームエンジン
- [Vite](https://vitejs.dev/) — ビルドツール

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開いてください。

## ビルド

```bash
npm run build
```

`dist/` フォルダに静的ファイルが出力されます。

## プロジェクト構成

```
src/
├── main.js               # エントリーポイント
├── constants.js          # 定数・ウェーブ設定・難易度パラメータ
├── scenes/
│   ├── BootScene.js      # アセット読み込み
│   ├── TitleScene.js     # タイトル画面
│   ├── GameScene.js      # メインゲームループ
│   ├── BossWarningScene.js
│   └── GameOverScene.js
├── objects/
│   ├── Player.js
│   ├── PowerUp.js
│   └── enemies/
│       ├── BaseEnemy.js
│       ├── LemonEnemy.js
│       ├── OrangeEnemy.js
│       ├── GrapeEnemy.js
│       └── PineappleBoss.js
└── systems/
    ├── BackgroundScroller.js
    ├── WaveManager.js
    └── HUD.js
```

## ゲーム概要

スイカのプレイヤーが種を弾として発射し、押し寄せるフルーツの敵を倒しながらウェーブを突破していきます。  
10 ウェーブごとにボスが出現し、難易度はウェーブが進むにつれて上昇します。

## 操作方法

| 操作 | PC | スマホ |
|---|---|---|
| 移動 | 矢印キー | 画面タップ＆ドラッグ |
| 射撃 | スペースキー / 自動 | タッチ中は自動射撃 |

## 敵キャラクター

| 敵 | 特徴 |
|---|---|
| レモン | 直進してくる基本敵 |
| オレンジ | 弾を撃ってくる |
| グレープ | 弾を撃ってくる・ドロップ率高め |
| パイナップル | ボス。撃破でライフアップをドロップ |

## パワーアップ

| 種類 | 効果 |
|---|---|
| double | 弾数増加 |
| spread | 拡散弾 |
| rapid | 連射速度アップ |
| life | ライフ +1 |
