# SPEC 01 — MVP jugable de Arkanoid en el navegador

> **Status:** implementado
> **Depends on:** Ninguna (reutiliza `assets/spritesheet.js` y `assets/spritesheet-breakout.png`, que ya existen)
> **Date:** 2026-12-15
> **Objective:** Un juego de Arkanoid de un solo nivel, jugable en el navegador con HTML + JS + Canvas 2D, con pala controlada por teclado y ratón, 3 vidas, puntuación de 10 puntos por bloque y un overlay de victoria o game over.

## Por qué existe este spec

El proyecto solo tiene assets. El `README.md` habla de Python/Pygame, pero el único código (`assets/spritesheet.js`) es JavaScript de navegador. Este spec fija el stack (navegador, Canvas 2D, scripts globales sin módulos) y entrega la primera versión que se puede jugar de principio a fin.

## Alcance

**Dentro:**

- `index.html` en la raíz con un `<canvas>` de 640×480 que carga `assets/spritesheet.js` y `game.js` como scripts globales.
- Un único nivel fijo: cuadrícula de 20 columnas × 7 filas de bloques (32×16 px, sin huecos), una fila por color de `SPRITES.blocks`.
- Pala controlada **a la vez** con teclado (flechas izquierda/derecha y A/D) y ratón (la pala sigue la posición horizontal del cursor).
- La bola se lanza con Espacio o clic. Antes de lanzarla permanece pegada a la pala.
- Rebote de la bola contra paredes laterales, techo, pala y bloques. El ángulo de rebote en la pala depende del punto de impacto, con velocidad constante.
- 3 vidas. Perder la bola resta una vida y la deja otra vez pegada a la pala. Con 0 vidas, game over.
- Puntuación: 10 puntos por bloque roto. Todos los bloques (incluido el gris) se rompen de un golpe.
- Animación visual de explosión al romper un bloque (`EXPLOSION_FRAMES`, duración `EXPLOSION_DURATION`).
- HUD con puntuación y vidas, dibujado en el canvas.
- Overlay de **victoria** (todos los bloques rotos) y de **game over** (0 vidas), con la puntuación final. Espacio o clic sobre el overlay reinicia la partida.
- Actualizar `README.md` para reflejar el stack real y cómo ejecutar el juego.

**Fuera de alcance (para otros specs):**

- Sonido (`assets/sounds/*.mp3` quedan sin usar en este spec).
- Varios niveles, selector de niveles o formato de niveles.
- Bloques con más de un golpe, bloques indestructibles o power-ups.
- Récords o persistencia entre sesiones (localStorage, etc.).
- Menú de inicio, pausa, ajustes o pantalla de controles.
- Soporte táctil o móvil.
- Pruebas automatizadas, linter o sistema de build.

## Modelo de datos

Constantes en `game.js`:

```js
const W = 640, H = 480;
const BLOCK_W = 32, BLOCK_H = 16;
const COLS = 20, ROWS = 7;
const BLOCKS_TOP = 48;                 // y de la primera fila (deja espacio al HUD)
const ROW_COLORS = ['red', 'yellow', 'cyan', 'magenta', 'hotpink', 'green', 'gray']; // de arriba abajo
const PADDLE_W = 108, PADDLE_H = 12, PADDLE_Y = 440, PADDLE_SPEED = 7;  // px/frame con teclado
const BALL_SIZE = 12, BALL_SPEED = 5;  // px/frame, módulo constante
const MAX_BOUNCE_ANGLE = 60;           // grados respecto a la vertical, en los bordes de la pala
const POINTS_PER_BLOCK = 10;
const INITIAL_LIVES = 3;
```

Estado de la partida:

```js
const state = {
  phase: 'ready',        // 'ready' (bola pegada) | 'playing' | 'won' | 'gameover'
  score: 0,
  lives: INITIAL_LIVES,
  paddle: { x: 0 },      // x de la esquina superior izquierda; y fija en PADDLE_Y
  ball: { x: 0, y: 0, vx: 0, vy: 0 },
  blocks: [],            // { x, y, color, alive }
  explosions: [],        // { x, y, color, startTime }
  keys: { left: false, right: false },
};
```

