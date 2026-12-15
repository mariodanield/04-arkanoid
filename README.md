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

- Nivel único de 140 bloques (20 columnas × 7 filas).
- Cada bloque roto suma 10 puntos. Todos se rompen de un golpe.
- Tienes 3 vidas. Pierdes una cada vez que la bola cae por debajo de la pala.
- Ganas al romper todos los bloques (1400 puntos). Pierdes al quedarte sin vidas.
- El ángulo de rebote en la pala depende de dónde golpea la bola: en el centro sale casi vertical y en los bordes se desvía hasta 60°.

## Sonido

- `ball-bounce.mp3` suena cuando la bola rebota en las paredes, el techo o la pala.
- `break-sound.mp3` suena al romper un bloque (en ese rebote no suena el otro efecto).
- La tecla **M** silencia o reactiva el sonido. El estado se muestra abajo a la derecha del canvas ("Sonido: ON" / "Sonido: OFF").
- El silencio se conserva al reiniciar la partida, pero no se guarda entre sesiones: al recargar la página el sonido vuelve a estar activado.

## Estructura

- `index.html`: página con el canvas de 640×480.
- `game.js`: lógica del juego (estado, física, colisiones, dibujo).
- `assets/spritesheet.js` y `assets/spritesheet-breakout.png`: carga y dibujo de los sprites.
- `assets/sounds/`: efectos de sonido (rebote y rotura de bloques).
- `specs/`: especificaciones de las funcionalidades.
