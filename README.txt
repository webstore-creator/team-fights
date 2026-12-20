COLOR CLASH v0.20

Open index.html in a browser. No build step, no dependencies.

v0.20 CHANGES
- GAME END: the game ends only when ONE team owns ALL 24 cannons (not when all tiles are taken).
  The whole window turns pitch black, the winner is announced, and a 30 s countdown runs
  (NEXT_GAME_SECONDS). Then a fresh game starts automatically, every time. No input needed.
- MUSIC: music.mp3 (same folder as index.html) starts with the game and restarts from 0 on every new
  game. Pause pauses it, Reset/game over stops it. "Music on/off" button mutes. Replace music.mp3 to change the song.
  Note: browsers only allow audio after the first click/tap, so press Start once; later auto-restarts then keep playing music.
- PHONE: portrait = map on top (true 3:2), Pinklo chamber fills the rest; landscape = side by side;
  tablets handled; uses dynamic viewport height; 40px touch targets; no stretching, no scrolling.
  The chamber world widens for wide panels so they are filled too (no black bands).
- FULL SCREEN on phones: uses the real Fullscreen API when available; on iPhone (no API) it falls back to a
  full-window mode. On touch devices an "Exit full screen" button appears in the Pinklo header. PC: Esc.
- FULL SCREEN also requests the Screen Wake Lock API to keep supported mobile browsers from dimming the
  display. The browser must support Wake Lock and the page must be open over HTTPS; the browser or
  battery-saver settings can still revoke it.

v0.19 CHANGES
- Map balls now bounce off the map border (and corners) instead of being deleted. Straight-line, no gravity;
  only the wall-facing velocity component flips. Shot lifetime raised (SHOT_LIFE) so balls are not silently
  removed by a timer; they are only removed when they capture a tile.

v0.18 CHANGES (cannon release)
- fire() no longer creates balls. It adds to a per-cannon queue (pend[i]). Each cannon releases ONE ball at a
  time; the ball is created only at its release moment, using the barrel's CURRENT angle (+-0.14 rad jitter),
  so a big stack sprays around as the cannon rotates instead of all flying the same way.
  Release gap: 7 frames, 4 when >100 waiting, 2 when >500 waiting (still strictly one at a time).
- Cannons are drawn ABOVE the balls (on the shot layer). Balls start inside the barrel, slightly small, and
  grow to full size as they leave the muzzle, so they look like they come out of the cannon.
- The number under a cannon = stored balls + balls still waiting to be released.
  (To show only store[i], change store[i]+pend[i] to store[i] in drawCannons.)
- Shots keep the owner's colour at the time of release and the original Pinklo identity (pinklo field).

v0.17 CHANGES (presentation + coordinate system only; gameplay mechanics untouched)

Pinklo chamber
- The chamber now fills its whole sidebar panel (everything below the header).
  Old: a fixed 620x620 square canvas sitting in a tall narrow panel = large empty black area.
- Logical physics world has a fixed width (WORLD_W = 400); its height is derived from the real
  panel aspect ratio (WORLD.h). One uniform scale (WORLD.scale) maps world -> screen, so circles stay
  circles and nothing is ever stretched.
- The canvas backing store = CSS size x devicePixelRatio (crisp on HiDPI), redrawn through a single
  setTransform. A ResizeObserver re-lays-out on window resize / fullscreen / zoom. Balls keep their
  x, y, vx, vy across a resize (x is in fixed-width world units; only the world height changes).
- Pegs are generated from the world size into ONE array (pegs[]). Drawing and collision both read
  that same array and the same PEG_R / BALL_R, so what you see is exactly what collides.
  Layout: staggered rows (6 pegs / 7 pegs incl. half-pegs on the walls so balls can't slide down a wall).
- R / X2 bars, landing split (45% / 55%), spawn zone, wall bounce, gravity, bounce coefficients
  (.86 wall, 1.86 peg impulse, .985 damping), multiplier doubling, storage, release volleys and
  Pinklo identity logic are the original code, only with the old hard-coded 620-world numbers
  replaced by values derived from the world.
- Only deliberate physics-adjacent tweak: a tiny random sideways velocity (+-0.12) at spawn so a ball
  can't balance perfectly on top of a peg directly under it.

Map
- Board + shot canvases are in a true 3:2 box (CSS container units); no more object-fit:fill stretching.
- The grid is sized so the map column is exactly 3:2 for the available height and the rest goes
  to the Pinklo sidebar (never narrower than 280px or 40% of the height).

Cannons
- Redrawn: tapered team-coloured barrel with muzzle ring and highlight, circular wheel with rim,
  8 spokes and team-coloured hub. The number under each cannon is store[i] (stored/multiplied balls),
  not an ID.
- Ownership (cannonTeam) and Pinklo identity (index i) remain separate.

Fullscreen
- Real browser fullscreen via the Fullscreen API, cursor hidden, controls hidden, map AND full
  Pinklo chamber both visible. Esc exits.

Tested (Chromium via Playwright): layout at 1920x1080, 1600x900, 1280x720, 1024x768@2x, 800x900,
390x800@2x; fullscreen enter/Esc exit; resize while balls are in flight; ball-vs-peg overlap and
wall violations measured every frame over a 25 s run with 16 live balls (max overlap ~0, 0 wall
violations); cannon capture keeps Pinklo identity; map shots are straight lines.
Not tested: Safari / Firefox / real touch devices.
