// Strings owned by the books area. Keys must be unique across every es/*.ts file.

export const booksEs = {
  'books.words.one': '1 palabra',
  'books.words.many': '{count} palabras',

  'books.shelf.aria': 'Estantería',
  'books.shelf.modes': 'Cómo ver la biblioteca',
  'books.shelf.mode.shelf': 'Estantería',
  'books.shelf.mode.list': 'Lista',
  'books.shelf.mode.tree': 'Árbol',
  'books.shelf.options': 'Más opciones de la biblioteca',
  'books.shelf.new': 'Nuevo estante',
  'books.shelf.emptyText': 'Un libro junta capítulos bajo una misma tapa.',
  'books.shelf.chapterHits': 'Capítulos que coinciden',
  'books.shelf.menu.label': 'Opciones del estante {name}',
  'books.shelf.menu.open': 'Ver solo este estante',
  'books.shelf.menu.new': 'Nuevo libro acá',
  'books.shelf.menu.manage': 'Renombrar, mover o borrar',
  'books.catalog.open': 'Catálogo',
  'books.catalog.bookCountOne': '1 libro',
  'books.catalog.pinNamed': 'Anclar {name} al tope',

  'books.continue.action': 'Seguir leyendo',
  'books.continue.bookmark': 'Señalador en el capítulo {n}, {title}',
  'books.continue.lastRead': 'Última lectura en el capítulo {n}, {title}',

  'books.pages.one': '1 página',
  'books.pages.many': '{count} páginas',
  'books.open.start': 'Empezar a leer',
  'books.open.resume': 'Seguir en {title}',
  'books.open.back': 'Contratapa',
  'books.open.front': 'Tapa',
  'books.open.changeCover': 'Cambiar tapa',
  'books.open.changeBack': 'Cambiar contratapa',
  'books.open.photoReplace': 'Elegir otra foto',
  'books.open.photoRemove': 'Volver al color',
  'books.open.moveTo': 'Mover a {name}',
  'books.open.noChapters': 'Todavía sin capítulos',
  'books.open.notFound': 'No encontramos este libro',
  'books.open.backToShelf': 'Volver a la estantería',
  'books.index.bookmarkHere': 'Señalador acá',
  'books.index.page': 'pág. {page}',
  'books.index.pages': 'pág. {start} a {end}',
  'books.index.pagesEstimated':
    'Cálculo aproximado: las páginas se miden la primera vez que abrís el capítulo.',

  'books.reader.listen': 'Escuchar',
  'books.reader.draw': 'Dibujar',
  'books.reader.back': 'Anterior',
  'books.reader.forward': 'Siguiente',
  'books.reader.pagesOf': 'Páginas {first} y {last} de {total}',
  'books.reader.progressAria': 'Avance en el libro',
  'books.reader.dropCap': 'Letra capital',
  'books.reader.closePanel': 'Cerrar panel',
  'books.progress.written': 'Palabras escritas por día',
  'books.tts.resume': 'Seguir leyendo',
  'chalk.finish': 'Terminar dibujo',

  'books.tutorial.create.title': '«Nuevo libro» abre una tapa en blanco',
  'books.tutorial.create.body':
    'Le ponés título, sumás capítulos y queda como un lomo más en la estantería.',
  'books.tutorial.organize.title': 'Arrastrá un lomo para moverlo de estante',
  'books.tutorial.organize.body':
    'Cada tabla es un estante. Soltá el libro en otra, o sobre otro lomo para dejarlo justo antes.',
  'books.tutorial.modes.title': 'La misma biblioteca, de tres maneras',
  'books.tutorial.modes.body': 'Estantería, Lista o Árbol: elegí la que te sirva, queda guardada.',
  'books.tutorial.modes.moreDetail':
    'La lista suma palabras y último cambio; el árbol muestra cada estante como una rama.',
  'books.tutorial.options.title': 'Más opciones de la biblioteca',
  'books.tutorial.options.body':
    'Desde acá creás un estante nuevo o achicás los lomos con la vista compacta.',
  'books.tutorial.catalog.title': 'El catálogo lista todo junto',
  'books.tutorial.catalog.body':
    'Sirve para saltar a un libro cuando son muchos, o para anclar un estante al principio.',
  'books.tutorial.open.title': 'Tocá un lomo para abrir el libro',
  'books.tutorial.open.body': 'A la izquierda queda la tapa y a la derecha el índice de capítulos.',
  'books.tutorial.open.moreDetail':
    '«Contratapa» muestra la sinopsis, tu biografía y las etiquetas. «Más» duplica, exporta o manda el libro a la papelera.',
  'books.tutorial.readerPaging.title': 'AvPág pasa la página',
  'books.tutorial.readerPaging.body':
    'Probalo. RePág vuelve, y al terminar un capítulo sigue con el próximo.',
  'books.tutorial.readerChapterNav.title': 'Alt+→ salta al capítulo siguiente',
  'books.tutorial.readerChapterNav.body': 'Probalo: Alt+→ avanza un capítulo, Alt+← retrocede.',
  'books.tutorial.readerFocus.title': 'Ctrl+. activa el modo foco',
  'books.tutorial.readerFocus.body':
    'Probalo: queda solo el libro. El mismo atajo te trae de vuelta.',
  'books.tutorial.readerToc.title': 'El índice, siempre a mano',
  'books.tutorial.readerToc.body': "Este botón lo muestra o lo esconde. También sirve Ctrl+'.",
  'books.tutorial.readerDraw.title': 'Dibujá sobre la página',
  'books.tutorial.readerDraw.body':
    'Trazos a mano alzada, con color y grosor. Conviven con el texto, no lo reemplazan.',
  'books.tutorial.flow.essentials': 'Libros: lo esencial',
  'books.tutorial.folders.create.title': 'Creá un estante',
  'books.tutorial.folders.create.body':
    'Abrí este menú y elegí «Nuevo estante». Cada estante es una carpeta en tu disco.',
  'books.tutorial.folders.drop.title': 'Soltá un libro en otro estante',
  'books.tutorial.folders.drop.body': 'Arrastrá un lomo hasta la tabla que quieras: se muda ahí.',
  'books.tutorial.folders.manage.title': 'Cada estante tiene su menú',
  'books.tutorial.folders.manage.body':
    'Para verlo solo, sumarle un libro, anclarlo, renombrarlo, moverlo o borrarlo.',
  'books.tutorial.flow.folders': 'Organizar en estantes',
  'books.tutorial.chapterIndex.add.title': '«Nuevo capítulo» suma una página en blanco',
  'books.tutorial.chapterIndex.add.body':
    'Queda al final del índice y te lleva directo a escribirlo.',
  'books.tutorial.chapterIndex.actions.title': 'Subí, bajá o cambiá un capítulo',
  'books.tutorial.chapterIndex.actions.body':
    'Señalá una fila para ver sus acciones. «Más» le pone una foto o lo elimina.',
  'books.tutorial.chapterIndex.cover.title': 'El título se escribe sobre la tapa',
  'books.tutorial.chapterIndex.cover.body':
    'Tocalo para cambiarlo. «Cambiar tapa» le pone una foto.',
  'books.tutorial.flow.chapterIndex': 'Editar el índice de capítulos',
  'books.tutorial.editorAdvanced.format.title': 'Seleccioná texto para darle formato',
  'books.tutorial.editorAdvanced.format.body':
    'Aparece un menú con negrita, cursiva, título, cita, comentar y vincular.',
  'books.tutorial.editorAdvanced.sceneBreak.title': 'Separá escenas dentro del capítulo',
  'books.tutorial.editorAdvanced.sceneBreak.body':
    'Marca un corte entre dos partes sin crear un capítulo nuevo.',
  'books.tutorial.editorAdvanced.image.title': 'Insertá una imagen de tus galerías',
  'books.tutorial.editorAdvanced.image.body': 'Elegís entre las que ya subiste en Imágenes.',
  'books.tutorial.editorAdvanced.typewriter.title': 'El modo máquina de escribir',
  'books.tutorial.editorAdvanced.typewriter.body':
    'Atenúa el resto y deja a la vista el párrafo que estás escribiendo.',
  'books.tutorial.editorAdvanced.stats.title': '«Progreso» cuenta cuánto llevás',
  'books.tutorial.editorAdvanced.stats.body':
    'Palabras y tiempo de lectura del capítulo y del libro, y cuánto escribiste hoy.',
  'books.tutorial.flow.editorAdvanced': 'Formato del editor',
  'books.tutorial.collab.comment.title': 'Alt+C comenta la selección',
  'books.tutorial.collab.comment.body':
    'Seleccioná texto y probá Alt+C: deja un comentario sobre ese fragmento, sin tocarlo.',
  'books.tutorial.collab.propose.title': 'Alt+P propone un cambio',
  'books.tutorial.collab.propose.body':
    'Seleccioná texto y probá Alt+P: abre un borrador que después aceptás o descartás.',
  'books.tutorial.flow.collab': 'Comentarios y propuestas',
  'books.tutorial.tts.toggle.title': 'Ctrl+Alt+R lee el capítulo en voz alta',
  'books.tutorial.tts.toggle.body':
    'Las páginas pasan solas siguiendo la lectura. El mismo atajo pausa y sigue.',
  'books.tutorial.tts.controls.title': '«Escuchar» abre los ajustes',
  'books.tutorial.tts.controls.body': 'Ahí elegís la voz y la velocidad, y detenés la lectura.',
  'books.tutorial.tts.bookmark.title': 'Dejá un señalador en un párrafo',
  'books.tutorial.tts.bookmark.body':
    'Pasá el mouse por el margen de un párrafo y tocá la marca. La próxima vez el libro se abre ahí.',
  'books.tutorial.tts.export.title': 'Llevate el capítulo',
  'books.tutorial.tts.export.body':
    '«Exportar capítulo a Markdown», dentro de este menú, descarga el texto con sus imágenes.',
  'books.tutorial.flow.tts': 'Lectura en voz alta y señalador',
} as const;
