# Entidades

Parte de la documentación de sistema de `mi-cerebro`. Ver [`index.md`](./index.md) para el mapa completo.

Cubre el roster completo de tipos de entidad (notas, tareas, metas, listas, escritos, libros, imágenes, archivos): el patrón compartido de servicio y editor, y qué es específico de cada uno. La concurrencia entre pestañas (locks) y las migraciones de schema son transversales a todas — ver [`fundamentos.md`](./fundamentos.md); acá solo se nota cómo cada entidad se integra con esos sistemas.

## El patrón compartido

Notas fue la primera entidad implementada end-to-end y estableció el patrón que copian el resto. Cada entidad tiene:

- **Un servicio de features** (`XxxService`) que expone `refresh` (relee el índice de la entidad desde disco), `create`, `read`, `save` (escritura atómica), `deleteToTrash` (mueve a la papelera en vez de borrar; ver `core/trash`) y `moveToFolder`. El guardado dispara autosave e indexado de búsqueda, y respeta el `schemaVersion` de la entidad (migraciones automáticas al leer, ver [`fundamentos.md`](./fundamentos.md)).
- **Un componente editor-pane** (`XxxEditorPane`) con los campos propios de la entidad más los transversales: tag-picker y body TipTap.
- **Una o más rutas** (`/<entidad>/:id`) registradas en el router.
- **Integración con `EntityLockController`** (parametrizado por `kind`) para la concurrencia entre pestañas — acquire al abrir, release al cerrar o cambiar de ruta, solo-lectura cuando el lock es ajeno. Ver [`fundamentos.md`](./fundamentos.md#concurrencia-entre-pestañas).
- **Integración con la papelera y carpetas**: `TrashKind`/`KIND_DIRS` incluyen la entidad, y `TrashService`, `FoldersService`, `folder-actions` y `tree-node` saben manejar su kind.

**Pantalla de una entidad.** Notas, tareas, metas, listas y escritos comparten `shared/entity-editor/` (`mc-entity-editor`): miga y estado de guardado arriba, texto al centro (hasta 680px) y una columna de datos a la derecha (fecha, etiquetas, conexiones, aviso, versiones) que pasa abajo en pantallas de hasta 960px. El formato aparece al seleccionar texto (Alt+F10 lleva el foco ahí). Lo demás —formato completo, modos, Mover a carpeta, Eliminar— vive en "Más". El campo **Aviso** (`core/reminders/entity-reminder.service.ts`) crea un recordatorio común y una `Relation` manual entidad → recordatorio; quitarlo manda el recordatorio a la papelera.

La navegación entre secciones está en [`navegacion-descargas-responsive.md`](./navegacion-descargas-responsive.md).

A continuación, cada entidad con lo que la distingue del patrón base.

## Notas

Primera entidad end-to-end. Modelo mínimo: `title`, `body` (TipTap), `tags`. Se editan con el editor básico TipTap y se guardan a disco con escritura atómica. `NotesContainer` fue el primer integrador de `EntityLockController` (entonces `NoteLockController`, luego generalizado). Rutas `/notes`, `/notes/:id`.

Desde 900px, `/notes` muestra la lista y la nota elegida, editable, al lado. Ese panel toma el lock recién al enfocarlo, y `NoteSavesService` comparte la versión pendiente de guardar entre la lista y el detalle.

## Tareas

Modelo `Task`: `done: boolean`, `dueDates: string[]` (fechas ISO, ordenadas ascendente). `TasksService` sigue el patrón compartido. `TaskEditorPane` agrega checkbox `done`, picker de fechas con chips removibles (badge ámbar si la tarea está vencida), tag-picker y body TipTap. La introducción de tasks como segunda entidad fue el punto en que la sidebar se extrajo del container hacia el shell global y el lock controller se generalizó de `NoteLockController` a `EntityLockController` (parametrizable por kind). Rutas `/tasks`, `/tasks/:id`.

`/tasks` tiene tres columnas (Hoy, Esta semana, Después), por fecha y después por posición manual; una tarea sin fecha va a Después. El título admite la fecha escrita ("mañana", "el viernes", "30/12"). El corte del día usa la zona horaria de la persona. "N cosechadas hoy" se deduce de la última modificación, porque el modelo no guarda cuándo se marcó.

## Metas

Modelo `Goal`: `deadline: string | null` (un único plazo opcional) y `completed: boolean`. `GoalsService` sigue el patrón compartido. `GoalEditorPane` agrega checkbox `completed`, `DeadlinePickerComponent` de fecha única (chip removible, ámbar si vencida), tag-picker y body TipTap. `/goals` muestra el cielo con un panel lateral de la meta elegida (pasos, plazo, por qué importa); en celular abre siempre en lista.

Además, `GoalReminderContainer` vive globalmente en el shell: en cada navegación fuera de `/goals`, con probabilidad 1/4, muestra un banner discreto abajo a la derecha con una meta no completada (prioriza vencidas, luego las que vencen en ≤7 días, luego cualquier pendiente), con acciones para abrirla o cerrarla, y evita repetir la misma meta hasta agotar el pool disponible. Ruta `/goals/:id`.

## Listas

Modelo `List`: solo `title`, `body` (TipTap; el documento vacío arranca con un bullet list para reforzar el formato), `tags` — sin fecha ni estado. `ListsService` sigue el patrón compartido completo, incluyendo `moveToFolder`. `ListEditorPaneComponent` tiene título, tag-picker y body TipTap. Rutas `/lists`, `/lists/:id`.

`/lists` es una pizarra con columnas, ordenada por uso reciente: hasta 8 ítems por lista y "Agregar ítem" en el lugar (`appendListItem`, con flush y lock). El abecedario aparece al pasar de 20 listas.

## Escritos

Cubre artículos sueltos (forma de archivo único: `writings/<slug>.json`). Modelo `Writing`: `title`, `body` (TipTap; el documento vacío arranca con un párrafo vacío en lugar de bullets, para enmarcar prosa larga en vez de listas), `tags` — sin fecha ni estado. `WritingsService` sigue el patrón compartido completo. `WritingEditorPaneComponent` tiene título, tag-picker y body TipTap. Rutas `/writings`, `/writings/:id`.

`/writings` muestra "Seguir escribiendo", las tarjetas y la búsqueda en la misma página; Tarjetas, Estantería y Lista se eligen en su menú.

## Libros

Forma "carpeta + capítulos", en un kind separado (`books/`, no anidado bajo `writings/`, para no colisionar con el recorrido de archivo único de escritos).

**Disco:** `books/<carpeta-opcional>/<libro-slug>/_book.json` + `chapters/<capitulo>.json`.

**Modelo:** `Book` con `title`, `tags`, `order: string[]` (ids de capítulo que definen el orden visual, independiente del orden en el file system), `cover`/`back` (`BookFaceRef = {kind:'auto'} | {kind:'image', file}`) y `Chapter` con `bookId`, `title`, `body` (TipTap), `image` (`ChapterImageRef`, misma forma). Por defecto (`kind:'auto'`) portada/reverso/capítulo son procedurales (gradiente/glyph derivados del hash del id); `kind:'image'` apunta a un blob subido por el usuario.

**Servicio:** `BooksService` no sigue el patrón CRUD genérico al pie de la letra porque un libro es una colección de sub-documentos; ofrece `refresh` (recorrido custom que distingue una carpeta-libro por la presencia de `_book.json`), `createBook`, `readBook`, `saveBook`, `deleteBookToTrash` (empaqueta `{book, chapters}` como bundle JSON y borra el directorio), `restoreFromBundle`, `moveBookToFolder`, `bookDirFor`/`chaptersDirFor` (wrappers públicos sobre los resolvers de directorio privados, para que `BookImagesService` no duplique el walk de `findLoc`), y a nivel capítulo `listChapters`, `addChapter`, `readChapter`, `saveChapter`, `removeChapter` (hard-delete, sin pasar por papelera) y `reorderChapters`. La búsqueda indexa el libro y cada capítulo por separado.

**Imágenes de portada/reverso/capítulo:** `BookImagesService` (mismo dominio, servicio aparte para no crecer el ya-grande `BooksService`) guarda el blob subido directo junto al JSON del libro — `cover.<ext>`/`back.<ext>` en la carpeta del libro, `<capituloId>.img.<ext>` en `chapters/` — sin generar thumbnail (a diferencia de galerías: acá cada imagen es una instancia única por libro/capítulo, no una grilla, así que CSS puede escalar el original sin costo real). `setFace`/`clearFace`/`setChapterImage`/`clearChapterImage` actualizan el JSON vía los métodos públicos de `BooksService`; `readFaceBlob`/`readChapterImageBlob` lanzan `MCB-IMG-001` si el archivo referenciado no está en disco. El resize/encode a WebP compartido con galerías vive en `@core/images/render-thumb.util` (`renderThumb`, `guessMimeFromName`) — extraído de `GalleriesService` para que ambos consumidores usen la misma lógica sin que `books` importe de `features/images` (regla 10).

**UI:** tres pantallas, con un único `EntityLockController('book')` por libro.

- **Estantería (`/books`)**: todos los estantes a la vez, y modos Estantería, Lista y Árbol (se recuerda el elegido). Se arrastra un libro entre estantes. El Árbol dibuja una rama por carpeta con geometría determinística (`bookshelf-tree-geometry.ts`) y no admite arrastre. "Catálogo" abre el índice de toda la biblioteca y "Seguir leyendo" lleva al señalador o a la última lectura de este navegador.
- **Libro abierto (`/books/:id`)**: tapa editable e índice de capítulos siempre a la vista, con Contratapa, Cambiar tapa y acciones por capítulo.
- **Lector (`/books/:id/:chapterId`)**: dos páginas (una en celular). El formato sale al seleccionar; Escuchar, Dibujar y Progreso abren su panel; Foco oculta la navegación. La letra capital se apaga en "Más".

La cantidad de páginas se mide en el lector según el tamaño de la ventana (`book-pages.ts`) y se guarda sin marcar el libro como modificado; los capítulos nunca abiertos usan una estimación. Tapa y lector comparten el mismo cálculo.

**Papelera:** al ser una entrada-directorio, `TrashService` tiene una rama especial para `kind === 'book'` (lee el bundle, llama `restoreFromBundle`, purga el archivo); `parseEntry` extrae el título desde `raw.book.title` para bundles.

## Imágenes

Primera entidad con binarios. Forma "carpeta = galería + originales + thumbs" — toda imagen vive dentro de una colección, no hay imagen suelta.

**Disco:** `images/<carpeta-opcional>/<galería-slug>/_gallery.json` + `original/<id>.<ext>` + `thumbs/<id>.webp`.

**Modelo:** `Gallery` con `title`, `tags`, `order: string[]`, `images: GalleryImage[]` (cada una con `id`, `originalName`, `mime`, `ext`, `width`, `height`, `bytes`, `addedAt`).

**Servicio:** `GalleriesService` ofrece `refresh` (recorrido custom por presencia de `_gallery.json`), `createGallery`, `readGallery`, `saveGallery`, `addImage` (escribe el original y genera un thumb WebP de hasta 320px de lado largo vía `OffscreenCanvas`, con fallback al original si `createImageBitmap` falla — resize/encode en `@core/images/render-thumb.util`, compartido con el override de portada/capítulo de libros), `readOriginalBlob`, `readThumbBlob`, `removeImage` (hard-delete del par original+thumb), `reorderImages`, `deleteGalleryToTrash`, `restoreFromDir`, `moveGalleryToFolder`. `FsService` expone para esto `writeFileAtomicBinary(Blob|ArrayBuffer)` y `readFile(): Promise<File>`.

**UI:** `/images` muestra una sección por galería con sus fotos, "Recorrer en 3D" y "Agregar"; el orden, el filtro por etiqueta y las carpetas están en "Ordenar y filtrar". `/images/:id` tiene título editable, muro de fotos, visor y menú "Más" (etiquetas y conexiones, mover, eliminar). El museo 3D se abre con `?vista=3d`; el muro es su alternativa accesible. Las blob URLs se revocan al destruir.

**Papelera extendida a directorios:** `TrashEntry` tiene un campo `shape: 'file' | 'directory'`; `TrashService.refresh` lista tanto subdirectorios (`image__<id>__<slug>/`) como archivos `.json`; `parseDirEntry` lee el título desde el `_gallery.json` interno; `restore` tiene una rama especial para `kind === 'image'` que mueve la carpeta entera de vuelta a `images/` con un slug libre; `purge` usa `{recursive: true}` para directorios.

**Pegado desde clipboard:** `GalleriesContainer` registra un listener de `paste` en el documento (removido al destruir el componente) que ignora el evento si no hay galería activa, si el lock no es editable, o si el target del evento está dentro de un `input`/`textarea`/`[contenteditable]` (para no robarle el paste a la barra de título o al tag-picker); extrae los archivos de `event.clipboardData.items` filtrando por `kind === 'file'` y `type.startsWith('image/')`, y reusa `onAddFiles(files)`.

**Reordenamiento por drag-and-drop:** compartido entre imágenes, archivos y capítulos de libro (las tres entidades con `order: string[]`) vía el helper `reorderById(order, from, to)` en `@shared/utils/reorder` (mueve `from` al slot de `to`, idempotente si son iguales, tolera ids ausentes). `@shared/utils/dnd` define `MC_INTERNAL_DND_TYPE = 'application/x-mc-id'` y `hasInternalDnd(event)` para distinguir un drag interno de un drop de archivos del sistema operativo (que trae `dataTransfer.files`) sin que colisionen en el mismo grid. Cada grid expone `reorder({from, to})`; el estado visual de arrastre (`draggingId`, `dropTargetId`) es local con signals.

**Imagen-referencia en editores:** cualquier editor TipTap (notas, escritos, capítulos de libro, metas) puede insertar una referencia a una imagen de galería. Las constantes de convención de paths (`IMAGES_DIR`, `GALLERY_META_FILE`, `ORIGINAL_DIR`, `THUMBS_DIR`, `THUMB_EXT`) viven en `@core/images/image-paths` como fuente única; `@core/images/image-reader.service` mantiene un cache `Map<galleryId, {folder, slug, gallery}>` poblado por `GalleriesService` en `refresh`/`createGallery`/`saveGallery`/`moveGalleryToFolder` y limpiado en `deleteGalleryToTrash`. El nodo TipTap `@core/tiptap/image-ref/image-ref.node.ts` es un nodo inline atom con attrs `{galleryId, imageId, alt}`, serializado a `<span data-image-ref data-gallery-id data-image-id data-alt>` (HTML plano, para que copy/paste y la búsqueda no rompan); su NodeView resuelve el thumb (o el original como fallback) vía `ImageReaderService` y arma un blob URL revocado al destruirse. `@shared/editor/image-picker-dialog.component.ts` es el modal de selección (galerías a la izquierda, thumbs a la derecha); `EditorComponent` registra la extensión y muestra el botón "🖼 Insertar imagen" solo cuando el editor es editable y hay galerías disponibles. Como `EditorComponent` es compartido, este wiring alcanza a las cuatro entidades sin tocarlas individualmente.

## Archivos

Segunda entidad con binarios; cierra la familia de adjuntos. Forma "carpeta = colección + items" — todo archivo vive dentro de una colección, igual que imágenes, para mantener uniforme el patrón de papelera-directorio.

**Disco:** `files/<carpeta-opcional>/<colección-slug>/_collection.json` + `items/<id>.<ext>`.

**Modelo:** `FileCollection` con `title`, `tags`, `order: string[]`, `items: FileItem[]` (cada uno con `id`, `originalName`, `mime`, `ext`, `bytes`, `addedAt`, `x?`, `y?`), y `freeLayout?: boolean`. `FILE_COLLECTION_SCHEMA_VERSION = 3` (v3 sólo agrega estos campos opcionales, sin backfill).

**Servicio:** `FilesService` ofrece `refresh` (recorrido custom por presencia de `_collection.json`), `createCollection`, `readCollection`, `saveCollection`, `addFile` (escribe el binario, sin generar thumb), `readBlob`, `removeFile` (hard-delete), `reorderFiles`, `setFreeLayout`, `setItemPosition`, `deleteCollectionToTrash`, `restoreFromDir`, `moveCollectionToFolder`. No hay generación de miniaturas: el grid usa iconos por mime/extensión (📄 PDF, 🎵 audio, 🎬 video, 📦 zip, 📝 texto, 📎 fallback), salvo la vista previa inline descrita abajo.

**UI:** `/files` y `/files/:id` son una sola página: colecciones a la izquierda, archivos a la derecha, como Lista o Corcho (`localStorage['mc.files.view']`). `FileCollectionSummary` suma `bytes` y `fileNames` solo en memoria. En el corcho libre (`freeLayout`) cada archivo se arrastra y su posición `x/y` (0-100) se guarda; sin posición usa una dispersión determinística por hash. Soltar una colección sobre otra las conecta.

**Papelera:** `parseDirEntry` acepta `kind === 'image' | 'file'` y selecciona el meta file correcto (`_gallery.json` vs `_collection.json`) para leer el título; `restore` tiene rama especial para `kind === 'file'`.

**Vista previa inline:** `FilesContainer` mantiene `previewUrls = signal<Record<itemId, string>>({})`. Para cada item con mime `image/*` o `application/pdf`, lee el blob vía `filesService.readBlob` y genera un `URL.createObjectURL`, cacheando URLs existentes y revocando las huérfanas; se recalcula al cargar la colección y tras agregar/quitar items, y se revoca todo al destruir el componente. `FileGridComponent` renderiza `<img>` o `<embed type="application/pdf">` cuando hay preview disponible; el resto de los mimes (audio, video, zip, texto, binarios) sigue mostrando el icono.