Convenciones:

- Origen en la esquina superior izquierda; coordenadas y tamaños en píxeles lógicos del canvas (640×480).
- Los bloques se generan a partir de `ROW_COLORS`; la fila 0 es la superior.
- La pala se dibuja con `drawSprite(ctx, 'paddle', …)` escalada a `PADDLE_W`×`PADDLE_H`, la bola con `'ball'` a `BALL_SIZE`, los bloques con `'block_<color>'`.
- Las explosiones usan `EXPLOSION_FRAMES[color]` repartidos uniformemente en `EXPLOSION_DURATION` ms. El gris reutiliza los frames del rojo (ya definido en `spritesheet.js`).
- El ángulo de rebote en la pala: `offset = (centroBola − centroPala) / (PADDLE_W / 2)`, acotado a [−1, 1]; el ángulo es `offset * MAX_BOUNCE_ANGLE` respecto a la vertical y la bola sale siempre hacia arriba.

## Plan de implementación

1. Crear `index.html` con el `<canvas id="game" width="640" height="480">`, fondo oscuro y los scripts `assets/spritesheet.js` y `game.js`. Crear `game.js` con las constantes, el `state` y un `loadSpritesheet(...)` que, en su callback, arranca un game loop con `requestAnimationFrame` que limpia el canvas. Prueba manual: servir la raíz con un servidor estático (p. ej. `python -m http.server`) y ver el canvas sin errores en consola.
2. Generar los bloques desde `ROW_COLORS` y dibujarlos junto con la pala (centrada abajo) y la bola pegada a la pala. Prueba manual: se ven 140 bloques en 7 filas de colores, la pala y la bola.
3. Control de la pala: teclado (flechas y A/D) y ratón simultáneos, con la pala acotada a los límites del canvas. Prueba manual: ambos métodos mueven la pala y la bola pegada la acompaña.
4. Lanzamiento y física de la bola: Espacio o clic lanzan la bola; rebota en paredes y techo; rebota en la pala con ángulo según el punto de impacto y velocidad constante. Prueba manual: la bola rebota en paredes, techo y pala con distintos ángulos.
5. Colisión con bloques: al tocar un bloque vivo, se marca como roto, la bola rebota (invierte el eje de menor penetración) y se suman 10 puntos. Como máximo se rompe un bloque por frame. Prueba manual: los bloques desaparecen y la puntuación sube de 10 en 10.
6. Vidas y HUD: si la bola cae por debajo del canvas se resta una vida y la bola vuelve pegada a la pala (`phase = 'ready'`); se dibujan puntuación y vidas arriba. Prueba manual: tras fallar 2 veces quedan 1 vida y el HUD se actualiza.
7. Explosiones: al romper un bloque se añade una entrada a `state.explosions` y se dibuja el frame que corresponda según el tiempo transcurrido hasta `EXPLOSION_DURATION`; luego se elimina. Prueba manual: cada bloque roto muestra una animación breve de 4 frames.
8. Overlay de fin de partida: con 0 vidas se muestra "GAME OVER" y con 0 bloques vivos "¡VICTORIA!", ambos con la puntuación final y la instrucción de reiniciar. Espacio o clic reinician puntuación, vidas, bloques y bola. Prueba manual: se completan ambos finales y se reinicia.
9. Actualizar `README.md` con el stack real (HTML + JS + Canvas), los controles y cómo servir el juego en local.

## Criterios de aceptación

