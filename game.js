// Arkanoid MVP — ver specs/01-arkanoid-mvp.md

const W = 640, H = 480;
const BLOCK_W = 32, BLOCK_H = 16;
const COLS = 20;
const MAX_ROWS = 10;                   // filas máximas por nivel; BLOCKS_TOP + 10 × 16 = 208 px, muy por encima de la pala
const BLOCKS_TOP = 48;                 // y de la primera fila (deja espacio al HUD)

// Leyenda: un carácter por color; '.' = hueco
const LEVEL_LEGEND = {
  R: 'red', Y: 'yellow', C: 'cyan', M: 'magenta', H: 'hotpink', G: 'green', X: 'gray',
};

const LEVELS = [
  // Nivel 1 — filas completas (140 bloques)
  [
    'RRRRRRRRRRRRRRRRRRRR',
    'YYYYYYYYYYYYYYYYYYYY',
    'CCCCCCCCCCCCCCCCCCCC',
    'MMMMMMMMMMMMMMMMMMMM',
    'HHHHHHHHHHHHHHHHHHHH',
    'GGGGGGGGGGGGGGGGGGGG',
    'XXXXXXXXXXXXXXXXXXXX',
  ],
  // Nivel 2 — pirámide (80 bloques)
  [
    '........RRRR........',
    '......YYYYYYYY......',
    '....CCCCCCCCCCCC....',
    '..MMMMMMMMMMMMMMMM..',
    'HHHHHHHHHHHHHHHHHHHH',
    'GGGGGGGGGGGGGGGGGGGG',
  ],
  // Nivel 3 — tablero con huecos y base gris (80 bloques)
  [
    'R.R.R.R.R.R.R.R.R.R.',
    '.Y.Y.Y.Y.Y.Y.Y.Y.Y.Y',
    'C.C.C.C.C.C.C.C.C.C.',
    '.M.M.M.M.M.M.M.M.M.M',
    'H.H.H.H.H.H.H.H.H.H.',
    '.G.G.G.G.G.G.G.G.G.G',
    'XXXXXXXXXXXXXXXXXXXX',
  ],
];
const PADDLE_W = 108, PADDLE_H = 12, PADDLE_Y = 440, PADDLE_SPEED = 7;  // px/frame con teclado
const BALL_SIZE = 12, BALL_SPEED = 5;  // px/frame, módulo constante
const MAX_BOUNCE_ANGLE = 60;           // grados respecto a la vertical, en los bordes de la pala
const POINTS_PER_BLOCK = 10;
const INITIAL_LIVES = 3;

const state = {
  phase: 'ready',        // 'ready' (bola pegada) | 'playing' | 'won' | 'gameover'
  score: 0,
  lives: INITIAL_LIVES,
  level: 0,              // índice en LEVELS (0 = nivel 1); se muestra como level + 1
  paddle: { x: 0 },      // x de la esquina superior izquierda; y fija en PADDLE_Y
  ball: { x: 0, y: 0, vx: 0, vy: 0 },
  blocks: [],            // { x, y, color, alive }
  explosions: [],        // { x, y, color, startTime }
  keys: { left: false, right: false },
  muted: false,          // true = no se reproduce ningún sonido; no se reinicia con initGame()
};

const SOUND_FILES = {
  bounce: 'assets/sounds/ball-bounce.mp3',
  break: 'assets/sounds/break-sound.mp3',
};

const sounds = {};   // { bounce: HTMLAudioElement, break: HTMLAudioElement }
for (const [name, src] of Object.entries(SOUND_FILES)) {
  sounds[name] = new Audio(src);
  sounds[name].preload = 'auto';
}

