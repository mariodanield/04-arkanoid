# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Idioma: responder siempre en español en este proyecto.

## Estado del proyecto

Juego Arkanoid/Breakout para el navegador: HTML + JavaScript + Canvas 2D, sin librerías, sin sistema de build, sin manifiesto de paquetes, sin linter y sin tests. Es un repositorio git (rama `main`). Los specs 01 (MVP), 02 (sonido) y 03 (niveles) están en estado `implementado`.

`README.md` (en español) es la referencia de cara al usuario: cómo ejecutarlo, controles, reglas, niveles y sonido. Hay que mantenerlo al día cuando cambie el comportamiento (los specs lo incluyen en su alcance).

## Cómo ejecutarlo

El spritesheet se carga con ruta relativa, así que **no funciona con `file://`**. Servir la raíz del proyecto con un servidor estático y abrir el navegador:

```
python -m http.server 8000   # luego http://localhost:8000
```

Validación rápida de sintaxis sin navegador: `node --check game.js`. No hay tests automáticos; la verificación es manual contra los criterios de aceptación del spec.

## Estructura

- `index.html` — canvas de 640×480; carga `assets/spritesheet.js` y luego `game.js` (scripts globales, sin módulos; el orden importa).
- `game.js` — toda la lógica: constantes (`LEVELS`, `LEVEL_LEGEND`, velocidades…), `state`, sonido, `createBlocks`, `initGame`, `update`/`draw`/`loop`, colisiones y HUD. El game loop se inicia desde el callback de `loadSpritesheet`.
- `assets/spritesheet.js` — script global que define `SPRITES`, `EXPLOSION_FRAMES`, `EXPLOSION_DURATION = 150`, `loadSpritesheet(cb)`, `drawSprite(ctx, name, x, y, w, h)` (`'paddle'`, `'ball'`, `'block_<color>'`) y `drawFrame(ctx, frame, x, y, w, h)`. Dibujar no hace nada hasta que el PNG cargue. Las explosiones de `gray` reutilizan los frames de `red`.
- `assets/spritesheet-breakout.png`, `assets/sounds/ball-bounce.mp3`, `assets/sounds/break-sound.mp3` — recursos.
- `specs/` — especificaciones (ver más abajo).
- `.agents/skills/spec`, `.agents/skills/spec-impl` — skills del flujo spec-driven (fijadas en `skills-lock.json`, de `Klerith/fernando-skills`).
- `.claude/skills/neko` — skill invocable por el usuario para responder como un gato.

## Flujo spec-driven (obligatorio para funcionalidades nuevas)

Toda funcionalidad nueva pasa por un spec antes de tocar código. Un spec es el contrato: si es vago, el código improvisa.

### Ciclo de vida

```
/spec <descripción>  →  specs/NN-slug.md (Draft)  →  humano revisa y pone "Aprobado"  →  /spec-impl NN-slug  →  verificar criterios  →  "Implementado"
```

Estados válidos: `Draft`/`Borrador`, `En revisión`, `Aprobado`, `Implementado`, `Obsoleto`. Los specs de este repo escriben la cabecera con `**Status:**` y el valor en español minúscula (`implementado`); mantener esa convención. **Solo el humano** cambia un spec a `Aprobado`; el agente nunca lo hace.

### `/spec` (diseño, nunca escribe código)

1. Lee `CLAUDE.md`/`README.md` y al menos los dos specs más recientes para copiar idioma, estados y títulos de sección.
2. Hace preguntas de aclaración en bloques de 3–5 (alcance, datos, integración, persistencia, UX/estados, riesgos, decisiones cerradas). No se salta esta fase.
3. Escribe el spec completo y lo guarda en `specs/NN-slug.md` (siguiente número correlativo de dos dígitos, slug en kebab-case) con estado `Draft`. Fecha tomada de `date +%F`, nunca inventada.
4. Crea `specs/.spec-config.yml` solo si no existe. Se detiene: no propone implementar.

### Formato de un spec

Cabecera en blockquote, en este orden:

