# Diferidos — auditoría de usabilidad (2026-12-14)

Lo que quedó fuera de la implementación de `feat/usability-audit-fixes`.

- **Qué**: alta unificada en Libros, Imágenes y Archivos. Hoy solo Notas, Metas, Tareas, Listas y Escritos comparten el atajo `N` (`shared/utils/quick-add-shortcut.ts`); esas tres secciones crean con un botón "Nuevo …" y no tienen campo de alta inline.
  **Por qué se difirió**: un atajo que solo enfoca un botón no aporta; hay que decidir si crean directo con `N` o si ganan un campo inline.
  **Target**: sin asignar. **Origen**: ítem 6 de la auditoría.
- **Qué**: botón de envío con texto visible en los campos de alta que hoy son solo ícono (Notas, Metas).
  **Por qué se difirió**: cada sección tiene su identidad visual (carro de máquina, pizarra, jardín); unificar el texto exige decidir cómo convive con cada estética.
  **Target**: sin asignar. **Origen**: ítem 6 de la auditoría.
- **Qué**: barra inferior móvil con accesos fijos (Notas, Tareas, Calendario, Más) y pestañas de Configuración con texto en móvil.
  **Por qué se difirió**: la elección fue solo "plegar filtros y leyenda" para Tareas.
  **Target**: sin asignar. **Origen**: ítem 9 de la auditoría.
- **Qué**: virtualización real (ventana de scroll) de la lista de Notas. Hoy renderiza de a 50 con "Mostrar más" y `content-visibility: auto`.
  **Por qué se difirió**: alcanza para cientos de notas; la altura variable hace costosa una virtualización exacta.
  **Target**: sin asignar. **Origen**: ítem 3 de la auditoría.