function playSound(name) {
  if (state.muted || !sounds[name]) return;
  // Copia por reproducción para que los sonidos seguidos se solapen en vez de cortarse
  const p = sounds[name].cloneNode().play();
  if (p) p.catch(() => {});   // autoplay bloqueado o mp3 no cargado: se ignora
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function createBlocks(levelIndex) {
  const rows = LEVELS[levelIndex];
  if (rows.length < 1 || rows.length > MAX_ROWS) {
    console.error(`Nivel ${levelIndex + 1}: tiene ${rows.length} filas (debe tener entre 1 y ${MAX_ROWS})`);
  }
  const blocks = [];
  rows.forEach((line, row) => {
    if (line.length !== COLS) {
      console.error(`Nivel ${levelIndex + 1}, fila ${row + 1}: mide ${line.length} caracteres (debe medir ${COLS})`);
    }
    for (let col = 0; col < COLS; col++) {
      const ch = line[col];
      if (ch === undefined || ch === '.') continue;
      const color = LEVEL_LEGEND[ch];
      if (!color) {
        console.error(`Nivel ${levelIndex + 1}, fila ${row + 1}, columna ${col + 1}: carácter desconocido '${ch}'`);
        continue;
      }
      blocks.push({
        x: col * BLOCK_W,
        y: BLOCKS_TOP + row * BLOCK_H,
        color,
        alive: true,
      });
    }
  });
  return blocks;
}

// Deja la bola pegada al centro de la pala
function stickBallToPaddle() {
  state.ball.x = state.paddle.x + PADDLE_W / 2 - BALL_SIZE / 2;
  state.ball.y = PADDLE_Y - BALL_SIZE;
  state.ball.vx = 0;
  state.ball.vy = 0;
}

function initGame() {
  state.phase = 'ready';
  state.score = 0;
  state.lives = INITIAL_LIVES;
  state.paddle.x = (W - PADDLE_W) / 2;
  state.level = 0;
  state.blocks = createBlocks(0);
  state.explosions = [];
  stickBallToPaddle();
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  for (const b of state.blocks) {
    if (b.alive) drawSprite(ctx, 'block_' + b.color, b.x, b.y, BLOCK_W, BLOCK_H);
  }
  drawExplosions();
  drawSprite(ctx, 'paddle', state.paddle.x, PADDLE_Y, PADDLE_W, PADDLE_H);
  drawSprite(ctx, 'ball', state.ball.x, state.ball.y, BALL_SIZE, BALL_SIZE);

  drawHUD();
  if (state.phase === 'won' || state.phase === 'gameover') drawOverlay();
}

function drawOverlay() {
  const won = state.phase === 'won';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(won ? '¡VICTORIA!' : 'GAME OVER', W / 2, H / 2 - 40);
  ctx.font = '24px monospace';
  ctx.fillText('Puntuación final: ' + state.score, W / 2, H / 2 + 10);
  ctx.font = '16px monospace';
  ctx.fillText('Pulsa Espacio o haz clic para reiniciar', W / 2, H / 2 + 50);
}

// Dibuja el frame que toca según el tiempo transcurrido y elimina las explosiones terminadas
function drawExplosions() {
  const now = performance.now();
  state.explosions = state.explosions.filter((e) => now - e.startTime < EXPLOSION_DURATION);
  for (const e of state.explosions) {
    const frames = EXPLOSION_FRAMES[e.color];
    const index = Math.floor((now - e.startTime) / EXPLOSION_DURATION * frames.length);
    drawFrame(ctx, frames[index], e.x, e.y, BLOCK_W, BLOCK_H);
  }
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '16px monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Puntos: ' + state.score, 10, 24);
  ctx.textAlign = 'center';
  ctx.fillText('Nivel: ' + (state.level + 1) + '/' + LEVELS.length, W / 2, 24);
  ctx.textAlign = 'right';
  ctx.fillText('Vidas: ' + state.lives, W - 10, 24);

  // Indicador de sonido, abajo a la derecha
  ctx.fillStyle = state.muted ? '#f66' : '#fff';
  ctx.fillText('Sonido: ' + (state.muted ? 'OFF' : 'ON'), W - 10, H - 14);
}

function clampPaddle() {
  state.paddle.x = Math.max(0, Math.min(W - PADDLE_W, state.paddle.x));
}

// Teclado: se mueve por frame mientras la tecla esté pulsada
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = true;
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = true;
  else return;
  e.preventDefault();
});

// Tecla M: alterna silencio (se ignora la repetición al mantenerla pulsada)
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM' && !e.repeat) state.muted = !state.muted;
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = false;
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = false;
});

// Ratón: la pala se centra en la posición horizontal del cursor (coordenadas lógicas del canvas)
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = (e.clientX - rect.left) * (W / rect.width);
  state.paddle.x = mouseX - PADDLE_W / 2;
  clampPaddle();
});

// Espacio o clic: lanza la bola si está pegada; reinicia si hay un overlay.
// Un único manejador evita que el mismo evento reinicie y lance a la vez.
function handleAction() {
  if (state.phase === 'ready') {
    state.phase = 'playing';
    state.ball.vx = 0;
    state.ball.vy = -BALL_SPEED;
  } else if (state.phase === 'won' || state.phase === 'gameover') {
    initGame();
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  e.preventDefault();
  if (!e.repeat) handleAction();
});

