// EMBERFALL — the world: state, spawning, movement, catches, hits, waves
// and scoring. One rule: catch the falling embers in your lantern, dodge
// the ash shards. Risk pays: a shard that whistles past your lantern scores.
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_Y,
  PLAYER_HALF_WIDTH,
  PLAYER_SPEED,
  PLAYER_RADIUS,
  EMBER_POINTS,
  GOLDEN_EMBER_POINTS,
  NEAR_MISS_POINTS,
  NEAR_MISS_RADIUS,
  COMBO_MAX,
  START_LIVES,
  SHOT_SEED,
  waveQuota,
  waveFallSpeed,
  waveSpawnInterval,
  waveShardChance,
  waveGoldenChance,
} from './config.js';

// A small deterministic RNG so screenshot modes render the same scene twice.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld() {
  const world = {
    phase: 'title', // title | playing | waveclear | gameover
    score: 0,
    lives: START_LIVES,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    caughtThisWave: 0,
    time: 0,
    spawnTimer: 0,
    waveClearTimer: 0,
    deathReason: '',
    playerX: GAME_WIDTH / 2,
    playerFlash: 0, // brief invulnerability glow after a hit
    floaters: [], // popup texts: +10, CLOSE +25, WAVE 2 ...
    embers: [], // falling catchables: {x, y, vy, kind, radius, spin, scored}
    shards: [], // falling hazards: {x, y, vy, radius, spin, nearMissed}
    particles: [], // sparks and bursts
    rng: mulberry32(SHOT_SEED),
    shake: 0,
  };

  function spawnEmber(kind) {
    const speed = waveFallSpeed(world.wave);
    const x = 40 + world.rng() * (GAME_WIDTH - 80);
    const ember = {
      x,
      y: -20,
      vy: speed * (0.85 + world.rng() * 0.4),
      kind: kind || 'ember',
      radius: kind === 'golden' ? 15 : 11,
      spin: world.rng() * Math.PI * 2,
      spinSpeed: (world.rng() - 0.5) * 4,
    };
    world.embers.push(ember);
  }

  function spawnShard() {
    const speed = waveFallSpeed(world.wave);
    world.shards.push({
      x: 40 + world.rng() * (GAME_WIDTH - 80),
      y: -24,
      vy: speed * (0.95 + world.rng() * 0.5),
      radius: 14,
      spin: world.rng() * Math.PI * 2,
      spinSpeed: (world.rng() - 0.5) * 6,
      nearMissed: false,
    });
  }

  function spawnOne() {
    const roll = world.rng();
    if (roll < waveGoldenChance(world.wave)) spawnEmber('golden');
    else if (roll < waveGoldenChance(world.wave) + waveShardChance(world.wave)) spawnShard();
    else spawnEmber('ember');
  }

  function addFloater(x, y, text, color, big) {
    world.floaters.push({ x, y, text, color, big: !!big, age: 0, life: 1.1 });
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = world.rng() * Math.PI * 2;
      const speed = 60 + world.rng() * 220;
      world.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        age: 0,
        life: 0.5 + world.rng() * 0.4,
        color,
        radius: 2 + world.rng() * 3,
      });
    }
  }

  function startWave(wave) {
    world.wave = wave;
    world.caughtThisWave = 0;
    world.spawnTimer = 0.4;
    world.embers.length = 0;
    world.shards.length = 0;
  }

  function startGame() {
    world.phase = 'playing';
    world.score = 0;
    world.lives = START_LIVES;
    world.combo = 0;
    world.bestCombo = 0;
    world.time = 0;
    world.deathReason = '';
    world.floaters.length = 0;
    world.particles.length = 0;
    world.playerX = GAME_WIDTH / 2;
    world.playerFlash = 0;
    startWave(1);
  }

  function endGame(reason) {
    world.phase = 'gameover';
    world.deathReason = reason;
    world.shake = 0;
  }

  function hurtByShard(shard) {
    world.lives -= 1;
    world.combo = 0;
    world.playerFlash = 1.2;
    world.shake = 10;
    burst(world.playerX, PLAYER_Y, '#ff3b4e', 26);
    if (world.lives <= 0) {
      endGame('Struck by a cinder shard!');
    }
    return world.lives <= 0;
  }

  function catchEmber(ember) {
    const isGolden = ember.kind === 'golden';
    world.combo = Math.min(world.combo + 1, COMBO_MAX);
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    const base = isGolden ? GOLDEN_EMBER_POINTS : EMBER_POINTS;
    const gained = base * world.combo;
    world.score += gained;
    world.caughtThisWave += 1;
    burst(ember.x, ember.y, isGolden ? '#ffe066' : '#ffc93c', isGolden ? 22 : 10);
    addFloater(
      ember.x, ember.y - 14,
      `+${gained}${world.combo > 1 ? `  x${world.combo}` : ''}`,
      isGolden ? '#ffe066' : '#fff3b0',
      isGolden,
    );
    if (world.caughtThisWave >= waveQuota(world.wave)) {
      world.phase = 'waveclear';
      world.waveClearTimer = 1.6;
      addFloater(GAME_WIDTH / 2, 190, `WAVE ${world.wave} CLEAR!`, '#37e6c8', true);
    }
    return isGolden;
  }

  function updatePlaying(dt, input, audio) {
    world.time += dt;
    if (world.playerFlash > 0) world.playerFlash -= dt;
    if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);

    // Movement: mouse snaps the lantern in the same frame; keys nudge it.
    if (input.mouseActive && input.mouseX !== null) {
      world.playerX = input.mouseX;
    }
    if (input.left) world.playerX -= PLAYER_SPEED * dt;
    if (input.right) world.playerX += PLAYER_SPEED * dt;
    world.playerX = Math.max(PLAYER_HALF_WIDTH, Math.min(GAME_WIDTH - PLAYER_HALF_WIDTH, world.playerX));

    // Spawning follows the wave curve.
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnOne();
      world.spawnTimer = waveSpawnInterval(world.wave) * (0.8 + world.rng() * 0.4);
    }

    // Embers fall, get caught, or hit the ground and break the combo.
    for (let i = world.embers.length - 1; i >= 0; i--) {
      const ember = world.embers[i];
      ember.y += ember.vy * dt;
      ember.spin += ember.spinSpeed * dt;
      const dx = ember.x - world.playerX;
      const dy = ember.y - PLAYER_Y;
      if (dx * dx + dy * dy < (ember.radius + PLAYER_RADIUS) * (ember.radius + PLAYER_RADIUS)) {
        const golden = catchEmber(ember);
        if (audio) {
          if (golden) audio.playGolden();
          else audio.playCatch(world.combo);
        }
        world.embers.splice(i, 1);
        continue;
      }
      if (ember.y > GAME_HEIGHT + 24) {
        if (world.combo > 0) addFloater(ember.x, GAME_HEIGHT - 40, 'combo lost', '#8f86b8', false);
        world.combo = 0;
        world.embers.splice(i, 1);
      }
    }

    // Shards fall, hurt on contact, or pay a near-miss bonus as they pass.
    for (let i = world.shards.length - 1; i >= 0; i--) {
      const shard = world.shards[i];
      shard.y += shard.vy * dt;
      shard.spin += shard.spinSpeed * dt;
      const dx = shard.x - world.playerX;
      const dy = shard.y - PLAYER_Y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (world.playerFlash <= 0 && dist < shard.radius + PLAYER_RADIUS - 6) {
        world.shards.splice(i, 1);
        if (audio) audio.playHurt();
        if (hurtByShard(shard)) return;
        continue;
      }
      if (!shard.nearMissed && shard.y > PLAYER_Y + 10 && dist < PLAYER_RADIUS + NEAR_MISS_RADIUS) {
        shard.nearMissed = true;
        world.score += NEAR_MISS_POINTS;
        addFloater(shard.x, PLAYER_Y - 46, `CLOSE! +${NEAR_MISS_POINTS}`, '#37e6c8', false);
        burst(shard.x, PLAYER_Y - 20, '#37e6c8', 8);
        if (audio) audio.playNearMiss();
      }
      if (shard.y > GAME_HEIGHT + 30) world.shards.splice(i, 1);
    }

    // Popups rise and fade; sparks drift and fade.
    for (let i = world.floaters.length - 1; i >= 0; i--) {
      const floater = world.floaters[i];
      floater.age += dt;
      floater.y -= 34 * dt;
      if (floater.age >= floater.life) world.floaters.splice(i, 1);
    }
    for (let i = world.particles.length - 1; i >= 0; i--) {
      const particle = world.particles[i];
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 320 * dt;
      if (particle.age >= particle.life) world.particles.splice(i, 1);
    }
  }

  function update(dt, input, audio) {
    if (input.consumeMute() && audio) {
      const muted = audio.toggleMute();
      addFloater(GAME_WIDTH - 90, 60, muted ? 'sound off' : 'sound on', '#8f86b8', false);
    }
    if (world.phase === 'title') {
      world.time += dt;
      if (input.consumeAnyKey() || input.consumeRestart()) {
        if (audio) audio.playStart();
        startGame();
      }
      return;
    }
    if (world.phase === 'playing') {
      updatePlaying(dt, input, audio);
      return;
    }
    if (world.phase === 'waveclear') {
      world.waveClearTimer -= dt;
      for (let i = world.floaters.length - 1; i >= 0; i--) {
        const floater = world.floaters[i];
        floater.age += dt;
        floater.y -= 34 * dt;
        if (floater.age >= floater.life) world.floaters.splice(i, 1);
      }
      if (world.waveClearTimer <= 0) {
        startWave(world.wave + 1);
        world.phase = 'playing';
        addFloater(GAME_WIDTH / 2, 150, `WAVE ${world.wave}`, '#ffc93c', true);
        if (audio) audio.playWaveClear();
      }
      return;
    }
    if (world.phase === 'gameover') {
      if (input.consumeRestart()) {
        if (audio) audio.playStart();
        startGame();
      }
    }
  }

  // Deterministic staged scenes for screenshots: same seed, same picture.
  function stageShot(mode) {
    world.rng = mulberry32(SHOT_SEED);
    world.floaters.length = 0;
    world.particles.length = 0;
    world.embers.length = 0;
    world.shards.length = 0;
    world.time = 0;
    if (mode === 'start') {
      world.phase = 'title';
      world.score = 0;
      world.lives = START_LIVES;
      world.wave = 1;
      world.combo = 0;
      world.playerX = GAME_WIDTH / 2;
      // A few embers drift above the title so the scene reads as a game.
      for (let i = 0; i < 5; i++) {
        spawnEmber('ember');
        world.embers[i].y = 90 + i * 52;
        world.embers[i].x = 180 + i * 220;
      }
      return;
    }
    if (mode === 'play') {
      world.phase = 'playing';
      world.score = 1240;
      world.lives = 2;
      world.wave = 3;
      world.combo = 4;
      world.bestCombo = 5;
      world.caughtThisWave = 7;
      world.playerX = 640;
      // A busy mid-wave moment: embers to catch, shards to dodge, one close call.
      const emberSpots = [
        { x: 420, y: 150 }, { x: 620, y: 96 }, { x: 760, y: 190 },
        { x: 900, y: 120 }, { x: 300, y: 230 }, { x: 1020, y: 210 },
      ];
      emberSpots.forEach((spot) => {
        spawnEmber('ember');
        const ember = world.embers[world.embers.length - 1];
        ember.x = spot.x;
        ember.y = spot.y;
      });
      spawnEmber('golden');
      const golden = world.embers[world.embers.length - 1];
      golden.x = 560;
      golden.y = 250;
      const shardSpots = [
        { x: 700, y: 300 }, { x: 520, y: 180 }, { x: 1080, y: 320 },
      ];
      shardSpots.forEach((spot) => {
        spawnShard();
        const shard = world.shards[world.shards.length - 1];
        shard.x = spot.x;
        shard.y = spot.y;
      });
      addFloater(700, 330, 'CLOSE! +25', '#37e6c8', false);
      addFloater(880, 130, '+40  x4', '#fff3b0', false);
      burst(560, 250, '#ffe066', 12);
      return;
    }
    if (mode === 'end') {
      world.phase = 'gameover';
      world.score = 1840;
      world.lives = 0;
      world.wave = 4;
      world.combo = 0;
      world.bestCombo = 6;
      world.caughtThisWave = 3;
      world.deathReason = 'Struck by a cinder shard!';
      world.playerX = 640;
      burst(640, PLAYER_Y, '#ff3b4e', 20);
      return;
    }
    world.phase = 'title';
  }

  return {
    world,
    startGame,
    update,
    stageShot,
    waveQuota,
  };
}
