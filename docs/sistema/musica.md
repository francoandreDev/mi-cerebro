# Música

Parte de la documentación de sistema de `mi-cerebro`. Ver [`index.md`](./index.md) para el mapa completo.

Reproductor de música con mini-player global y una sección dedicada `/music`. No es un entity-kind del sistema de entidades: vive como pieza transversal del shell, análoga a calendario/papelera/recordatorios en el rail de navegación.

## Almacenamiento en disco

Carpeta `music/` en el workspace del usuario:

- `music/_library.json` — manifest único: `{ tracks: Track[] }`.
- `music/tracks/<id>.mp3` — binarios de audio.
- `music/playlists/<slug>.json` — un archivo por playlist (estructura flat, sin subcarpetas).

## Servicios

**`MusicLibraryService`** (`features/music/services/`) administra la biblioteca:

- `refresh()` — lee el manifest, tolera su ausencia (biblioteca vacía).
- `addTracks(files)` — filtra por MIME `audio/mpeg` o extensión `.mp3`, escribe cada blob con `FsService.writeFileAtomicBinary` y actualiza el manifest de forma atómica.
- `removeTrack(id)` — borra el archivo y actualiza el manifest.
- `readBlob(id)` — devuelve el `Blob` del track para reproducción o exposición.

**`PlaylistsService`** reusa el patrón flat de persistencia: `refresh` enumera `playlists/*.json`; `create` / `read` / `save` / `delete` sobre una playlist; `removeTrackFromAll(trackId)` limpia referencias colgantes cuando se borra un track de la biblioteca.

## Reproducción — `PlayerService`

`@core/music/player.service` es un singleton root que encapsula un único `HTMLAudioElement`.

Estado en signals:

- `queue: { trackIds, index }`
- `isPlaying`
- `shuffle` (default `false`)
- `currentTrackId` / `currentTrack`

API: `playTrack(id)`, `playPlaylist(trackIds, startIndex)` (si `shuffle` está activo, baraja la cola con `shuffleFrom`, poniendo el track seleccionado al frente), `next()` / `prev()` (módulo de la longitud de la cola ⇒ loop infinito), `toggle()` / `stop()` / `toggleShuffle()`.

El servicio crea y revoca blob URLs por track según se necesitan. El evento `ended` del elemento de audio dispara `next()` automáticamente.

## Página `/music`

`MusicContainer`, con un control segmentado **Álbumes / Playlists** (ancla `music-views`):

- **Álbumes**: biblioteca por álbum, reproductor y cola. La superficie resonante (`resonant-surface`) es un canvas que reacciona al audio real y rodea la portada; en pausa o con movimiento reducido son dos círculos lisos. La onda es también el control para saltar en la canción. Tocar una canción encola la biblioteca a partir de ella.
- **Playlists**: lista de playlists, la abierta (título, artista, duración, portada, arrastrar para ordenar, Quitar) y la cola. Tocar una canción encola la playlist completa.
- **Agregar música**: subir MP3 o traer de YouTube (`MusicImportService`). También se puede soltar archivos en la página.
- **Ancho útil**: hasta 680px se ve un panel por vez (lo que suena primero, Biblioteca y Cola a un toque); entre 680 y 900px la cola pasa debajo del reproductor.

`CoverUrlsService` administra las URLs de portada; las canciones sin portada muestran una nota musical.

## Mini-player global

`MiniPlayerContainer`, en `layout/`: portada, título, artista, onda, tiempo, controles y "Más" (saltos de 10 s, Detener, Ver lo que suena). Está montado cuando hay `currentTrack`, y se oculta mientras el reproductor grande de `/music` está a la vista (`core/music/now-playing-view.service.ts`), para que los controles no aparezcan dos veces. Publica su alto real en `--mc-mini-player-h`. En 390px quedan anterior, reproducir y siguiente; el resto pasa a "Más".

## Fuera de alcance

Formatos de audio distintos de MP3, edición de metadata (tags ID3), control de volumen, y reordenar una playlist con el dedo (el arrastre nativo del navegador no lo soporta).