canvas.addEventListener('mousedown', handleAction);

function updateBall() {
  const ball = state.ball;
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Paredes laterales y techo
  if (ball.x < 0) {
    ball.x = 0;
    ball.vx = Math.abs(ball.vx);
    playSound('bounce');
  } else if (ball.x + BALL_SIZE > W) {
    ball.x = W - BALL_SIZE;
    ball.vx = -Math.abs(ball.vx);
    playSound('bounce');
  }
  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
    playSound('bounce');
  }

  // Pala: solo si la bola baja y venía por encima de ella en el frame anterior
  const px = state.paddle.x;
  const overlapsX = ball.x + BALL_SIZE > px && ball.x < px + PADDLE_W;
  const overlapsY = ball.y + BALL_SIZE >= PADDLE_Y && ball.y < PADDLE_Y + PADDLE_H;
  const cameFromAbove = ball.y + BALL_SIZE - ball.vy <= PADDLE_Y;
  if (ball.vy > 0 && overlapsX && overlapsY && cameFromAbove) {
    const ballCenter = ball.x + BALL_SIZE / 2;
    const paddleCenter = px + PADDLE_W / 2;
    const offset = Math.max(-1, Math.min(1, (ballCenter - paddleCenter) / (PADDLE_W / 2)));
    const angle = offset * MAX_BOUNCE_ANGLE * Math.PI / 180;  // respecto a la vertical
    ball.vx = BALL_SPEED * Math.sin(angle);
    ball.vy = -BALL_SPEED * Math.cos(angle);
    ball.y = PADDLE_Y - BALL_SIZE;
    playSound('bounce');
  }

  checkBlockCollision();

  // Nivel completado: no quedan bloques vivos
  if (!state.blocks.some((b) => b.alive)) {
    if (state.level < LEVELS.length - 1) {
      // Siguiente nivel: conserva puntos y vidas, la bola vuelve pegada a la pala
      state.level++;
      state.blocks = createBlocks(state.level);
      state.phase = 'ready';
      stickBallToPaddle();
    } else {
      state.phase = 'won';   // último nivel: victoria
    }
    return;
  }

  // Bola perdida: resta una vida y vuelve pegada a la pala
  if (ball.y > H) loseLife();
}

function loseLife() {
  state.lives--;
  if (state.lives > 0) {
    state.phase = 'ready';
    stickBallToPaddle();
  } else {
    state.phase = 'gameover';  // el overlay llega en el Paso 8
  }
}

// Colisión con bloques: como máximo uno por frame
function checkBlockCollision() {
  const ball = state.ball;
  for (const b of state.blocks) {
    if (!b.alive) continue;

    const overlapX = Math.min(ball.x + BALL_SIZE, b.x + BLOCK_W) - Math.max(ball.x, b.x);
    const overlapY = Math.min(ball.y + BALL_SIZE, b.y + BLOCK_H) - Math.max(ball.y, b.y);
    if (overlapX <= 0 || overlapY <= 0) continue;

    b.alive = false;
    state.score += POINTS_PER_BLOCK;
    playSound('break');
    state.explosions.push({ x: b.x, y: b.y, color: b.color, startTime: performance.now() });

    // Se invierte el eje de menor penetración y se expulsa la bola del bloque
    const ballCX = ball.x + BALL_SIZE / 2, ballCY = ball.y + BALL_SIZE / 2;
    const blockCX = b.x + BLOCK_W / 2, blockCY = b.y + BLOCK_H / 2;
    if (overlapX < overlapY) {
      if (ballCX < blockCX) { ball.x -= overlapX; ball.vx = -Math.abs(ball.vx); }
      else { ball.x += overlapX; ball.vx = Math.abs(ball.vx); }
    } else {
      if (ballCY < blockCY) { ball.y -= overlapY; ball.vy = -Math.abs(ball.vy); }
      else { ball.y += overlapY; ball.vy = Math.abs(ball.vy); }
    }
    return;
  }
}

function update() {
  if (state.keys.left) state.paddle.x -= PADDLE_SPEED;
  if (state.keys.right) state.paddle.x += PADDLE_SPEED;
  clampPaddle();

  if (state.phase === 'ready') stickBallToPaddle();
  else if (state.phase === 'playing') updateBall();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loadSpritesheet(() => {
  initGame();
  requestAnimationFrame(loop);
});
