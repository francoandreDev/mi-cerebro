# mi cerebro

Segundo cerebro local: notas, tareas, objetivos, calendario, recordatorios, escritos, libros, imágenes, archivos y música en una sola aplicación. Los datos viven en una carpeta del usuario; no hay backend propio.

**Demo:** https://mibro.netlify.app/

## Funcionalidades

- **Organización:** notas, tareas, objetivos, listas, etiquetas, calendario y recordatorios.
- **Contenido:** escritos, libros por capítulos, imágenes, archivos y música.
- **Seguridad de los datos:** papelera, historial de versiones y migraciones de esquema.
- **Búsqueda** y atajos.
- **Sincronización opcional** con un repositorio de GitHub (push y fetch con `isomorphic-git`).

## Cómo funciona

La aplicación lee y escribe en una carpeta que elige el usuario. El acceso al disco está detrás de una interfaz con un adaptador por plataforma, en `src/app/core/fs/adapters/`:

| Plataforma | Adaptador | Tecnología |
| --- | --- | --- |
| Web | `browser-native-fs.ts` | File System Access API (navegadores basados en Chromium) |
| Android / iOS | `capacitor-native-fs.ts` | Capacitor |
| Escritorio | `tauri-native-fs.ts` | Tauri |
| Pruebas | `e2e-native-fs.ts` | Sistema de archivos simulado |

En el navegador, GitHub no admite `git` directo por CORS, así que la sincronización pasa por un proxy. Por defecto es el público de `isomorphic-git`; hay uno propio listo para desplegar en [`infra/cors-proxy-worker/`](infra/cors-proxy-worker/).

## Arquitectura

```
src/app/
├── core/       # servicios transversales: archivos, búsqueda, historial, migraciones, i18n…
├── features/   # una carpeta por sección, con carga diferida
├── layout/     # estructura de la aplicación
└── shared/     # componentes y utilidades reutilizables
```

Cada entidad guardada lleva un `schemaVersion` y sus cambios se hacen con migraciones puras y probadas; ver [`docs/migrations.md`](docs/migrations.md).

## Stack

Angular 21 (standalone, `OnPush`) · TypeScript · Tiptap · Three.js · Capacitor · Tauri · Vitest · Playwright · Bun

## Desarrollo

Requiere [Bun](https://bun.sh/) 1.3 o superior.

```bash
bun install
bun run start          # http://localhost:4200
bun run test           # pruebas unitarias
bun run e2e            # pruebas de extremo a extremo
bun run lint
bun run build
```

Para las versiones nativas:

```bash
bun run fetch:yt-dlp && bun run fetch:ffmpeg && bun run tauri dev   # escritorio (requiere Rust)
bun run cap:sync                                                    # móvil
```
