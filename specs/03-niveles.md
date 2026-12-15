# SPEC 03 — Tres niveles con diseños de bloques distintos

> **Status:** implementado
> **Depends on:** SPEC 01 (juego base en `game.js`)
> **Date:** 2026-12-15
> **Objective:** Sustituir el nivel único por tres niveles definidos como arrays de strings en `game.js`, que se encadenan conservando puntos y vidas y terminan en la victoria al limpiar el último.

## Por qué existe este spec

El spec 01 entregó un único nivel fijo de 20×7 bloques generado con `ROW_COLORS`. Este spec cambia esa generación por un formato de niveles editable y añade la progresión entre ellos. El sonido va aparte, en el spec 02, y no hay dependencia entre ambos.

## Alcance

**Dentro:**

- Constante `LEVELS` en `game.js`: tres niveles, cada uno un array de strings de 20 caracteres (una fila por string).
- Leyenda de caracteres a color y `.` para un hueco sin bloque.
- `createBlocks(levelIndex)` genera `state.blocks` a partir del nivel indicado.
- El nivel 1 reproduce exactamente el diseño actual (7 filas, 140 bloques).
- Al romper el último bloque de un nivel que no es el último: pasa al siguiente nivel, conserva puntuación y vidas, y deja la bola pegada a la pala (`phase = 'ready'`).
- Al romper el último bloque del nivel 3: `phase = 'won'` y el overlay de victoria con la puntuación total.
- HUD con "Nivel: N/3" en el centro superior.
- Reiniciar desde un overlay vuelve al nivel 1 con 0 puntos y 3 vidas.
- Actualizar `README.md` con la descripción de los niveles.

**Fuera de alcance (para otros specs):**

- Velocidad de la bola creciente por nivel.
- Bloques resistentes, indestructibles o power-ups.
- Pantalla intermedia o overlay de "Nivel completado".
- Selector de niveles, editor de niveles o carga desde JSON o archivos aparte.
- Más de tres niveles.
- Sonido de cambio de nivel (spec 02 solo cubre rebotes y bloques).
- Persistir el progreso entre sesiones.

## Modelo de datos

Constantes nuevas en `game.js`:

```js
const MAX_ROWS = 10;   // filas máximas por nivel; BLOCKS_TOP + 10 × 16 = 208 px, muy por encima de la pala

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
```

`ROW_COLORS` deja de usarse para generar bloques. El spec 01 la define y esta tarea la sustituye por `LEVEL_LEGEND`.

Campo nuevo en `state`:

```js
level: 0,   // índice en LEVELS (0 = nivel 1); se muestra como level + 1
```

`state.blocks` mantiene su forma `{ x, y, color, alive }`.

Convenciones:

- La fila `r` del nivel se coloca en `y = BLOCKS_TOP + r * BLOCK_H`; la columna `c`, en `x = c * BLOCK_W`.
- Cada string mide exactamente `COLS` (20) caracteres y cada nivel tiene entre 1 y `MAX_ROWS` filas.
- Un carácter que no está en `LEVEL_LEGEND` ni es `.` se trata como hueco y se avisa con `console.error`.
- Total de bloques: 140 + 80 + 80 = 300 → 3000 puntos si se rompen todos.

## Plan de implementación

1. Añadir `LEVEL_LEGEND` y `LEVELS` en `game.js`, el campo `state.level` y reescribir `createBlocks(levelIndex)` para leer el nivel. `initGame()` llama a `createBlocks(0)` y pone `state.level = 0`. Prueba manual: el nivel 1 se ve idéntico al de antes, con 140 bloques.
2. Mostrar "Nivel: N/3" en el centro superior de `drawHUD()`. Prueba manual: el HUD indica "Nivel: 1/3".
3. Sustituir la comprobación de victoria de `updateBall()`: sin bloques vivos y `state.level < LEVELS.length - 1` → incrementa `state.level`, regenera bloques con `createBlocks(state.level)`, `phase = 'ready'` y `stickBallToPaddle()`; en el último nivel → `phase = 'won'`. Prueba manual: al limpiar el nivel 1 aparece la pirámide, con la bola pegada a la pala, y puntos y vidas intactos. Para probar rápido, reducir temporalmente las filas de `LEVELS[0]`.
4. Comprobar que `initGame()` reinicia en el nivel 1 desde `'won'` o `'gameover'`. Prueba manual: jugar hasta el nivel 3, perder, y reiniciar; vuelve al nivel 1 con 0 puntos y 3 vidas.
5. Actualizar `README.md` con los tres niveles y la progresión.