- [ ] Abrir `index.html` desde un servidor estático en la raíz del proyecto muestra el juego sin errores en la consola del navegador.
- [ ] El nivel tiene 140 bloques (20 columnas × 7 filas), una fila por cada color de `SPRITES.blocks`.
- [ ] Las flechas izquierda/derecha y A/D mueven la pala.
- [ ] Mover el ratón mueve la pala y ambos métodos funcionan en la misma partida sin cambiar de modo.
- [ ] La pala nunca sale de los límites del canvas.
- [ ] Antes de lanzar, la bola sigue a la pala; Espacio o clic la lanzan hacia arriba.
- [ ] La bola rebota en paredes laterales y techo.
- [ ] Un impacto en el centro de la pala devuelve la bola casi vertical, y uno en un borde la desvía hasta `MAX_BOUNCE_ANGLE`.
- [ ] El módulo de la velocidad de la bola es el mismo antes y después de cada rebote.
- [ ] Romper un bloque suma exactamente 10 puntos, incluido un bloque gris.
- [ ] Cada bloque desaparece al primer golpe y muestra una animación de explosión de 4 frames.
- [ ] Dejar caer la bola resta exactamente una vida, y la bola vuelve pegada a la pala.
- [ ] El HUD muestra la puntuación y las vidas restantes y se actualiza en cada cambio.
- [ ] Al perder la tercera vida aparece el overlay "GAME OVER" con la puntuación final.
- [ ] Al romper los 140 bloques aparece el overlay de victoria con la puntuación final (1400).
- [ ] Pulsar Espacio o hacer clic en cualquier overlay reinicia la partida con 0 puntos, 3 vidas y los 140 bloques.
- [ ] No se reproduce ningún sonido.
- [ ] `README.md` describe el stack y los controles reales y ya no menciona Python/Pygame como stack del juego.

## Decisiones

- **Sí:** navegador con HTML + JS + Canvas 2D. Reutiliza `assets/spritesheet.js` tal cual y no requiere build.
- **No:** Python/Pygame (lo que decía el README). Obligaría a descartar el único código existente.
- **Sí:** scripts globales sin módulos (`index.html` + `game.js`), coherente con `spritesheet.js`, que expone funciones globales.
- **Sí:** teclado y ratón simultáneos; la última entrada recibida controla la pala.
- **Sí:** ángulo de rebote en la pala según el punto de impacto y velocidad constante, como el Arkanoid clásico; evita partidas repetitivas.
- **Sí:** un solo nivel fijo con una fila por color; usa el material que ya hay en `spritesheet.js`.
- **No:** bloque gris resistente. Todos se rompen de un golpe para mantener el MVP simple.
- **Sí:** animación de explosión (solo visual), porque los frames ya existen en el spritesheet.
- **No:** sonido. El usuario lo excluyó explícitamente de este MVP.
- **Sí:** overlay en el propio canvas para victoria y game over, en lugar de pantallas separadas o menús.
- **Sí:** reinicio con Espacio o clic sobre el overlay.
- **Sí:** canvas lógico de 640×480, que coincide exactamente con 20 bloques de 32 px de ancho.
- **Sí:** pala de 108×12 y bola de 12×12, escaladas desde los sprites (162×14 y 16×16), porque la pala original resulta demasiado ancha para un canvas de 640 px.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| `loadSpritesheet` usa una ruta relativa a la página y falla al abrir con `file://` (el canvas offscreen queda "tainted"). | Documentar en el README que se sirve con un servidor estático; el juego solo arranca desde el callback de carga. |
| La velocidad dependiente de los frames hace que el juego sea más rápido o lento según la tasa de refresco del monitor. | Aceptado en el MVP (px/frame). Un paso temporal con delta time puede ir en otro spec. |
| La bola atraviesa bloques o la pala si va demasiado rápido. | `BALL_SPEED = 5` es menor que la altura de bloque y pala, por lo que no hay efecto túnel. |
| La bola queda en un bucle casi horizontal, sin bajar nunca. | El ángulo en la pala se acota a ±60° y sale siempre hacia arriba, por lo que nunca es horizontal en ese rebote. |
| Rebote incorrecto al tocar dos bloques adyacentes en el mismo frame. | Se rompe como máximo un bloque por frame (paso 5). |

## Qué **no** entra en este spec

- Sonido.
- Más de un nivel.
- Bloques resistentes, indestructibles o power-ups.
- Récords o persistencia.
- Menú de inicio, pausa o ajustes.
- Soporte táctil o móvil.
- Tests automatizados, linter o build.

Cada uno de ellos, si se aborda, va en su propio spec.
