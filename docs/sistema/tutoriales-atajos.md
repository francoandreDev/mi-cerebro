# Tutoriales guiados y atajos por página

Parte de la documentación de sistema de `mi-cerebro`. Ver [`index.md`](./index.md) para el mapa completo.

Sistema de tutoriales interactivos por página (fallback del diseño auto-explicativo, nunca su reemplazo) más el diálogo de atajos de teclado filtrado por página. La arquitectura completa — `TutorialStep`/`TutorialDefinition`, `TutorialStepAction`, `tier`/`moreDetail`/`skipIfMissing`, flujos cross-página, el picker multi-flujo, `ShortcutBinding.pageScope` — está especificada en `docs/proyecto/reglas.md` §4.6.15b y el párrafo "Varios flujos por página, seleccionables" que le sigue. Este documento no repite esa spec: es el inventario de qué existe hoy sobre ese motor.

## Piezas del motor (resumen, ver reglas.md para el detalle)

- `core/tutorials/` — `TutorialService` (`register()`/disposer estilo `ShortcutsService`, `start(id, mode)`, `tutorialsForPage(pageId)`, `hasTutorialFor(pageId)`), `tutorial.types.ts`, `tutorial-storage.ts` (visto/no visto en `localStorage`), `tutorial-action-matching.ts`.
- `shared/tutorial-overlay/` — `TutorialOverlayComponent`, montado una sola vez en `AppShellContainer`. Spotlight sobre `anchorSelector`, listener de `action` en capture phase, toggle "Ver más detalle" para `moreDetail`, salto automático (`skipIfMissing`) cuando el anchor no existe en el DOM.
- `layout/components/page-help-control.component.ts` — menú "?" junto a la marca: tutoriales de la página, guía (`/guide`), atajos y última versión guardada.
- `core/shortcuts/route-page-id.ts` — única fuente de "ruta → slug de página", usada tanto por el picker de tutoriales como por el filtrado de atajos.

## Historia de una pieza que ya no existe: `entity-tutorial.builder.ts`

Durante la Fase 3 se introdujo `core/tutorials/entity-tutorial.builder.ts` (`buildEntityTutorial()`) para generar 14 tutoriales reciclando el copy de `core/home-content/home-content.ts` (el contenido de las cards de la home) y evitar reescribir texto 14 veces. La Fase 6 revirtió esa decisión: el copy de home-content está pensado como "qué hay en esta sección" (3-4 líneas para una card), no como instrucciones paso a paso con un gesto concreto por step — violaba la regla de "un gesto por step". El builder se eliminó por completo; **hoy no hay generador compartido de tutoriales**, cada `<feature>.tutorial.ts` escribe su propio `TutorialStep[]` a mano, con copy dedicado bajo claves `<feature>.tutorial.<slug>.title`/`.body`. `home-content.ts` sigue existiendo, pero es un consumidor totalmente distinto (las cards de `/guide`), sin relación con los tutoriales de página.

## Patrón compartido: carpetas (`*-folders`)

Notes, Files, Lists, Tasks, Goals y Books repiten el mismo sub-flujo (crear/renombrar/mover subcarpeta, navegar breadcrumbs) porque las seis usan `shared/folder-breadcrumb/`. La decisión registrada (ítem 8.86) fue **no** abstraer un generador de contenido compartido — cada página igual necesita su propia `TutorialDefinition`, anchors y ruta, y una feature no puede importarle contenido a otra (regla 10). Lo que sí se comparte es la convención de copy: mismo texto base ("Creá una carpeta" / "Entrá a una carpeta con click" / "Renombrá, moví o borrá una carpeta" / "Volvé a la raíz con un click") en los seis flujos, particularizado solo donde el gesto real difiere — Books permite soltar un libro sobre una subcarpeta desde el estante (gesto real de `dragstart`, reemplaza el step de "abrir con click" por uno de "soltar para mover"), mientras que Notes, Goals, Tasks, Lists y Files no tienen drag-and-drop hacia el breadcrumb y ese step queda como "abrir subcarpeta con click". Notes y Books habían quedado con un tono de copy distinto al de Tasks/Goals/Lists/Files (escritos en una pasada anterior a que la convención de 8.86 quedara asentada); se unificaron los cuatro títulos/bodies base de ambos al texto compartido de arriba, dejando solo lo específico de cada uno (moreDetail de Notes sobre no tener drag-and-drop, step de scheduling de Notes, step de drop de Books).

## Selector multi-flujo por página (`pageId`)

