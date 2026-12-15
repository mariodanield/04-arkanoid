# Arkanoid

Juego de Arkanoid/Breakout para el navegador, hecho con HTML + JavaScript + Canvas 2D. No usa librerías ni sistema de build. El objetivo es destruir todos los bloques con una bola que rebota en la pala que controlas.

## Cómo ejecutarlo

El juego carga el spritesheet con una ruta relativa, así que **no funciona abriendo `index.html` con `file://`**. Hay que servir la raíz del proyecto con un servidor estático. Por ejemplo, con Python:

```
python -m http.server 8000
```

Después abre <http://localhost:8000> en el navegador.

## Controles

| Acción | Control |
| ------ | ------- |
| Mover la pala | Flechas izquierda/derecha, A/D, o mover el ratón |
| Lanzar la bola | Espacio o clic |
| Reiniciar (en victoria o game over) | Espacio o clic |
| Silenciar / reactivar el sonido | M |

## Reglas

- Hay 3 niveles, que se encadenan al romper todos los bloques del nivel actual.
- Cada bloque roto suma 10 puntos. Todos se rompen de un golpe.
- Tienes 3 vidas. Pierdes una cada vez que la bola cae por debajo de la pala.
- Al pasar de nivel se conservan los puntos y las vidas, y la bola vuelve pegada a la pala hasta que pulses Espacio o clic.
- Ganas al romper todos los bloques del nivel 3 (3000 puntos en total si no se pierde ninguno). Pierdes al quedarte sin vidas.
- Al reiniciar desde un overlay (victoria o game over) vuelves al nivel 1 con 0 puntos y 3 vidas.
- El ángulo de rebote en la pala depende de dónde golpea la bola: en el centro sale casi vertical y en los bordes se desvía hasta 60°.

## Niveles

El nivel actual se muestra en el centro superior de la pantalla ("Nivel: N/3").

| Nivel | Diseño | Bloques |
| ----- | ------ | ------- |
| 1 | Filas completas de colores (20 columnas × 7 filas) | 140 |
| 2 | Pirámide | 80 |
| 3 | Tablero con huecos y base gris | 80 |

Los niveles son arrays de strings en la constante `LEVELS` de `game.js`: cada string es una fila de 20 caracteres, donde una letra es un bloque de color (`R` rojo, `Y` amarillo, `C` cian, `M` magenta, `H` rosa, `G` verde, `X` gris) y `.` es un hueco.

## Sonido

- `ball-bounce.mp3` suena cuando la bola rebota en las paredes, el techo o la pala.
- `break-sound.mp3` suena al romper un bloque (en ese rebote no suena el otro efecto).
- La tecla **M** silencia o reactiva el sonido. El estado se muestra abajo a la derecha del canvas ("Sonido: ON" / "Sonido: OFF").
- El silencio se conserva al reiniciar la partida, pero no se guarda entre sesiones: al recargar la página el sonido vuelve a estar activado.

## Estructura

- `index.html`: página con el canvas de 640×480. Carga `assets/spritesheet.js` y después `game.js` (scripts globales, sin módulos; el orden importa).
- `game.js`: lógica del juego (estado, niveles, física, colisiones, sonido, dibujo y HUD).
- `assets/spritesheet.js` y `assets/spritesheet-breakout.png`: carga y dibujo de los sprites y de las animaciones de explosión.
- `assets/sounds/`: efectos de sonido (rebote y rotura de bloques).
- `specs/`: especificaciones de las funcionalidades y `.spec-config.yml` con la configuración del flujo.
- `.agents/skills/spec` y `.agents/skills/spec-impl`: skills del flujo spec-driven.
- `CLAUDE.md`: guía para Claude Code (idioma, estructura y flujo de trabajo).

## Desarrollo

No hay sistema de build, dependencias, linter ni tests automáticos. Para comprobar la sintaxis rápidamente:

```
node --check game.js
```

La verificación funcional es manual, contra los criterios de aceptación de cada spec.

### Flujo spec-driven

Las funcionalidades nuevas se definen primero en un spec y solo después se implementan:

1. `/spec <descripción>`: hace preguntas de aclaración y guarda `specs/NN-slug.md` en estado `Draft`. No escribe código.
2. Una persona revisa el spec y cambia su estado a `Aprobado`. El agente nunca lo hace.
3. `/spec-impl NN-slug`: crea la rama `spec-NN-slug` e implementa el plan paso a paso, con una pausa de revisión tras cada paso.
4. Se verifican los criterios de aceptación y el spec pasa a `Implementado`.

La configuración está en `specs/.spec-config.yml`: `AutoCreateBranch: true` (crea la rama sin preguntar) y `AutoCommitSteps: false` (no hace commits automáticos).

### Specs

| Spec | Contenido | Estado |
| ---- | --------- | ------ |
| `01-arkanoid-mvp` | Juego base: pala, bola, bloques, vidas y puntos | Implementado |
| `02-sonido` | Efectos de sonido y tecla M para silenciar | Implementado |
| `03-niveles` | Tres niveles, progresión y HUD de nivel | Implementado |

Ideas fuera del alcance actual, candidatas a specs nuevos: velocidad creciente por nivel, bloques resistentes o power-ups, pantalla de "Nivel completado", editor o selector de niveles y persistencia entre sesiones.
