# Dashboard, navegación por carpetas y metas dormidas

Parte de la documentación de sistema de `mi-cerebro`. Ver [`index.md`](./index.md) para el mapa completo.

## Hoy (`/`)

La portada única de la app (`features/home/`). Desde el rediseño 2026-12-25 absorbe el viejo Inicio (que era un manual) y el Panel (`/dashboard`, que ahora redirige). El manual y los "Flujos típicos" viven en `/guide` (`features/guide/`).

Bloques: captura (una línea que se guarda como nota, tarea o recordatorio según lo escrito, `core/intents/dated-capture.service.ts`), Para hoy (lo vencido primero, se marca en el lugar), Seguir donde dejaste, Próximos avisos, Metas activas, Algo para retomar y Primeros pasos (hasta completarlos u ocultarlos). En celular no lleva captura: se usa "Crear".

**Servicio central**: `core/dashboard/dashboard.service.ts` (`providedIn: 'root'`) inyecta `TasksService`/`GoalsService`/`RemindersService`/`NotesService`/`WritingsService`/`ListsService` y deriva `computed()` signals sobre sus `summaries()` — mismo molde que `core/calendar/calendar-events.service.ts` (regla 10, §4.2 de [`reglas.md`](../proyecto/reglas.md)). La lógica de filtro/orden vive en funciones puras en `core/dashboard/dashboard-filters.ts` (testeadas sin `TestBed`):

- Tareas de hoy o vencidas (no `done`).
- Objetivos activos (no `completed`), ordenados por vencimiento con prioridad como desempate.
- Recordatorios próximos (no `done`/`paused`).
- Notas + escritos recientes, fusionados por `updatedAt`.

Una feature no importa tipos de otra (`no-restricted-imports`), así que `core/dashboard/dashboard.types.ts` define los tipos de vista que el servicio arma antes de exponer los signals. El tutorial de la página conserva el id `dashboard`.

### Algo para retomar (resurfacing pasivo)

Mecanismo de recuperación pasiva para notas/escritos/listas/capítulos de libro: sin esto, la única forma de reencontrar contenido viejo era la búsqueda activa.

- `DashboardEntryKind` incluye `'note' | 'writing' | 'list' | 'book-chapter'`; `dashboardEntryRoute` resuelve la ruta por kind vía un `Record<DashboardEntryKind, string>`.
- `dashboard-filters.ts` expone `mergeResurfacePool` (pool completo, sin recortar ni ordenar) y `selectResurfaceEntries(pool, excludedIds, now, random?)`: filtra candidatos con `updatedAt` de más de `DASHBOARD_RESURFACE_STALE_DAYS` (14) días y hace un muestreo ponderado sin reemplazo — peso lineal según antigüedad en días — hasta `DASHBOARD_RESURFACE_LIMIT` (3 entradas). Si la exclusión deja el pool elegible vacío, se ignora la exclusión (mismo patrón "agotar el pool" usado en otras partes del sistema para no bloquearse cuando se acaban los candidatos). `random` es inyectable (default `Math.random`) para poder testear los pesos con rolls fijos.
- `DashboardService` mantiene `resurfaceEntries` (computed) y `resurfaceExcluded` en memoria, con `reshuffleResurface()` moviendo lo mostrado a la exclusión para el próximo pick. El bloque tiene un botón para pedir otra selección sin salir de la página, y una preview de texto de 2 líneas (clase `.preview`, `line-clamp`) — para `ListSummary`, que no tiene campo `preview`, se deriva de `previewItems.join(' · ')`.
- **Capítulos de libro**: `BooksService` expone `chaptersIndex` (signal) con `refreshChaptersIndex()`/`ensureChaptersIndexLoaded()` cargado de forma lazy — solo Hoy paga el costo de aplanar capítulos a `BookChapterEntry`, no el boot de la app.
- **Modo "Relacionado"**: toggle en el widget que cambia la query a la última entidad visitada antes de entrar a Hoy (`ContinuityService.getPreviousRoute()`, distinto de `getLastRoute()` que ya apunta a Hoy cuando se lo lee). Esa entidad se resuelve contra el propio pool (`resolveContinuityEntry`) y se busca vía `SearchIndexService.query(...)` (`selectRelatedEntries`, top-N sin umbral), usando `combineWith: 'OR'` — el modo `'AND'` (default del índice, usado por el command palette) exige que el candidato contenga todas las palabras del título+preview de contexto, lo cual no devuelve nada para prosa real de más de 1-2 palabras.
- **Persistencia**: `resurfaceExcluded` se guarda en `localStorage` (`dashboard-resurface-storage.ts`) con TTL de 14 días; usa `Map<id, excludedAtMs>` en vez de `Set` para no resetear el TTL de una entrada ya excluida en cada save. Hay un botón "✕" por fila para descartar un ítem puntual, sobre el mismo store que el shuffle.
- Selección por similitud de texto (MiniSearch) como modo adicional al aleatorio queda fuera de alcance — ver `docs/deferred/index.md`.