Una página puede registrar más de una `TutorialDefinition`. `pageId` (no `id`) agrupa definiciones para la ayuda: si `tutorialsForPage(pageId)` devuelve una sola, arranca directo; si devuelve varias, el menú "?" lista el `labelKey` de cada una. `autoStartIfUnseen: true` ya no abre el overlay: `TutorialService.suggestion` muestra una fila propia al pie de la página, que no tapa nada (`layout/components/tutorial-suggestion.component.ts`, "¿Querés un recorrido rápido…?" con Mostrame / Ahora no); "Ahora no" lo marca como visto. Solo la definición pensada como recorrido principal de la página lleva `autoStartIfUnseen: true` — es siempre la que cubre el circuito CRUD central, la que un usuario nuevo necesita el día uno. El resto son manuales, descubribles solo desde el picker.

**Criterio para separar un sub-flujo en su propia `TutorialDefinition`** en vez de plegarlo con `tier`/`moreDetail` dentro del flujo existente (los tres deben cumplirse):

- **Independiente** — no requiere haber hecho los steps de otro flujo antes.
- **Sustancial** — al menos 3 steps propios.
- **Nombrable** — un `labelKey` corto y distinto del resto de los flujos de esa página.

Vivir en una tab o sub-ruta distinta refuerza el caso pero no es requisito. Existe además una tercera categoría, sin flujo ni step con `action`: **mención de existencia** — un `TutorialStep` puramente descriptivo para funciones reales pero demasiado situacionales para tener un único gesto que practicar (ej. combinaciones libres de un buscador).

El picker es hoy una lista plana; se mantiene usable mientras ninguna página supere ~5-6 entradas (ninguna lo hace agrupando tabs afines, ver Settings más abajo) — categorías visuales quedan sin construir por YAGNI hasta que haga falta.

## Inventario por sección (17/17 con tutorial)

Cada línea nombra la/s `TutorialDefinition` de la página (`pageId`) y el conjunto de gestos que cubre, no el texto exacto de cada step.

- **Notes** (`notes`) — 4 definiciones: lo esencial (crear/abrir/tags/buscar con Ctrl+K real), organizar en carpetas, editor avanzado (toolbar por categorías vía `moreDetail`), comentarios/borradores.
- **Tasks** (`tasks`) — lo esencial (alta con Enter y fecha en el texto, marcar con el círculo, menú de la tarea, Filtrar), patio de cosechas, editor completo, carpetas.
- **Goals** (`goals`) — lo esencial (elegir una meta, pasos, menú del panel, opciones, abrir), constelación del detalle, carpetas.
- **Lists** (`lists`) — lo esencial, tiza (desde "Más" o Ctrl+Shift+T), carpetas.
- **Writings** (`writings`) — lo esencial, explorar la biblioteca (buscar, etiquetas y vistas en la misma página).
- **Books** (`books`) — estantería y modos, carpetas, índice de capítulos, editor avanzado, comentarios y propuestas, lectura en voz alta.
- **Images** (`images`) — 1 definición: visor, agregar (botón, Ctrl+V o arrastrar), ordenar y filtrar, museo 3D.
- **Files** (`files`) — 2: lo esencial (subida, tags, drag-and-drop de reorden, renombrar/editar/borrar colección), organizar en subcarpetas.
- **Calendar** (`calendar`) — 2: lo esencial (panel del día, alta en el lugar, arrastrar tareas, filtros), agenda semanal.
- **Reminders** (`reminders`) — 3: lo esencial (crear, recurrencia, pausa, búsqueda), atajos de teclado (j/k navegar, e abrir, espacio/Delete marcar/borrar, N nueva paloma), posponer y gestionar (snooze 1h/1d/lunes/finde, duplicar, eliminar desde el menú ⋮).
- **Music** (`music`) — 3: lo esencial, playlists, traer de YouTube (los pasos abren antes "Agregar música", ancla `music-add`).
- **History** (`history`) — 3: lista por día, restaurar una versión, y `history-year` para "Ver el año completo".
- **Variants** (`variants`) — 3: lo esencial, administrar una variante, comparar y unir (`/variants/merge`).
- **Tags** (`tags`) — 2: lo esencial (filtrar, ver el contenido al lado), organizar (color, renombrar, combinar, eliminar).
- **Settings** (`settings`) — 4: buscador y grupos, respaldo, avisos y metas, tema y export.
- **Hoy** (`dashboard`) — 1 definición, sobre los bloques de `/`.
- **Guía** (`/guide`) — sin tutorial propio: es el punto de entrada a los flujos cross-página.

