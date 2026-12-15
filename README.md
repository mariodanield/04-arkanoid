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

## Reglas

- Nivel único de 140 bloques (20 columnas × 7 filas).
- Cada bloque roto suma 10 puntos. Todos se rompen de un golpe.
- Tienes 3 vidas. Pierdes una cada vez que la bola cae por debajo de la pala.
- Ganas al romper todos los bloques (1400 puntos). Pierdes al quedarte sin vidas.
- El ángulo de rebote en la pala depende de dónde golpea la bola: en el centro sale casi vertical y en los bordes se desvía hasta 60°.

## Estructura

- `index.html`: página con el canvas de 640×480.
- `game.js`: lógica del juego (estado, física, colisiones, dibujo).
- `assets/spritesheet.js` y `assets/spritesheet-breakout.png`: carga y dibujo de los sprites.
- `assets/sounds/`: efectos de sonido, todavía sin usar.
- `specs/`: especificaciones de las funcionalidades.