## Criterios de aceptación

- [ ] El juego arranca en el nivel 1 con 140 bloques y el HUD muestra "Nivel: 1/3".
- [ ] Romper el último bloque del nivel 1 carga el nivel 2 (80 bloques en pirámide) con "Nivel: 2/3".
- [ ] Romper el último bloque del nivel 2 carga el nivel 3 (80 bloques en tablero) con "Nivel: 3/3".
- [ ] Al cambiar de nivel, la puntuación y las vidas se conservan.
- [ ] Al cambiar de nivel, la bola queda pegada a la pala y la partida espera Espacio o clic.
- [ ] Romper el último bloque del nivel 3 muestra el overlay de victoria con la puntuación total (3000 si no se perdió ningún bloque).
- [ ] Perder todas las vidas en cualquier nivel muestra el overlay "GAME OVER".
- [ ] Espacio o clic en cualquier overlay reinicia en el nivel 1 con 0 puntos, 3 vidas y 140 bloques.
- [ ] Los huecos `.` no generan bloques ni colisión.
- [ ] La bola atraviesa los huecos del nivel 3 y rebota en los bloques vecinos sin errores.
- [ ] Cada bloque sigue dando 10 puntos y se rompe de un golpe, incluido el gris.
- [ ] `ROW_COLORS` ya no genera bloques.
- [ ] No hay errores en la consola en ninguno de los tres niveles.
- [ ] `README.md` describe los tres niveles.

## Decisiones

- **Sí:** niveles como arrays de strings dentro de `game.js`. Son editables a mano, legibles como dibujo y no necesitan servidor ni carga asíncrona.
- **No:** `levels.js` aparte. Habría que añadir otro script en `index.html` por unas pocas decenas de líneas.
- **No:** JSON con `fetch`. Añade carga asíncrona y un fallo posible sin beneficio en este tamaño.
- **Sí:** tres niveles. Basta para probar la progresión sin inflar el spec.
- **Sí:** conservar puntos y vidas entre niveles, y solo reiniciarlos desde un overlay. Es el comportamiento clásico del Arkanoid.
- **Sí:** la bola vuelve pegada a la pala en cada nivel nuevo, para dar tiempo al jugador.
- **No:** velocidad creciente. Se decide aparte porque obliga a revisar el módulo constante del spec 01.
- **No:** overlay de "Nivel completado". El cambio es inmediato y el HUD indica el nivel.
- **Sí:** el nivel 1 igual al diseño actual, para que el cambio de formato no altere la experiencia inicial.
- **Sí:** victoria solo tras el último nivel. El overlay existente se reutiliza sin cambios.
- **Sí:** el nivel se muestra en el centro del HUD, porque la izquierda (puntos) y la derecha (vidas) ya están ocupadas.
- **No:** bloques resistentes en niveles altos. Abre el alcance (varios golpes, sprites nuevos) y merece su propio spec.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Una fila mal escrita (≠ 20 caracteres) desplaza o descuadra los bloques. | Cada fila mide `COLS`. `createBlocks` avisa con `console.error` si una fila no mide `COLS` o si hay un carácter desconocido. |
| El nivel 3 tiene huecos que dejan pasar la bola entre columnas y la pierde por encima de los bloques. | Aceptado: es la dificultad del nivel. La bola sigue rebotando en techo y paredes. |
| La victoria se dispara al cambiar de nivel si un nivel queda vacío. | Todos los niveles tienen al menos un bloque, y la comprobación se hace tras la colisión del frame. |
| Explosiones del último bloque aún animándose al cambiar de nivel. | Se mantienen en `state.explosions` hasta terminar; terminan en 150 ms y no afectan a la lógica. |

## Qué **no** entra en este spec

- Velocidad creciente por nivel.
- Bloques resistentes, indestructibles o power-ups.
- Overlay entre niveles.
- Selector o editor de niveles, y carga desde JSON.
- Más de tres niveles.
- Sonido de cambio de nivel.
- Persistencia del progreso.

Cada uno de ellos, si se aborda, va en su propio spec.