Dos definiciones adicionales no viven bajo ningún `pageId` de sección porque su contenido está gateado por un overlay o por configuración, no por ruta:

- **Command Palette** (`command-palette`) — abrir (click en Buscar, Ctrl+K o Ctrl+P), escribir, navegar resultados con flechas, Enter abre; sintaxis `tag:<label>` y modo dual recientes/resultados como `moreDetail`. Registrado desde `CommandPaletteContainer`, `autoStartIfUnseen: true` (dispara la primera vez que se abre la app).
- **Sync** (`sync`) — conexión en tres pasos si no hay remoto; si lo hay, subir, traer y subida automática (`skipIfMissing` permite una sola definición).

`features/onboarding/` (wizard de arranque) y `features/dev/` (herramienta interna) quedan fuera del conteo de cobertura — no ameritan tutorial sobre sí mismos.

## Flujos cross-página (`home.flow.*`)

`core/tutorials/home-flows.tutorial.ts`, registrado una sola vez en `AppShellContainer` (siempre montado), `autoStartIfUnseen: false` — un flujo cross-página nunca se dispara solo, lo arranca el botón "Recorrer este flujo" de las cards de "Flujos típicos" en `/guide`:

- **`PROJECT_FLOW_TUTORIAL`** (`/goals → /writings → /tasks → /calendar`).
- **`DAILY_FLOW_TUTORIAL`** (`/calendar → /goals → /tasks → /reminders`).
- **`TAGVIEW_FLOW_TUTORIAL`** (command palette `tag:` → `/tags/:id`).
- **`STUDY_FLOW_TUTORIAL`** (`/books` → quick-capture global Alt+Shift+N desde el reader → `/tags`).

Todos reusan los anchors ya existentes de cada página (cero anchors nuevos) y navegan con `TutorialStep.route` antes de medir el siguiente anchor — salvo los steps de reader de `STUDY_FLOW_TUTORIAL`, que se quedan en la ruta activa y usan `skipIfMissing` porque el reader vive en `/books/:id/leer` (id dinámico, sin anchor genérico posible de rutear). Dos flujos "de hoy" no se construyen como flujo cross-página aparte porque ocurren enteros dentro de una sola página: _Capturar una idea suelta_ (`/notes`) y _Escribir algo largo_ (`/writings`) — sus botones "Recorrer" llaman directo a `tutorials.start('notes'|'writings')`, navegando primero si hace falta. `HOME_WORKFLOWS_FUTURE` (`home-content.ts`) quedó vacío: `study` y `tagview` eran los dos únicos flujos "próximamente" y ambos se promovieron a `HOME_WORKFLOWS_TODAY` una vez cableadas las funciones que describían (quick-capture global desde el reader, vista cross-tag unificada).

## Diálogo de atajos ("Atajos de la página")

`ShortcutBinding.pageScope?: string` filtra el diálogo de `?` (`KeyboardHelpDialogComponent`) a un tercer grupo "De esta página", además de los grupos `global`/`editable-safe` de siempre (que excluyen los bindings con `pageScope` para no duplicarlos). El slug de página viene de `core/shortcuts/route-page-id.ts`, la misma fuente que usa el picker de tutoriales. "Atajos de la página", en el menú "?", abre el diálogo ya filtrado a la página activa; a diferencia del ícono de tutorial, está siempre visible (no depende de que la página tenga tutorial registrado).

## Práctica de gestos reales (`TutorialStepAction`)

Un step puede pedir la interacción real en vez de solo lectura + "Siguiente": `{ event: 'click' | 'submit' | 'keydown' | 'dragstart', selector?, key?, ctrlOrMeta?, shiftKey?, altKey? }`. El botón "Siguiente" nunca se deshabilita (regla de accesibilidad §4.13) — practicar el gesto es un premio, no la única vía de avance. Eventos **no soportados**: `input` (texto libre — todos los buscadores del proyecto quedan sin `action` por este motivo) y `drop` (soltar archivos externos desde el SO — el drag-and-drop de reorden interno sí se detecta vía `dragstart`), ni `contextmenu` (click derecho — los gestos que dependen de él quedan descriptivos).

## Estado abierto

Ítem 26 (fase 8, `docs/proyecto/roadmap-26-tutoriales.md`) cerrado por completo — las 17 páginas + Command Palette + Sync tienen cobertura, incluidos los sub-flujos de Variants/Writings/History y el checklist de onboarding de Home. Checklist de onboarding en Home implementado: 4 ítems (primera nota, elegir tema, primer objetivo, recorrer un flujo) en `features/home/components/onboarding-checklist.component.ts` + `core/onboarding/`.
