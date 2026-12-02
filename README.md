# EMBERFALL

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/prabowo888888-cmyk/arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/prabowo888888-cmyk/arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Night has fallen over the ridge, and the sky is raining fire. In EMBERFALL you
are the lantern keeper of a small hilltop town: a basket of warm light in your
hands, and above you a storm of falling sparks. Your job is simple to learn
and hard to master — scoop the golden embers out of the air, and let nothing
sharp touch your lantern.

Every ember you catch feeds your combo, and the combo multiplies every point
you earn, so a steady hand is worth more than a lucky one. The danger is the
cinder shards: jagged red fragments that tumble down between the embers. One
touch costs a lantern, and you carry only three. But courage has its own
reward — a shard that whistles past your lantern without hitting it pays a
near-miss bonus, so the boldest catches are the ones taken closest to the
edge. Golden embers are rare and worth five times a normal one; grab them
when you see them.

Each wave asks you to catch a few more embers than the last, and the sky
answers by falling faster and thicker. Patterns stay readable — you can
always see what is coming — but the gaps between the shards get narrower,
and the game keeps asking for one more brave reach. When a wave is cleared
the next one begins at once, with no pause to hide in.

## How to play

- **Move:** mouse, or the Left / Right arrow keys (A / D work too). The
  lantern follows your pointer in the same frame.
- **Catch:** let a gold ember fall into the lantern bowl. Missing one breaks
  your combo, so keep your eyes on the stragglers.
- **Dodge:** red cinder shards cost one life. Three lives, then the night
  takes the lantern.
- **Near miss:** let a shard pass close by for +25 bonus points.
- **Restart:** press R or click — the game starts again instantly, no menus
  in the way.
- **Mute:** press M to silence the sounds.

The score sits at the top of the screen, your remaining lanterns in the
upper-left corner, and the wave number in the upper-right. When the game
ends, the final score is shown large in the middle of the screen, with the
reason the run ended and the best combo you reached.

## Running it

Serve the `game/` folder with any static server and open `index.html` in a
desktop browser — for example, from inside the `game/` folder:

```sh
python3 -m http.server 8080
```

then open http://localhost:8080. The game needs no network: every sound is
synthesized in the browser with WebAudio, and every sprite is drawn on the
canvas. No files are loaded from outside the game folder.

## Layout

- `game/index.html` — the page, canvas and styles
- `game/src/config.js` — tuning: speeds, quotas, points and palette
- `game/src/input.js` — keyboard and mouse, answered in the same frame
- `game/src/audio.js` — synthesized WebAudio effects, no audio files
- `game/src/world.js` — state, spawning, catches, hits, waves and scoring
- `game/src/render.js` — canvas drawing: sky, lantern, embers, shards, HUD
- `game/src/main.js` — bootstrap and the frame loop
- `main.ts` — copies the game and its screenshots to `/output` and writes
  the dossier with the vendored make.fun library
- `screenshots/` — real renders of the game: title, gameplay, game over

## License

MIT — see [LICENSE](LICENSE).
