# SPEC 02 — Efectos de sonido y silencio con la tecla M

> **Status:** implementado
> **Depends on:** SPEC 01 (juego base en `game.js`)
> **Date:** 2026-12-15
> **Objective:** Reproducir `ball-bounce.mp3` al rebotar la bola en paredes, techo y pala, y `break-sound.mp3` al romper un bloque, con la tecla M para silenciar o reactivar el sonido.

## Por qué existe este spec

El spec 01 dejó el sonido fuera de alcance. Los dos efectos ya están en `assets/sounds/`, así que este spec solo los conecta a los eventos del juego. Los niveles van aparte, en el spec 03.

## Alcance

**Dentro:**

- Cargar `assets/sounds/ball-bounce.mp3` y `assets/sounds/break-sound.mp3` desde `game.js`.
- `ball-bounce.mp3` suena cuando la bola rebota en la pared izquierda, la pared derecha, el techo o la pala.
- `break-sound.mp3` suena cuando se rompe un bloque. En ese rebote **no** suena `ball-bounce.mp3`.
- Tecla M: alterna entre sonido activado y silenciado.
- Indicador del estado del sonido ("Sonido: ON" / "Sonido: OFF") dibujado en el canvas, abajo a la derecha.
- Actualizar `README.md` con la tecla M.

**Fuera de alcance (para otros specs):**

- Música de fondo.
- Sonidos nuevos (perder vida, lanzar la bola, victoria, game over, cambio de nivel). No hay assets para ellos.
- Control de volumen.
- Persistir el silencio entre sesiones (localStorage).
- Botón de silencio en pantalla o clicable.
- Niveles (spec 03).

## Modelo de datos

Constantes nuevas en `game.js`:

```js
const SOUND_FILES = {
  bounce: 'assets/sounds/ball-bounce.mp3',
  break: 'assets/sounds/break-sound.mp3',
};
```

Campo nuevo en `state`:

```js
muted: false,   // true = no se reproduce ningún sonido; no se reinicia con initGame()
```

Objetos de audio, uno por clave de `SOUND_FILES`:

```js
const sounds = {};   // { bounce: HTMLAudioElement, break: HTMLAudioElement }
```

Convenciones:

- `playSound(name)` recibe `'bounce'` o `'break'`. No hace nada si `state.muted` es `true`.
- Cada reproducción usa una copia del elemento (`cloneNode()`), para que dos sonidos seguidos se solapen en vez de cortarse.
- `play()` devuelve una promesa. Un rechazo (por ejemplo, política de autoplay) se captura y se ignora sin error en consola.
- `initGame()` no toca `state.muted`: reiniciar la partida conserva el silencio elegido.

## Plan de implementación

1. Añadir `SOUND_FILES`, `sounds`, `state.muted` y `playSound(name)` en `game.js`, creando los `Audio` al cargar el script. Prueba manual: tras hacer clic en la página, ejecutar `playSound('break')` en la consola suena, y con `state.muted = true` no suena.
2. Llamar a `playSound('bounce')` en los rebotes de pared izquierda, pared derecha, techo y pala dentro de `updateBall()`. Prueba manual: se oye el rebote en los cuatro puntos y no al lanzar la bola ni al perderla.
3. Llamar a `playSound('break')` en `checkBlockCollision()` al romper un bloque. Prueba manual: cada bloque roto suena una vez, sin `ball-bounce.mp3` en ese rebote, y varios bloques seguidos se solapan.
4. Añadir la tecla M (`e.code === 'KeyM'`, ignorando `e.repeat`) que alterna `state.muted`, y dibujar el indicador "Sonido: ON/OFF" en `drawHUD()`. Prueba manual: M silencia y reactiva, el texto cambia, y tras reiniciar la partida el estado se conserva.
5. Actualizar `README.md` con la tecla M y el comportamiento del sonido.

## Criterios de aceptación

- [ ] Abrir el juego desde un servidor estático no produce errores en la consola.
- [ ] La bola al rebotar en la pared izquierda, la derecha, el techo o la pala reproduce `ball-bounce.mp3`.
- [ ] Romper un bloque reproduce `break-sound.mp3` y no `ball-bounce.mp3` en ese mismo rebote.
- [ ] Romper dos bloques en frames consecutivos reproduce dos sonidos solapados, sin cortar el primero.
- [ ] Lanzar la bola, perder una vida y los overlays de victoria o game over no reproducen ningún sonido.
- [ ] Pulsar M silencia el juego: ninguna acción posterior reproduce sonido.
- [ ] Pulsar M otra vez reactiva el sonido.
- [ ] Mantener M pulsada no alterna el estado más de una vez.
- [ ] El texto "Sonido: ON" o "Sonido: OFF" aparece abajo a la derecha del canvas y refleja el estado real.
- [ ] Reiniciar la partida desde un overlay conserva el estado de silencio.
- [ ] Si un archivo mp3 no carga o el navegador bloquea la reproducción, el juego sigue funcionando sin errores sin capturar.
- [ ] `README.md` menciona la tecla M.

## Decisiones

- **Sí:** `ball-bounce.mp3` en paredes, techo y pala; `break-sound.mp3` en bloques. Así cada tipo de choque tiene un sonido propio.
- **No:** `ball-bounce.mp3` además de `break-sound.mp3` al romper un bloque. Sonarían a la vez y ensuciarían el efecto.
- **Sí:** tecla M para silenciar, sin persistencia. Cubre la necesidad real con una sola tecla.
- **No:** localStorage para el silencio. Añade persistencia y versionado para un ajuste trivial; va en otro spec si hace falta.
- **No:** control de volumen. Se reproduce al volumen por defecto del navegador.
- **Sí:** `cloneNode()` por reproducción. Reutilizar un único `Audio` corta el sonido anterior cuando se rompen bloques seguidos.
- **Sí:** el código vive en `game.js`. Es poco código y evita un script global más en `index.html`.
- **Sí:** el silencio sobrevive al reinicio de partida, porque es una preferencia del jugador y no parte del estado de la partida.
- **Sí:** el indicador va abajo a la derecha, para dejar libre el centro del HUD superior, que usa el spec 03 para el nivel.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| La política de autoplay del navegador bloquea el audio antes de la primera interacción. | El primer sonido llega después del lanzamiento con Espacio o clic, que cuenta como gesto del usuario. Los rechazos de `play()` se capturan. |
| Muchos clones de `Audio` seguidos consumen recursos. | Cada clon es corto y se libera al terminar; con un máximo de un bloque roto por frame el volumen es bajo. |
| Un archivo mp3 no se encuentra al servir la raíz. | La carga fallida no detiene el juego; solo no suena. |

## Qué **no** entra en este spec

- Música de fondo.
- Sonidos para perder vida, lanzar, victoria, game over o cambio de nivel.
- Control de volumen.
- Persistencia del silencio.
- Niveles (spec 03).

Cada uno de ellos, si se aborda, va en su propio spec.
