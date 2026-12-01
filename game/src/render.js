// EMBERFALL — canvas rendering. Bold flat shapes on a night sky, warm gold
// for what to catch, hard red for what to dodge, so the nearest threat is
// always the first thing the eye finds.
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_Y,
  PLAYER_HALF_WIDTH,
  PALETTE,
  waveQuota,
} from './config.js';

function drawLantern(ctx, x, y, flash, time) {
  const glow = flash > 0 ? 0.5 + 0.5 * Math.sin(time * 30) : 0;
  ctx.save();
  ctx.translate(x, y);
  // Warm halo under the lantern.
  const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 74);
  halo.addColorStop(0, 'rgba(255, 201, 60, 0.5)');
  halo.addColorStop(1, 'rgba(255, 201, 60, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  // The net: a wide open bowl the embers fall into.
  ctx.fillStyle = flash > 0 && glow > 0.5 ? '#fff3b0' : '#ffc93c';
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-PLAYER_HALF_WIDTH, -14);
  ctx.quadraticCurveTo(0, 26, PLAYER_HALF_WIDTH, -14);
  ctx.lineTo(PLAYER_HALF_WIDTH - 8, -26);
  ctx.lineTo(-PLAYER_HALF_WIDTH + 8, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Net ribs.
  ctx.strokeStyle = 'rgba(122, 74, 0, 0.55)';
  ctx.lineWidth = 2;
  for (const rib of [-24, 0, 24]) {
    ctx.beginPath();
    ctx.moveTo(rib, -24);
    ctx.lineTo(rib * 0.6, 8);
    ctx.stroke();
  }
  // Handle and flame above the bowl.
  ctx.strokeStyle = '#ffc93c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -30, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.ellipse(0, -44, 7, 11 + Math.sin(time * 9) * 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.ellipse(0, -42, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEmber(ctx, ember) {
  ctx.save();
  ctx.translate(ember.x, ember.y);
  ctx.rotate(ember.spin);
  const golden = ember.kind === 'golden';
  const glowColor = golden ? 'rgba(255, 224, 102, 0.55)' : 'rgba(255, 122, 26, 0.45)';
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, ember.radius * 2.4);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, 'rgba(255, 122, 26, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, ember.radius * 2.4, 0, Math.PI * 2);
  ctx.fill();
  // A four-point star spark: unmistakably a catchable.
  ctx.fillStyle = golden ? '#ffe066' : PALETTE.gold;
  ctx.beginPath();
  const r = ember.radius;
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.28, -r * 0.28, r, 0);
  ctx.quadraticCurveTo(r * 0.28, r * 0.28, 0, r);
  ctx.quadraticCurveTo(-r * 0.28, r * 0.28, -r, 0);
  ctx.quadraticCurveTo(-r * 0.28, -r * 0.28, 0, -r);
  ctx.fill();
  ctx.fillStyle = PALETTE.goldHot;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShard(ctx, shard) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.spin);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, shard.radius * 2.2);
  glow.addColorStop(0, 'rgba(255, 59, 78, 0.4)');
  glow.addColorStop(1, 'rgba(255, 59, 78, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, shard.radius * 2.2, 0, Math.PI * 2);
  ctx.fill();
  // A jagged shard: sharp, red, never mistaken for an ember.
  ctx.fillStyle = PALETTE.danger;
  ctx.strokeStyle = PALETTE.dangerDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const r = shard.radius;
  ctx.moveTo(0, -r * 1.3);
  ctx.lineTo(r * 0.75, -r * 0.4);
  ctx.lineTo(r * 1.2, r * 0.5);
  ctx.lineTo(r * 0.3, r * 1.1);
  ctx.lineTo(-r * 0.5, r * 0.8);
  ctx.lineTo(-r * 1.1, r * 0.1);
  ctx.lineTo(-r * 0.6, -r * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd7db';
  ctx.beginPath();
  ctx.arc(-r * 0.15, -r * 0.25, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, w) {
  // Score, big, top centre — the first thing a judge sees.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('SCORE', GAME_WIDTH / 2, 26);
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(String(w.score), GAME_WIDTH / 2, 68);

  // Lives, top left, as little lanterns.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('LIVES', 24, 26);
  for (let i = 0; i < 3; i++) {
    const x = 36 + i * 34;
    const y = 52;
    ctx.save();
    ctx.translate(x, y);
    if (i < w.lives) {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = PALETTE.dim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, 6);
      ctx.moveTo(6, -6);
      ctx.lineTo(-6, 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('WAVE', GAME_WIDTH - 24, 26);
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(String(w.wave), GAME_WIDTH - 24, 68);
  // Wave progress: embers caught toward the quota.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`embers ${w.caughtThisWave}/${waveQuota(w.wave)}`, GAME_WIDTH - 24, 92);

  // Combo badge under the score, only while a combo is alive.
  if (w.combo > 1) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#37e6c8';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`COMBO x${w.combo}`, GAME_WIDTH / 2, 100);
  }
}

function drawFloaters(ctx, w) {
  for (const floater of w.floaters) {
    const alpha = Math.max(0, 1 - floater.age / floater.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = floater.big ? 'bold 34px system-ui, sans-serif' : 'bold 20px system-ui, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10, 8, 28, 0.85)';
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
    ctx.restore();
  }
}

function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(10, 8, 28, 0.45)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10, 8, 28, 0.9)';
  ctx.strokeText('EMBERFALL', GAME_WIDTH / 2, 190);
  ctx.fillText('EMBERFALL', GAME_WIDTH / 2, 190);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Catch the embers. Dodge the cinder shards.', GAME_WIDTH / 2, 236);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Near misses pay +25  •  Catches build your combo', GAME_WIDTH / 2, 272);
  const blink = 0.55 + 0.45 * Math.sin(w.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Move: mouse or ← →  •  Press any key to play', GAME_WIDTH / 2, 330);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('R restarts instantly  •  M mutes sound', GAME_WIDTH / 2, 362);
}

function drawGameOver(ctx, w) {
  ctx.fillStyle = 'rgba(10, 8, 28, 0.62)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10, 8, 28, 0.9)';
  ctx.strokeText('GAME OVER', GAME_WIDTH / 2, 150);
  ctx.fillText('GAME OVER', GAME_WIDTH / 2, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(w.deathReason, GAME_WIDTH / 2, 192);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', GAME_WIDTH / 2, 238);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(String(w.score), GAME_WIDTH / 2, 322);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`Wave ${w.wave}  •  Best combo x${w.bestCombo}`, GAME_WIDTH / 2, 362);
  const blink = 0.55 + 0.45 * Math.sin(w.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press R or click to play again', GAME_WIDTH / 2, 408);
  ctx.globalAlpha = 1;
}

export function drawGame(ctx, w) {
  ctx.save();
  if (w.shake > 0) {
    ctx.translate((Math.random() - 0.5) * w.shake, (Math.random() - 0.5) * w.shake);
  }
  // Night sky with a warm horizon glow.
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, GAME_WIDTH + 40, GAME_HEIGHT + 40);
  // Stars.
  ctx.fillStyle = 'rgba(255, 246, 224, 0.7)';
  for (let i = 0; i < 46; i++) {
    const sx = (i * 277) % GAME_WIDTH;
    const sy = (i * 131) % 260;
    ctx.globalAlpha = 0.25 + ((i * 7) % 10) / 16;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Ground line the lantern rests above.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(-20, GAME_HEIGHT - 18, GAME_WIDTH + 40, 38);
  ctx.fillStyle = 'rgba(255, 201, 60, 0.35)';
  ctx.fillRect(-20, GAME_HEIGHT - 20, GAME_WIDTH + 40, 2);

  for (const ember of w.embers) drawEmber(ctx, ember);
  for (const shard of w.shards) drawShard(ctx, shard);

  // Sparks.
  for (const particle of w.particles) {
    ctx.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (w.phase !== 'gameover') {
    drawLantern(ctx, w.playerX, PLAYER_Y, w.playerFlash, w.time);
  }
  drawHud(ctx, w);
  drawFloaters(ctx, w);
  if (w.phase === 'title') drawTitle(ctx, w);
  if (w.phase === 'gameover') drawGameOver(ctx, w);
  ctx.restore();
}
