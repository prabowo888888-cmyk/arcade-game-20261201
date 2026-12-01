// EMBERFALL — tuning table. Every number that shapes difficulty lives here
// so the wave curve can be retuned without touching the world logic.
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 480;

export const PLAYER_Y = 428;
export const PLAYER_HALF_WIDTH = 46;
export const PLAYER_SPEED = 620; // pixels per second, keyboard
export const PLAYER_RADIUS = 30; // catch / hit circle around the lantern

export const GRAVITY_FALL = 1.0;
export const EMBER_POINTS = 10;
export const GOLDEN_EMBER_POINTS = 50;
export const NEAR_MISS_POINTS = 25;
export const NEAR_MISS_RADIUS = 34; // a shard passing this close pays for risk
export const COMBO_MAX = 8;

export const START_LIVES = 3;
export const EMBER_GROUND_PENALTY = 0; // a dropped ember only breaks the combo

// Wave curve: wave n asks for quota embers, spawns faster and falls faster.
export function waveQuota(wave) {
  return 8 + wave * 2;
}
export function waveFallSpeed(wave) {
  return 150 + wave * 26;
}
export function waveSpawnInterval(wave) {
  return Math.max(0.34, 0.95 - wave * 0.07);
}
export function waveShardChance(wave) {
  return Math.min(0.42, 0.16 + wave * 0.03);
}
export function waveGoldenChance(wave) {
  return wave >= 2 ? 0.06 : 0.0;
}

// Fixed palette: night sky, warm ember gold, danger red, calm teal.
export const PALETTE = {
  skyTop: '#0d1030',
  skyBottom: '#2b1a4d',
  ground: '#1a0f2e',
  gold: '#ffc93c',
  goldHot: '#fff3b0',
  emberOrange: '#ff7a1a',
  danger: '#ff3b4e',
  dangerDark: '#a31226',
  teal: '#37e6c8',
  cream: '#fff6e0',
  dim: '#8f86b8',
  panel: 'rgba(10, 8, 28, 0.72)',
};

export const SHOT_SEED = 20261201;
