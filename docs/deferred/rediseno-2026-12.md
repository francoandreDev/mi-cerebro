# Diferidos — rediseño 2026-12-25

Lo que quedó afuera al implementar los 27 tableros aprobados. Índice: [`index.md`](./index.md).

- **Qué**: archivos sobre el límite de 300 líneas que tocó el rediseño: `history-year.container.ts` (932, es el viejo `history.container.ts`), `editor.component.ts` (541), `galleries.container.ts`, `file-collection.container.ts`, `reminders.container.ts` y `tasks-garden.container.ts` (entre 320 y 350).
  **Por qué se difirió**: ya estaban excedidos o se partieron a medias; cortarlos más es una refactorización sin cambio visible.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: colores fijos fuera de `_tokens.scss` en el cielo de Metas (`goal-star.css`) y en la vista del año de Historial.
  **Por qué se difirió**: el cielo es oscuro en los dos temas y la vista del año conserva su estética anterior; falta definir sus tokens.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: vocabulario técnico ("commit") en las confirmaciones de compactar y restaurar todo, dentro de la vista del año.
  **Por qué se difirió**: el tablero solo rediseñó la lista por día.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: elegir la carpeta de destino de una lista en "Mover a carpeta", en vez de escribir la ruta.
  **Por qué se difirió**: es el comportamiento de siempre; no estaba en los tableros.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: guardar cuándo se marcó una tarea como hecha, para que "N cosechadas hoy" no cuente una vieja editada hoy.
  **Por qué se difirió**: cambia el formato guardado y pide migración.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: reordenar una playlist con el dedo.
  **Por qué se difirió**: el arrastre nativo del navegador no funciona en táctil; es una limitación anterior.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: medir el contraste AA con una herramienta y probar con lector de pantalla.
  **Por qué se difirió**: se revisó con los tokens y a ojo.
  **Target**: sin asignar. **Origen**: rediseño.
- **Qué**: recuperar borradores de IndexedDB al abrir después de un corte (reglas §4.4, "Crash recovery"). `AutosaveService.recover` existe, pero nadie lo llama.
  **Por qué se difirió**: hueco anterior al rediseño; el cierre normal ya no pierde texto, un corte de luz todavía puede perder los últimos 2,5 s.
  **Target**: sin asignar. **Origen**: prueba en el navegador, 2026-12-25.
- **Qué**: prueba e2e de variantes e historial.
  **Por qué se difirió**: el disco en memoria de las pruebas no convive con `.git` en OPFS; hoy se cubren con pruebas unitarias y a mano.
  **Target**: sin asignar. **Origen**: prueba en el navegador, 2026-12-25.