### Índice de búsqueda compartido: `rebuildKind`

El cierre de este ítem destapó un bug preexistente que afectaba a todo el buscador, no solo al dashboard: 6 de los 8 servicios de entidad (`notes`/`tasks`/`goals`/`lists`/`writings`/`books`) llamaban `search.rebuild(indexDocs)` en su `refresh()`, vaciando **todo** el índice compartido antes de resembrar solo sus propios docs. Como `WorkspaceRefreshService.refreshAll()` los corre en secuencia fija y `books.refresh()` es siempre el último de los 6, ese servicio ganaba de forma determinística y borraba los otros 5 kinds en cada boot. `files`/`galleries` ya evitaban el problema con `upsert()` aditivo por doc.

Fix: `SearchIndexService.rebuildKind(kind, docs)` descarta y resiembra solo las entradas de ese kind puntual, dejando el resto intacto (conmutativo en vez de last-write-wins). Los 6 call sites migraron de `rebuild()` a `rebuildKind(<KIND>, ...)`.

## Navegación por carpetas: breadcrumb en las secciones de tarjetas

La navegación por carpetas es breadcrumb + drill-down dentro de cada sección, tipo explorador de archivos. No hay árbol lateral.

**Contrato de URL**: query param `?folder=<path>` por sección; ausencia de query param = raíz (nunca `?folder=` vacío). Mismo patrón que Calendar: `toSignal(route.queryParamMap)` para leer, `router.navigate([], { queryParams: { folder: path || null }, queryParamsHandling: 'merge' })` para escribir.

**Componente compartido**: `shared/folder-breadcrumb/` (`FolderBreadcrumbComponent` + helpers puros `immediateChildFolders`/`folderCrumbs`/`folderLeafName` en `folder-children.ts`), sin imports de `features/*` (regla 4.2.10 de [`reglas.md`](../proyecto/reglas.md)). Suma outputs opcionales `childDragOver`/`childDrop` (path + `DragEvent` nativo) para soltar un ítem arrastrado directo sobre la tarjeta de una subcarpeta sin tener que entrar primero — aditivo, no rompe a los consumidores que no los usan.

**Filtro por carpeta actual**: match exacto (`entity.folder === currentFolder()`), no el `isInsideFolder` recursivo usado para cascade-delete — en un drill-down las subcarpetas no deben sangrar contenido a la vista del padre.

**CRUD de carpetas**: `core/folders/folder-crud.ts`, con el diálogo propio `shared/folder-action-dialog/`. `core/folders/folder-actions.controller.ts` (`FolderActionsController`) lo empaqueta para una página: crear, administrar y **mover una entidad** (`moveEntity`), que es lo que usa "Mover a carpeta" en el menú "Más" de notas, listas, escritos, tareas y metas.

Todas las secciones (`notes`, `tasks`, `goals`, `lists`, `images`, `files`, `books`, `writings`) siguen el mismo patrón: bloque `params`/`currentFolder`/`allFolders` + `computed` `inCurrentFolder`/`visibleCollections` + `<mc-folder-breadcrumb>` en el template + handlers que llaman a `core/folders/folder-crud.ts`. `tasks-patio` (archivo histórico de tareas cosechadas) y el overlay de detalle de `files`/`images` quedan fuera de alcance a propósito: son vistas cross-carpeta por diseño, no de navegación jerárquica.

`books` es la excepción: la estantería muestra todos los estantes a la vez y se puede entrar a uno. "Seguir donde dejaste" (`writings`) y "Seguir leyendo" (`books`) son globales a propósito: no se acotan a la carpeta actual.

## Metas dormidas

Las metas guardaban plazo y progreso pero nada detectaba que llevaran tiempo sin tocarse. El schema de `Goal`/`GoalSummary` (v8) suma `lastProgressAt`; sobre ese campo se deriva `isGoalDormant`, comparado contra el umbral configurable `settings.goals.dormantThresholdDays` (placeholder ya existente, cableado acá; default 30 días).

**Superficies que muestran el estado dormido**, todas leyendo el mismo cálculo:

- Hoy: marca junto al progreso cuando `goal.dormant`.
- Wall (`/goals`): la estrella se desatura y deja de titilar vía clase CSS `.dormant` — sin sumar otro color, porque la dormancia es un eje distinto de "urgente por plazo" y no deben pisarse visualmente.
- Editor individual (`/goals/:id`, `GoalConstellationEditorComponent`): `GoalsContainer` calcula `isGoalDormant` con `SettingsService` y lo pasa como input `dormant` a través de `GoalEditorPaneComponent`; mismo ícono 🌙 junto al título en el nameplate.

La geometría y la vista del cielo son funciones puras en `features/goals/models/goal-layout.ts` y `goal-view.ts`; las acciones de la página están en `containers/goal-wall.actions.ts`.