```markdown
# SPEC NN — Título corto y descriptivo

> **Status:** Draft
> **Depends on:** SPEC 01, SPEC 02
> **Date:** YYYY-MM-DD
> **Objective:** Una sola frase. Si necesita dos, la funcionalidad es demasiado grande: dividir.
```

Secciones (los specs existentes las llaman así, en español, y siguen este orden):

1. `## Por qué existe este spec` (opcional; el porqué, no el qué)
2. `## Alcance` — sub-bloques obligatorios **Dentro** y **Fuera de alcance (para otros specs)**
3. `## Modelo de datos` — estructuras reales con nombres reales; si no hay datos nuevos, decirlo explícitamente
4. `## Plan de implementación` — pasos numerados; cada paso deja el sistema ejecutable y es commiteable por sí solo (máx. ~30–50 líneas de código por paso). El último paso no es "probar todo"
5. `## Criterios de aceptación` — checklist booleana y verificable (nada de "funciona bien")
6. `## Decisiones` — qué se eligió **y qué se descartó**, con motivo
7. `## Riesgos` (opcional) — tabla riesgo/mitigación
8. `## Qué **no** entra en este spec` — refuerzo final del "fuera de alcance"

Reglas de redacción: una idea por frase, nombres concretos (archivos, constantes, claves), sin TODOs, sin funciones completas (solo snippets cortos para ilustrar datos), markdown estándar.

### `/spec-impl NN-slug` (implementación)

Acepta nombre completo, solo número o solo slug. Fases:

1. **Identificar** el spec en `specs/`.
2. **Validar estado**: solo continúa si es `Aprobado` (o equivalente). Cualquier otro estado → se detiene con el mensaje de error estándar, sin crear rama ni tocar código.
3. **Rama**: si el working tree tiene cambios sin commitear, pregunta antes. Crea/cambia a `spec-NN-slug` (si ya existe, lee `git log` y propone desde qué paso reanudar). Muestra objetivo, alcance, plan y criterios.
4. **Implementar paso a paso**: pide confirmación para empezar y se pausa tras cada paso para que el humano revise el diff.

Reglas que se mantienen durante la implementación:

- Se implementa **exactamente** lo que dice el spec. Si algo parece subóptimo, se menciona como observación pero se implementa lo acordado; los cambios van al spec, no al código por sorpresa.
- Ante una ambigüedad: parar, describirla, dar 2–3 opciones y esperar decisión. No improvisar.
- Lo que quede fuera del alcance del spec no se implementa en esa rama; se sugiere anotarlo para el siguiente spec.
- Al terminar el último paso: verificar los criterios de aceptación uno a uno; si todos pasan, el humano actualiza el estado a `Implementado` y hace el commit final antes de mergear.

### Configuración (`specs/.spec-config.yml`)

- `AutoCreateBranch: true` — `/spec-impl` crea y cambia a `spec-NN-slug` sin preguntar (con `false` pregunta `[y/N]`).
- `AutoCommitSteps: false` — `/spec-impl` nunca hace commit; solo si es `true` commitea cada paso con el mensaje exacto `spec-NN-step-MM` (con `git add` de archivos concretos, nunca `-A` ni `.`, y sin push). Hoy es `false`: no commitear salvo que el usuario lo pida.

### Convenciones del repo

- Una rama por spec: `spec-01-arkanoid-mvp`, `spec-02-sonido`, `spec-03-niveles`; `main` contiene el resultado integrado.
- Specs existentes: `01-arkanoid-mvp` (juego base: pala, bola, bloques, vidas, puntos), `02-sonido` (efectos y tecla M), `03-niveles` (3 niveles en `LEVELS`, progresión, HUD "Nivel: N/3"). Cuando un spec depende de otro, se declara en `Depends on` y se comprueba que exista.
- Al implementar un spec, actualizar también `README.md` si cambia lo que ve el usuario (controles, reglas, estructura).
- Funcionalidades fuera de alcance de los specs actuales (candidatas a specs nuevos): velocidad creciente por nivel, bloques resistentes o power-ups, overlay de "Nivel completado", editor/selector de niveles, persistencia entre sesiones.
