# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Idioma: responder siempre en español en este proyecto.

## Estado del proyecto

Juego tipo Arkanoid/Breakout en etapa temprana. **Todavía no hay código del juego, sistema de build, manifiesto de paquetes, linter ni tests**, y el directorio no es un repositorio git. Solo existen assets y skills de flujo de trabajo.

`README.md` (en español) describe el juego como un proyecto en Python/Pygame y dice que aún no está implementado. Sin embargo, el único código existente, `assets/spritesheet.js`, es JavaScript para navegador (Canvas 2D). Por lo tanto, el lenguaje/stack no está definido: confirmarlo con el usuario antes de crear la estructura (lo más probable es un juego de navegador que use `assets/spritesheet.js`).

## Assets

- `assets/spritesheet-breakout.png` — spritesheet único con todos los gráficos.
- `assets/spritesheet.js` — script global (sin módulos) que define:
  - `SPRITES` (paddle, ball y `blocks` por color: gray, red, yellow, cyan, magenta, hotpink, green) y `EXPLOSION_FRAMES` (4 frames por color, `EXPLOSION_DURATION = 150`). Cada entrada es un rectángulo origen `{ sx, sy, sw, sh }` dentro del PNG. Nota: las explosiones de `gray` reutilizan los frames de `red`.
  - `loadSpritesheet(cb)` — carga el PNG con ruta relativa a la página (`'assets/spritesheet-breakout.png'`, así que el HTML debe estar en la raíz del proyecto y servirse de modo que la imagen cargue), lo copia a un canvas offscreen y ejecuta los callbacks en cola cuando está listo. Dibujar no hace nada (sin error) hasta que cargue, por lo que el game loop debe iniciarse desde el callback.
  - `drawSprite(ctx, name, x, y, w, h)` — `name` es `'paddle'`, `'ball'` o `'block_<color>'`; `drawFrame(ctx, frame, x, y, w, h)` dibuja cualquier frame crudo (usado para explosiones).
- `assets/sounds/ball-bounce.mp3`, `assets/sounds/break-sound.mp3` — efectos de sonido.

## Flujo de trabajo basado en specs

`.agents/skills/spec` y `.agents/skills/spec-impl` (fijados en `skills-lock.json`, de `Klerith/fernando-skills`) definen el flujo para nuevas funcionalidades:

- `/spec <descripción>` — hace preguntas de aclaración y luego escribe `specs/NN-slug.md` (estado `Draft`; nunca escribe código). Crea `specs/.spec-config.yml` si no existe.
- `/spec-impl NN-slug` — solo continúa si el estado del spec es `Approved` (lo cambia el humano, nunca el agente). Crea la rama `spec-NN-slug` (requiere git; `AutoCreateBranch` es true por defecto) e implementa el plan paso a paso, pausando para revisión tras cada paso. Solo hace commit por paso si `AutoCommitSteps: true`. Se implementa exactamente lo que dice el spec; los cambios al spec van en el spec, no como cambios sorpresa en el código.
- Los specs deben escribirse en el mismo idioma que los specs existentes y que el usuario.

`.claude/skills/neko` es una skill invocable por el usuario para responder como un gato.
