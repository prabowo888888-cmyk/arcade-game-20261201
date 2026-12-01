// EMBERFALL — bootstrap: canvas, input, audio, the world, and the frame
// loop. A `?shot=` query stages one fixed scene for screenshots instead of
// starting the live game.
import { GAME_WIDTH, GAME_HEIGHT } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { drawGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const input = createInput(canvas);
const audio = createAudio();
const { world, update, stageShot } = createWorld();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let shotMode = false;
if (shot === 'start' || shot === 'play' || shot === 'end') {
  shotMode = true;
  stageShot(shot);
}

// Unlock audio on the first gesture so browsers allow sound.
window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true });

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shotMode) update(dt, input, audio);
  drawGame(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
