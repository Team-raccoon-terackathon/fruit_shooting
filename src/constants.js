export const WIDTH = 390;
export const HEIGHT = 844;

export const COLORS = {
  // Player (watermelon)
  WM_SKIN:    0x2d8a4e,
  WM_RIND:    0xe8f5e1,
  WM_FLESH:   0xff4d6d,
  WM_SEED:    0x1a1a1a,

  // Lemon
  LEMON_BODY: 0xf7e733,
  LEMON_SPOT: 0xb8a000,

  // Orange
  ORANGE_BODY: 0xff8c00,
  ORANGE_LINE: 0xc85a00,

  // Grape
  GRAPE_BODY:  0x7b2d8b,
  GRAPE_SHINE: 0xc084d1,

  // Pineapple
  PINE_BODY:   0xf5c518,
  PINE_CROWN:  0x2d8a4e,

  // Bullets
  SEED_COLOR:  0x1a1a1a,
  ENEMY_BULLET: 0xff3333,

  // Background
  BG_BASE:    0x0d1b0f,
  BG_LEAF0:   0x1a4a2e,
  BG_LEAF1:   0x2d6a4e,
  BG_LEAF2:   0x52b788,

  // UI
  SCORE_TEXT: 0xffffff,
  WAVE_TEXT:  0xf7e733,
  HEART:      0xff4d6d,
};

export const WAVES = [
  // wave 1-10
  { lemons: 10, oranges: 0, grapes: 0, boss: false },
  { lemons: 8,  oranges: 3, grapes: 0, boss: false },
  { lemons: 0,  oranges: 5, grapes: 4, boss: false },
  { lemons: 3,  oranges: 4, grapes: 4, boss: false },
  { lemons: 0,  oranges: 0, grapes: 0, boss: true  },
  { lemons: 12, oranges: 5, grapes: 0, boss: false },
  { lemons: 5,  oranges: 8, grapes: 6, boss: false },
  { lemons: 10, oranges: 5, grapes: 8, boss: false },
  { lemons: 6,  oranges: 8, grapes: 8, boss: false },
  { lemons: 0,  oranges: 0, grapes: 0, boss: true  },
];

export const DIFFICULTY = {
  hpMult:     (wave) => 1 + Math.floor((wave - 1) / 10) * 0.15,
  speedMult:  (wave) => 1 + wave * 0.025,
  spawnInterval: (wave) => Math.max(40, 120 - wave * 5),
};

export const ENEMY_POINTS = {
  lemon:     100,
  orange:    200,
  grape:     300,
  pineapple: 5000,
};

export const POWER_LEVELS = [
  { bullets: 1, spread: 0,    cooldown: 22 },
  { bullets: 2, spread: 0,    cooldown: 20 },
  { bullets: 3, spread: 15,   cooldown: 18 },
  { bullets: 3, spread: 15,   cooldown: 10 },
  { bullets: 5, spread: 25,   cooldown: 8  },
];
