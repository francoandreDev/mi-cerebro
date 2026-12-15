// Flat dictionary. Keys are dot-paths grouped by domain.
// New strings always land here first; never inline a literal in a template.

export const es = {
  'app.name': 'mi cerebro',
  'app.tagline': 'tu segundo cerebro',
  'app.loading': 'Cargando...',

  'common.close': 'Cerrar',
  'common.cancel': 'Cancelar',
  'common.confirm': 'Confirmar',
  'common.retry': 'Reintentar',
  'common.details': 'Ver detalles',
  'common.code': 'Código',
  'common.chooseFolder': 'Elegir carpeta',
  'common.chooseAnother': 'Elegir otra carpeta',
  'common.continue': 'Continuar',
  'common.reauthorize': 'Reautorizar',
  'common.new': 'Nuevo',
  'common.folder': 'Carpeta',
  'common.actions': 'Acciones',

  'onboarding.welcome.title': 'Bienvenido a mi cerebro',
  'onboarding.welcome.line1': 'Es tu segundo cerebro local: notas, tareas, objetivos y más.',
  'onboarding.welcome.line2':
    'Todo vive en una carpeta tuya. Nada va a la nube. Vos seguís siendo el dueño.',
  'onboarding.welcome.line3':
    'Elegí dónde guardarlo. Si la carpeta está vacía, te armo la estructura.',
  'onboarding.unsupported.title': 'Navegador no compatible',
  'onboarding.unsupported.message':
    'mi-cerebro usa una API que sólo está en Chrome, Edge, Vivaldi o Brave. Abrila desde uno de esos.',
  'onboarding.foreign.title': 'Esta carpeta tiene contenido',
  'onboarding.foreign.message':
    'Encontré archivos que no son de mi-cerebro. Puedo inicializar acá sin tocarlos, o elegir otra carpeta.',
  'onboarding.foreign.initHere': 'Inicializar acá',
  'onboarding.initializing': 'Preparando tu carpeta...',
  'onboarding.welcomeBack': 'Bienvenido de nuevo a {name}',

  'permission.banner.title': 'Permisos a la carpeta revocados',
  'permission.banner.message':
    'El navegador olvidó el acceso a {name}. Otorgalo de nuevo para seguir guardando.',
  'permission.banner.action': 'Otorgar acceso',

  'errors.unknown.title': 'Algo no salió como esperaba',
  'errors.unknown.message':
    'Ocurrió un error inesperado. Si vuelve a pasar, anotá el código y mirá docs/errors.md.',

  'errors.sys.001.title': 'Este navegador no es compatible',
  'errors.sys.001.message':
    'mi-cerebro necesita un navegador Chromium (Chrome, Edge, Vivaldi o Brave) para acceder a tus archivos.',

  'errors.sys.002.title': 'Espacio en disco insuficiente',
  'errors.sys.002.message':
    'No hay espacio para guardar este cambio. Probá vaciar la papelera o exportar y limpiar archivos viejos.',

  'errors.sys.003.title': 'Estado interno inconsistente',
  'errors.sys.003.message':
    'La app detectó una precondición rota. No se aplicó el cambio. Si persiste, reportá el código y el contexto.',

  'errors.sys.004.title': 'Ocurrió un error inesperado',
  'errors.sys.004.message':
    'Algo falló y no pudimos identificar la causa. Abrí la consola del navegador (F12) para ver el detalle y reportá el código.',

  'errors.fs.001.title': 'Permiso denegado al guardar',
  'errors.fs.001.message':
    'El navegador revocó el permiso a tu carpeta, o el archivo está bloqueado por otro programa.',

  'errors.fs.002.title': 'No se pudo inicializar la carpeta',
  'errors.fs.002.message':
    'La carpeta elegida no es escribible o el sistema rechazó crear su contenido inicial. Probá con otra carpeta.',

  'errors.fs.003.title': 'Carpeta del workspace no encontrada',
  'errors.fs.003.message':
    'La carpeta raíz que usabas fue movida o eliminada. Vamos a pedirte que la elijas de nuevo.',

  'errors.fs.004.title': 'Permisos revocados',
  'errors.fs.004.message':
    'El navegador olvidó los permisos a tu carpeta. Otorgalos de nuevo desde el banner.',

  'errors.fs.005.title': 'Error del sistema de archivos nativo',
  'errors.fs.005.message':
    'La app de escritorio no pudo completar una operación de disco. Puede ser un permiso del sistema operativo o espacio insuficiente.',

  'errors.fs.006.title': 'Error del sistema de archivos nativo',
  'errors.fs.006.message':
    'La app no pudo completar una operación de disco en tu dispositivo. Puede ser un permiso del sistema operativo o espacio insuficiente.',

  'errors.fs.007.title': 'Error interno de plataforma',
  'errors.fs.007.message':
    'La app detectó una plataforma nativa pero el módulo de archivos correspondiente no está listo. Reiniciá la app; si persiste, reportá el problema.',

  'errors.fs.008.title': 'Entidad no encontrada',
  'errors.fs.008.message':
    'No se encontró esta entidad ni siquiera después de refrescar el índice contra el disco. Probablemente fue eliminada por fuera de la app.',

  'errors.aut.001.title': 'No se pudo guardar el borrador',
  'errors.aut.001.message':
    'No pude escribir el borrador local de tu trabajo. Tus cambios siguen en memoria, pero podrían perderse si cerrás la pestaña.',

  'errors.aut.002.title': 'No se pudo recuperar el borrador',
  'errors.aut.002.message':
    'Encontré un borrador pendiente pero no pude leerlo. Continuá editando para sobrescribirlo.',

  'errors.idb.001.title': 'No se pudo abrir el almacén local',
  'errors.idb.001.message':
    'IndexedDB rechazó la apertura. Suele pasar en modo incógnito con bloqueo estricto o cuando otra pestaña tiene una versión vieja abierta.',

  'errors.idb.002.title': 'Falló una operación de almacenamiento local',
  'errors.idb.002.message':
    'Una lectura o escritura en IndexedDB falló. Si se repite, anotá el código y mirá docs/errors.md.',

  'errors.mig.001.title': 'Falló una migración de schema',
  'errors.mig.001.message':
    'La migración a la versión nueva falló a mitad de camino. Tenés un backup completo en .mi-cerebro/pre-migration/.',

  'errors.mig.002.title': 'Versión de schema desconocida',
  'errors.mig.002.message':
    'Este archivo viene de una versión más nueva de mi-cerebro. Actualizá la app o abrí el archivo desde la versión que lo creó.',

  'errors.ent.001.title': 'Archivo dañado o ilegible',
  'errors.ent.001.message':
    'El JSON de esta entidad no pudo parsearse. Suele pasar si un editor externo lo cortó a mitad o guardó en otro encoding. Hay un backup del último guardado correcto.',

  'errors.ent.002.title': 'Hay otra entidad con el mismo ID',
  'errors.ent.002.message':
    'Encontré dos archivos distintos compartiendo el mismo ID interno. Renombrá o eliminá una de las copias antes de seguir.',

  'errors.ent.003.title': 'Algunos archivos no se pudieron leer',
  'errors.ent.003.message':
    '{count} archivo(s) no se pudieron leer y fueron omitidos. El resto del contenido cargó normalmente.',

  'errors.ver.001.title': 'No se pudo guardar la versión',
  'errors.ver.001.message':
    'Una operación del sistema de versionado falló. Tus cambios siguen guardados en disco; el historial reintentará al próximo cambio.',

  'errors.ver.002.title': 'Falló el autocommit',
  'errors.ver.002.message':
    'No pude crear el commit automático del historial. Tus archivos siguen guardados; el próximo trigger reintentará.',

  'errors.ver.004.title': 'No se pudo crear la variante',
  'errors.ver.004.message':
    'La creación de la variante falló a mitad. Las ramas parciales se eliminaron y tu workspace quedó como estaba. Podés reintentar.',

  'errors.ver.005.title': 'No se pudo eliminar la variante',
  'errors.ver.005.message':
    'No pude borrar todas las ramas de la variante. La entrada quedó marcada para reintentar en el próximo arranque; tus archivos y commits están intactos.',

  'errors.ver.006.title': 'Archivo de variantes ilegible',
  'errors.ver.006.message':
    'El archivo `.mi-cerebro/variants.json` no se pudo leer o tiene una versión de schema incompatible. La app sigue en la variante Principal; podés restaurar el archivo desde un backup en `.mi-cerebro/pre-migration/`.',

  'errors.ver.007.title': 'No se pudo preparar el cambio de variante',
  'errors.ver.007.message':
    'Falló el guardado previo (autosave o commit) al cambiar de variante. Tu workspace sigue en la variante anterior; podés reintentar.',

  'errors.ver.008.title': 'No se pudo cambiar de variante',
  'errors.ver.008.message':
    'El checkout falló durante el cambio de variante. Tu workspace quedó en la variante anterior y tus archivos están intactos. Podés reintentar.',

  'errors.ver.009.title': 'Búsqueda deshabilitada tras el cambio',
  'errors.ver.009.message':
    'Cambié de variante pero no pude reconstruir el índice de búsqueda. Tus archivos están bien; usá "Reindexar" desde la pantalla de variantes (o recargá la app) para volver a habilitar la búsqueda global.',

  'errors.ver.017.title': 'No se pudo marcar este punto',
  'errors.ver.017.message':
    'No pude crear el milestone. Tu historial sigue intacto; podés reintentar con otro nombre o más tarde.',

  'errors.ver.018.title': 'No se pudo actualizar el milestone',
  'errors.ver.018.message':
    'No pude renombrar, mover o eliminar el milestone. Tu historial sigue intacto; podés reintentar.',

  'errors.ver.019.title': 'No se pudo leer o guardar comentarios',
  'errors.ver.019.message':
    'Falló la lectura o escritura de la rama de comentarios de esta variante. Tus comentarios anteriores siguen en el historial; podés reintentar.',

  'errors.ver.020.title': 'Archivo de comentarios ilegible',
  'errors.ver.020.message':
    'El archivo de comentarios de esta entidad no se pudo parsear o tiene una versión de schema incompatible. La entidad sigue intacta; restaurá una versión anterior desde el historial si querés recuperar los comentarios.',

  'errors.ver.021.title': 'El anchor del comentario ya no existe',
  'errors.ver.021.message':
    'El bloque al que querías anclar este comentario no se encuentra en la entidad actual. Probá apuntar a otro bloque o anclar al documento completo.',

  'errors.ver.022.title': 'No se pudo leer o guardar el borrador',
  'errors.ver.022.message':
    'Falló la lectura o escritura de la rama de borrador de esta variante. Tus marcas anteriores siguen en el historial; podés reintentar.',

  'errors.ver.023.title': 'Archivo de borrador ilegible',
  'errors.ver.023.message':
    'El archivo de borrador de esta entidad no se pudo parsear o tiene una versión de schema incompatible. La entidad sigue intacta; restaurá una versión anterior desde el historial si querés recuperar el borrador.',

  'errors.ver.024.title': 'El anchor del cambio ya no existe',
  'errors.ver.024.message':
    'El bloque al que querías anclar este cambio no se encuentra en la entidad actual. Probá apuntar a otro bloque o descartar la marca.',

  'errors.ver.025.title': 'No se pudo compactar el historial',
  'errors.ver.025.message':
    'La pasada de compactación falló en esta rama. La rama queda intacta y tus datos en disco también; la próxima pasada lo reintenta o podés restaurar desde .mi-cerebro/pre-compaction/.',

  'errors.ver.026.title': 'No se pudo guardar el snapshot pre-compactación',
  'errors.ver.026.message':
    'No pude copiar el estado previo antes de compactar. Aborté la operación sin tocar refs para no perder la red de seguridad. Liberá espacio o revisá permisos del workspace y reintentá.',

  'errors.ver.027.title': 'Compactación bloqueada por divergencia con el remoto',
  'errors.ver.027.message':
    'El remoto avanzó por otro lado desde la última sincronización. Sincronizá primero (pull/fetch) y reintentá; mientras tanto la compactación queda en pausa para no pisar trabajo ajeno.',

  'errors.ver.028.title': 'Resolución no soportada',
  'errors.ver.028.message':
    'Se pidió la vista completa de un commit ("detail") a través del cargador de ventana, que sólo sirve para panorámica y estratos. El detalle por commit se resuelve con HistoryDiffService — esto es un error interno, no algo que el usuario deba resolver.',

  'errors.ver.003.title': 'No se pudo restaurar',
  'errors.ver.003.message':
    'No pude reescribir esta entidad con la versión seleccionada. Tu disco quedó como estaba; podés reintentar.',

  'versioning.status.none': 'Sin commits aún',
  'versioning.status.committing': 'Guardando versión…',
  'versioning.status.lastCommit': 'Último commit · hace {n} min',
  'versioning.history.title': 'Historial',
  'versioning.history.compactionBanner.title': 'Tu historial está creciendo',
  'versioning.history.compactionBanner.body':
    'Alguna de tus ramas pasó los 500 commits. La compactación automática está desactivada porque hay un remoto configurado: activá "Compactar aunque haya remoto" en configuración para que se reescriba sola.',
  'versioning.history.compactionBanner.cta': 'Ir a configuración',
  'versioning.history.compactionBanner.compactNow': 'Compactar ahora',
  'versioning.history.compactionBanner.confirm.title': 'Compactar el historial ahora',
  'versioning.history.compactionBanner.confirm.body':
    'Esto activa "Compactar aunque haya remoto" y reescribe el historial de git de inmediato (con force-push si tenés un remoto configurado). No se puede deshacer.',
  'versioning.history.compactionBanner.confirm.confirm': 'Compactar',
  'versioning.history.compactionBanner.confirm.cancel': 'Cancelar',
  'versioning.history.compactionBanner.compacting': 'Compactando…',
  'versioning.history.rangeCompaction.toggle': 'Compactar un rango…',
  'versioning.history.rangeCompaction.from': 'Desde',
  'versioning.history.rangeCompaction.to': 'Hasta',
  'versioning.history.rangeCompaction.cta': 'Compactar rango',
  'versioning.history.rangeCompaction.compacting': 'Compactando…',
  'versioning.history.rangeCompaction.confirm.title': 'Compactar rango de historial',
  'versioning.history.rangeCompaction.confirm.body':
    'Se van a fusionar en un solo commit por rama todos los commits entre {from} y {to} (los hitos y puntos de restauración nunca se tocan). Reescribe el historial de git y no se puede deshacer manualmente — queda un snapshot automático antes de aplicar.',
  'versioning.history.rangeCompaction.confirm.confirm': 'Compactar',
  'versioning.history.rangeCompaction.confirm.cancel': 'Cancelar',
  'versioning.history.placeholder': 'Próximamente: timeline de commits, diff por entidad, restore.',
  'versioning.history.openButton': 'Abrir historial',
  'versioning.history.railLabel': 'Historial',
  'versioning.history.loading': 'Cargando historial…',
  'versioning.history.empty': 'Todavía no hay commits.',
  'versioning.history.selectACommit': 'Elegí un commit a la izquierda.',
  'versioning.history.detailComingSoon': 'Diff por entidad y restore: próximo paso.',
  'versioning.history.diffLoading': 'Cargando diff…',
  'versioning.history.diffEmpty': 'Sin cambios respecto al commit anterior.',
  'versioning.history.summary.totalOne': '1 entidad',
  'versioning.history.summary.totalMany': '{n} entidades',
  'versioning.history.summary.added': '{n} añadida(s)',
  'versioning.history.summary.modified': '{n} modificada(s)',
  'versioning.history.summary.deleted': '{n} eliminada(s)',
  'versioning.history.summary.groupByType': 'Agrupar por tipo',
  'versioning.history.summary.group.notes': 'Notas',
  'versioning.history.summary.group.tasks': 'Tareas',
  'versioning.history.summary.group.books': 'Libros',
  'versioning.history.summary.group.drafts': 'Borradores',
  'versioning.history.summary.group.comments': 'Comentarios',
  'versioning.history.summary.group.meta': 'Sistema',
  'versioning.history.summary.group.other': 'Otros',
  'versioning.history.search.placeholder': 'Buscar… (mensaje, sha, facet:X, since:Nd)',
  'versioning.history.search.placeholder.panorama': 'Buscar cumbre… (mensaje, sha, facet:X)',
  'versioning.history.search.placeholder.strata': 'Buscar veta en el yacimiento…',
  'versioning.history.search.placeholder.detail': 'Buscar polaroid en el cordel…',
  'versioning.history.search.clear': 'Limpiar búsqueda',
  'versioning.history.search.noMatches': 'Sin coincidencias para "{q}".',
  'versioning.history.field.title': 'Título',
  'versioning.history.field.body': 'Cuerpo',
  'versioning.history.field.tags': 'Etiquetas',
  'versioning.history.field.userFields': 'Campos',
  'versioning.history.field.systemFields': 'Metadatos del sistema',
  'versioning.history.field.key': 'Campo',
  'versioning.history.field.before': 'Antes',
  'versioning.history.field.after': 'Después',
  'versioning.history.diff.onlyChanges': 'Ver sólo cambios',
  'versioning.history.diff.showContext': 'Ver contexto completo',
  'versioning.history.anchored.draftAdded': 'Cambio propuesto nuevo',
  'versioning.history.anchored.draftRemoved': 'Cambio retirado',
  'versioning.history.anchored.draftModified': 'Propuesta editada',
  'versioning.history.anchored.commentAdded': 'Comentario nuevo',
  'versioning.history.anchored.commentRemoved': 'Comentario eliminado',
  'versioning.history.anchored.commentModified': 'Comentario editado',
  'versioning.history.anchored.anchorBlock': 'Bloque',
  'versioning.history.anchored.anchorDoc': 'Documento',
  'versioning.history.anchored.anchorEntity': 'Entidad',
  'versioning.history.anchored.empty': '(vacío)',
  'versioning.history.anchored.arrow': '→',
  'versioning.history.autoGroup.chip': '{n} autocommits',
  'versioning.history.kinds.more': '+{n} más',
  'versioning.history.autoGroup.expand': 'Ver autocommits agrupados',
  'versioning.history.autoGroup.collapse': 'Plegar grupo',
  'versioning.history.bucket.today': 'Hoy',
  'versioning.history.bucket.yesterday': 'Ayer',
  'versioning.history.bucket.thisWeek': 'Esta semana',
  'versioning.history.bucket.lastWeek': 'La semana pasada',
  'versioning.history.bucket.twoWeeks': 'Hace dos semanas',
  'versioning.history.bucket.oneMonth': 'Hace un mes',
  'versioning.history.bucket.older': 'Más viejo',
  'versioning.history.restoreEntity': 'Restaurar esta versión',
  'versioning.history.restoreEntityConfirm':
    '¿Sobrescribir "{path}" con la versión del commit {shortOid}? Quedará un commit nuevo con el cambio.',
  'versioning.history.restoreEntityDeleteConfirm':
    'En el commit {shortOid} esta entidad no existía. ¿Borrar "{path}" del disco? Quedará un commit nuevo con el cambio.',
  'versioning.history.confirm.restoreEntity.title': 'Restaurar versión',
  'versioning.history.confirm.restoreEntity.confirm': 'Restaurar',
  'versioning.history.confirm.cancel': 'Cancelar',
  'versioning.history.restoring': 'Restaurando…',
  'versioning.history.headBadge': 'Actual',
  'versioning.history.restoreCommit': 'Restaurar todo este commit',
  'versioning.history.restoreCommitPrompt':
    'Vas a restaurar TODO el workspace a la versión del commit {shortOid}.\n\nVoy a guardar un autocommit «before-restore» como red de seguridad antes de tocar nada — siempre podés volver atrás eligiendo ese punto.\n\nEscribí «{shortOid}» para confirmar:',
  'versioning.history.restoreCommitMismatch': 'Texto incorrecto, no se restauró nada.',
  'versioning.history.restoringCommit': 'Restaurando commit…',

  'versioning.history.milestone.mark': 'Marcar este punto',
  'versioning.history.milestone.rename': 'Renombrar milestone',
  'versioning.history.milestone.delete': 'Eliminar milestone',
  'versioning.history.milestone.namePrompt': 'Nombre del milestone (ej. "antes de refactor X"):',
  'versioning.history.milestone.descriptionPrompt': 'Descripción opcional (Enter para saltar):',
  'versioning.history.milestone.renamePrompt': 'Nuevo nombre para "{name}":',
  'versioning.history.milestone.deleteConfirm':
    '¿Eliminar el milestone "{name}"? El commit sigue ahí, sólo se quita la marca.',
  'versioning.history.milestone.confirm.delete.title': 'Eliminar milestone',
  'versioning.history.milestone.confirm.delete.confirm': 'Sí, eliminar',
  'versioning.history.milestone.confirm.cancel': 'Cancelar',
  'versioning.history.milestone.confirm.mark.confirm': 'Marcar',
  'versioning.history.milestone.collisionTitle': 'Ya existe un milestone llamado "{name}"',
  'versioning.history.milestone.collisionBody': 'Apunta al commit {shortOid}. ¿Qué hacemos?',
  'versioning.history.milestone.collisionUseOther': 'Usar otro nombre',
  'versioning.history.milestone.collisionMoveHere': 'Mover el milestone existente a este commit',
  'versioning.history.milestone.collisionCancel': 'Cancelar',
  'versioning.history.milestone.onlyMilestones': 'Sólo milestones',
  'versioning.history.facet.label': 'Facetas',
  'versioning.history.facet.main': 'Principal',
  'versioning.history.facet.comments': 'Comentarios',
  'versioning.history.facet.draft': 'Borrador',
  'versioning.history.facet.hint':
    'Comentarios y borrador viven en ramas aparte; las filas aparecen cuando el log abarca varias variantes.',
  'versioning.history.milestone.bandLabel': 'Milestone',
  'versioning.history.stratum.thicknessLabel': 'Espesor: {n} commits en este estrato',
  'versioning.history.stratum.countTitle': '{n} commits en total',
  'versioning.history.stratum.fossilsLabel': 'Fósiles (milestones) del estrato',
  'versioning.history.stratum.fossilJump': 'Ir al milestone «{name}»',
  'versioning.history.stratum.rangeTotalOne': '1 hallazgo en este yacimiento',
  'versioning.history.stratum.rangeTotalMany': '{n} hallazgos en este yacimiento',
  'versioning.history.stratum.fossilsInRangeOne': '1 fósil en el yacimiento',
  'versioning.history.stratum.fossilsInRangeMany': '{n} fósiles en el yacimiento',
  'versioning.history.stratum.commitsInRange': 'Vetas del yacimiento',
  'versioning.history.stratum.zoomToCordel': 'Revelar en el cordel',
  'versioning.history.stratum.sampleFrom': 'Muestra extraída del estrato',
  'versioning.history.stratum.jumpToActiveInRail': 'Ver el estrato en el rail izquierdo',
  'versioning.history.stratum.minimapLabel': 'Mini-mapa del yacimiento',
  'versioning.history.stratum.minimapHint': 'Tocá una era para saltar de estrato.',
  'versioning.history.stratum.minimapColumnTitle': '{date} · {n} hallazgos',
  'versioning.history.fossilFocus.chip': 'Cerca del fósil «{name}» · ±12h',
  'versioning.history.fossilFocus.clear': 'Limpiar foco',
  'versioning.history.fossilFocus.jump': 'Ir al fósil «{name}» y revelarlo',
  'versioning.history.collapseTimeline': 'Colapsar timeline',
  'versioning.history.expandTimeline': 'Expandir timeline',
  'versioning.history.collapseDetail': 'Colapsar detalle',
  'versioning.history.expandDetail': 'Expandir detalle',
  'versioning.history.timelineRail': 'Timeline',
  'versioning.history.detailRail': 'Detalle',
  'versioning.history.merge.chip': 'merge',
  'versioning.history.merge.leader': 'Merge: {n} entradas desde "{from}" hacia "{into}"',
  'versioning.history.merge.leaderUnknown': 'Merge: {n} entradas',
  'versioning.history.merge.expand': 'Mostrar los commits del merge',
  'versioning.history.merge.collapse': 'Ocultar los commits del merge',
  'versioning.history.trailersToggle': 'Trailers del commit',
  'versioning.history.zoom.label': 'Zoom',
  'versioning.history.zoom.panorama': 'Cordillera',
  'versioning.history.zoom.strata': 'Estratos',
  'versioning.history.zoom.detail': 'Cordel',
  'versioning.history.zoom.panoramaTitle': 'Panorámica: un año en un vistazo',
  'versioning.history.zoom.strataTitle': 'Estratos: corte por bucket',
  'versioning.history.zoom.detailTitle': 'Cordel: polaroids por commit',
  'versioning.history.zoom.backTo.panorama': 'Subir a la cordillera',
  'versioning.history.zoom.backTo.strata': 'Volver al yacimiento',
  'versioning.history.zoom.backTo.detail': 'Volver al cordel',
  'versioning.history.zoom.shortcutIn': 'Zoom in en /historial',
  'versioning.history.zoom.shortcutOut': 'Zoom out en /historial',
  'versioning.history.zoom.shortcutUp': 'Salir del zoom actual (subir)',
  'history.tutorial.zoom.title': 'Tres formas de mirar el historial',
  'history.tutorial.zoom.body':
    'Cordillera muestra todo el año de un vistazo, Estratos agrupa por bloques de commits, Cordel te deja ver commit por commit como polaroids. Clickeá cualquiera de los tres — la leyenda de abajo explica qué significa cada uno.',
  'history.tutorial.timeline.title': 'Elegí un commit para ver el detalle',
  'history.tutorial.timeline.body':
    'Click en cualquier fila de acá abre su diff a la derecha. Doble click sobre un bucket entra un nivel de zoom más — siempre hay un botón equivalente si preferís no usar el mouse así.',
  'history.tutorial.milestones.title': 'Marcá puntos importantes para filtrar el ruido',
  'history.tutorial.milestones.body':
    'Los autocommits se acumulan rápido. Nombrá un commit importante como milestone (botón "Marcar este punto" en el detalle) y después activá este filtro para ver solo esos hitos, sin el resto.',
  'history.tutorial.timeline.moreDetail':
    'El buscador entiende sintaxis propia: facet:main/comments/draft, since:7d, o pegar directamente un sha. Los chips de faceta debajo filtran sin escribir nada. Dentro de un commit, "Ver sólo cambios" compacta el diff a las líneas modificadas y "Agrupar por tipo" reordena la lista por tipo de entidad en vez de por orden de cambio. Tandas de autocommits consecutivos (guardados automáticos, merges) se agrupan solas en una fila con contador — no hace falta colapsarlas a mano. Si el historial crece mucho, un cartel de "Compactar ahora" aparece abajo del todo con el link a configuración.',
  'history.tutorial.nav.title': 'Saltá de hito en hito',
  'history.tutorial.nav.body':
    'Con hitos marcados, "]" salta al siguiente y "[" al anterior — sin tener que scrollear buscándolos entre el resto de los commits.',
  'history.tutorial.milestoneMark.title': 'Marcar este commit como hito',
  'history.tutorial.milestoneMark.body':
    'Nombrá este commit para que quede fijo en el filtro de hitos y sea fácil de encontrar más adelante. Podés agregar una descripción opcional.',
  'history.tutorial.flow.essentials': 'Historial: lo esencial',
  'history.tutorial.flow.restore': 'Restaurar una versión',
  'history.tutorial.restore.pick.title': 'Elegí la versión a restaurar',
  'history.tutorial.restore.pick.body':
    'Click en cualquier commit del historial lo selecciona — sus acciones de restauración aparecen en el detalle a la derecha.',
  'history.tutorial.restore.scope.title': 'Elegí el alcance: todo el commit o una sola entidad',
  'history.tutorial.restore.scope.body':
    '"Restaurar este commit" vuelve TODO el workspace al estado exacto de ese momento. Este botón abre el formulario de confirmación — todavía no restaura nada.',
  'history.tutorial.restore.scope.moreDetail':
    'Si sólo necesitás una nota, tarea o escrito puntual y no todo el commit, cada entidad modificada tiene su propio botón "Restaurar" en la lista de cambios — mismo mecanismo, alcance más chico.',
  'history.tutorial.restore.confirm.title': 'Confirmá con el sha exacto',
  'history.tutorial.restore.confirm.body':
    'Esta acción es irreversible: pisa el estado actual con el del commit elegido. Por eso pide que tipees el sha corto exacto (se ve arriba) antes de habilitar el botón — no es un gesto para practicar en el tutorial, hacelo sólo cuando de verdad quieras restaurar.',
  'versioning.history.constellation.toggle': 'Ver constelación',
  'versioning.history.constellation.title': 'Constelación',
  'versioning.history.constellation.subtitle':
    'Vista secundaria: ritmo de trabajo en vez de commits individuales. Cada estrella es un día — el tamaño es cuántos commits tuvo, la posición horizontal es cuándo. No es navegable: para ver un commit puntual, volvé a cordillera, estratos o cordel.',
  'versioning.history.constellation.close': 'Cerrar constelación',
  'versioning.history.constellation.loading': 'Cargando constelación…',
  'versioning.history.constellation.empty': 'Todavía no hay commits para dibujar una constelación.',
  'versioning.history.constellation.statDays': '{n} días con actividad',
  'versioning.history.constellation.statCommits': '{n} commits en total',
  'versioning.history.constellation.statPeak': 'Pico: {n} commits el {date}',
  'versioning.history.zoom.legend.aria': 'Referencia de niveles de zoom',
  'versioning.history.zoom.legend.panorama': 'todo el año, un pico por día',
  'versioning.history.zoom.legend.strata': 'corte por bucket de commits',
  'versioning.history.zoom.legend.detail': 'polaroids por commit individual',
  'versioning.history.nav.shortcutPrev': 'Milestone/polaroid anterior en /historial',
  'versioning.history.nav.shortcutNext': 'Milestone/polaroid siguiente en /historial',
  'versioning.history.panorama.loading': 'Levantando el paisaje…',
  'versioning.history.panorama.empty':
    'Todavía no hay cumbres que dibujar. Trabajá un rato y volvé.',
  'versioning.history.panorama.columnTitle': '{date} · {n} hallazgos',
  'versioning.history.panorama.fossilLabel': 'Fósil «{name}»',
  'versioning.history.panorama.zoomIntoDayHint':
    'Doble-click en una cumbre para bajar al corte de ese día.',
  'versioning.history.panorama.peakLabel': 'pico: {n} hallazgos/día',
  'versioning.history.panorama.perDayScale': '{n}/día',
  'versioning.history.panorama.headMarker': 'Estás acá',
  'versioning.history.panorama.explorer':
    'Estás mirando desde acá. Tocá otra cumbre para que el naturalista camine hasta allá.',
  'versioning.history.panorama.rangeTitleDay': '{date}',
  'versioning.history.panorama.rangeTotalOne': '1 hallazgo en esta cumbre',
  'versioning.history.panorama.rangeTotalMany': '{n} hallazgos en esta cumbre',
  'versioning.history.panorama.noSelection': 'Tocá una cumbre para leer sus notas de campo.',
  'versioning.history.panorama.zoomToStrata': 'Bajar al corte',
  'versioning.history.panorama.fossilsInRangeOne': '1 fósil hallado en el rango',
  'versioning.history.panorama.fossilsInRangeMany': '{n} fósiles hallados en el rango',
  'versioning.history.panorama.facetShare': '{facet}: {n} ({pct}%)',
  'versioning.history.detail.zoomHint':
    'Doble-click en una polaroid para examinar sus cambios en la mesa.',
  'versioning.history.detail.revealing': 'Revelando {n} de {m}',
  'versioning.history.detail.polaroidTime': '{date}',
  'versioning.history.detail.polaroidPlaceholder': 'Revelando…',
  'versioning.history.detail.polaroidFossil': '⚑ {name}',
  'versioning.history.detail.empty': 'No hay commits para tender en el cordel.',

  'variants.activeTitle': 'Variante activa',
  'variants.switching.title': 'Cambiando a {name}…',
  'variants.switching.detail':
    'Guardando borradores y reescribiendo el workspace de "{from}" a "{to}".',
  'variants.stale.banner':
    'Otra pestaña cambió a la variante "{name}". Esta pestaña quedó desactualizada.',
  'variants.stale.reload': 'Recargar',

  'variants.page.title': 'Variantes',
  'variants.page.subtitle':
    'Cada variante es una familia de tres ramas (main · draft · comments). Principal es permanente.',
  'variants.badge.active': 'activa',
  'variants.badge.dormant': 'reposo',
  'variants.badge.permanent': 'permanente',
  'variants.badge.unmerged': '{n} sin mergear',
  'variants.activity.never': 'Sin actividad',
  'variants.activity.label': 'Última actividad',
  'variants.delta.arm.aria': 'Brazo {name}: enter abre el detalle',
  'variants.detail.empty': 'Seleccioná un brazo del delta para ver su detalle y acciones.',
  'variants.legend.aria': 'Leyenda del delta',
  'variants.legend.active': 'brazo activo',
  'variants.legend.dormant': 'en reposo (con juncos)',
  'variants.legend.vado': 'vado (fork)',
  'variants.legend.milestone': 'milestone',
  'variants.compare.label': 'Vs. Principal',
  'variants.action.switch': 'Activar',
  'variants.action.rename': 'Renombrar',
  'variants.action.delete': 'Eliminar',
  'variants.action.merge': 'Mergear',
  'variants.action.merge.disabled': 'Mergeo disponible en 13b-iv',
  'variants.action.new': 'Nueva variante',
  'variants.tutorial.create.title': '"Nueva variante" abre el formulario',
  'variants.tutorial.create.body':
    'Elegí un nombre, un color, y desde qué variante partir (por defecto, la original).',
  'variants.tutorial.confirm.title': 'Ctrl+Enter confirma, Escape cancela',
  'variants.tutorial.confirm.body':
    'Probalo: con el formulario abierto, Ctrl+Enter (o Cmd+Enter) crea la variante sin soltar el teclado.',
  'variants.tutorial.select.title': 'Click en una variante abre su detalle',
  'variants.tutorial.select.body':
    'El delta muestra las variantes como brazos bifurcados. Click en cualquiera abre un panel con sus opciones.',
  'variants.tutorial.switch.title': 'Desde el detalle la activás para editar ahí',
  'variants.tutorial.switch.body':
    'El botón de activar (▶) en el panel te cambia a esa rama — todo lo que edites de ahí en más queda en esa variante. Activá "main" para volver a la original.',
  'variants.tutorial.merge.title': 'Mergeás los cambios o borrás la variante',
  'variants.tutorial.merge.body':
    'El botón de mergear te lleva a la pantalla de merge contra la original. El de borrar (con confirmación) descarta la variante entera si no la necesitás más.',
  'variants.tutorial.select.moreDetail':
    'La barra de arriba suma un buscador (filtra los brazos por nombre) y "Releer actividad" (recalcula reposo/actividad reciente sin recargar la página).',
  'variants.tutorial.legend.title': 'El ícono ⓘ abre la leyenda del delta',
  'variants.tutorial.legend.body':
    'Explica qué significa cada color y símbolo del río: brazo activo, en reposo, vado (fork) y milestone.',
  'variants.tutorial.flow.essentials': 'Variantes: lo esencial',
  'variants.tutorial.flow.drawer': 'Editar y navegar una variante',
  'variants.tutorial.drawer.renameStart.title': 'El lápiz activa el nombre editable',
  'variants.tutorial.drawer.renameStart.body':
    'Con una variante seleccionada (no la protegida), el ícono de lápiz en el panel inferior abre el nombre como input de texto.',
  'variants.tutorial.drawer.renameConfirm.title': 'Enter guarda, Escape cancela',
  'variants.tutorial.drawer.renameConfirm.body':
    'Escribí el nuevo nombre y confirmá con Enter — Escape descarta el cambio sin guardar.',
  'variants.tutorial.drawer.color.title': 'La gota de color abre el selector nativo',
  'variants.tutorial.drawer.color.body':
    'Cada variante tiene un color propio que la identifica en el delta y en sus pills — click para elegir otro.',
  'variants.tutorial.drawer.delete.title': 'Eliminar pide confirmación',
  'variants.tutorial.drawer.delete.body':
    'Es el único gesto destructivo del panel: si hay cambios sin mergear contra la original, el diálogo de confirmación te avisa cuántos vas a perder.',
  'variants.tutorial.drawer.history.title': 'El commit HEAD abre su punto en el historial',
  'variants.tutorial.drawer.history.body':
    'Click en el rombo de HEAD te lleva directo a ese commit en /history.',
  'variants.tutorial.drawer.history.moreDetail':
    'Las pills de origen y de milestone (cuando existen) hacen lo mismo — cada una navega al commit que representa.',
  'variants.form.title': 'Nueva variante',
  'variants.form.name': 'Nombre',
  'variants.form.name.placeholder': 'ej. experimento-2026',
  'variants.form.color': 'Color',
  'variants.form.from': 'Forkear desde',
  'variants.form.cancel': 'Cancelar',
  'variants.form.create': 'Crear',
  'variants.form.invalid':
    'Nombre inválido. Usá letras, números o guiones; no puede colisionar con "principal".',
  'variants.rename.title': 'Renombrar variante',
  'variants.rename.label': 'Nuevo nombre',
  'variants.rename.save': 'Guardar',
  'variants.delete.confirm':
    '¿Eliminar la variante "{name}"? Sus 3 ramas y sus commits no mergeados se perderán.',
  'variants.delete.unmerged.warning':
    'Tiene {n} commits no mergeados respecto a Principal. Esta acción no se puede deshacer.',
  'variants.delete.confirm.button': 'Eliminar definitivamente',
  'variants.refreshing': 'Releyendo actividad…',
  'variants.refresh': 'Releer actividad',
  'variants.action.manage': 'Gestionar variantes…',
  'variants.lineage.origin': 'Sale de',
  'variants.lineage.at': 'en',
  'variants.lineage.unknown': 'origen desconocido',
  'variants.lineage.root': 'Rama raíz',
  'variants.head.empty': 'Sin commits',
  'variants.head.auto': 'auto',
  'variants.head.subjectAt': '{subject} · {oid}',
  'variants.milestone.label': 'Milestone',
  'variants.milestone.none': 'Sin milestones alcanzables',
  'variants.compare.ahead': '↑ {n} adelante',
  'variants.compare.behind': '↓ {n} atrás',
  'variants.compare.ahead.word': 'adelante',
  'variants.compare.behind.word': 'atrás',
  'variants.compare.even': 'al día con Principal',
  'variants.filters.search': 'Buscar',
  'variants.filters.search.placeholder': 'nombre o id…',
  'variants.filters.empty': 'Ninguna variante coincide con la búsqueda.',
  'variants.form.slug.preview': 'Se creará como',
  'variants.form.color.custom': 'Color personalizado',
  'variants.form.from.empty': 'Sin commits aún',
  'variants.form.error.invalid':
    'Nombre inválido. Usá letras, números o guiones; no puede colisionar con "principal".',
  'variants.form.error.duplicate': 'Ya existe una variante con ese nombre.',

  'merge.page.title': 'Mergear variantes',
  'merge.page.subtitle':
    'Desde "{from}" hacia "{into}". Solo se modifica la rama main del destino.',
  'merge.invalid': 'Faltan parámetros de variante. Volvé a /variants y elegí qué mergear.',
  'merge.same.variant': 'No se puede mergear una variante consigo misma.',
  'merge.loading': 'Calculando diferencias…',
  'merge.noDiff': 'No hay diferencias entre los main de ambas variantes.',
  'merge.bulk.label': 'Aplicar a todo:',
  'merge.bulk.allFrom': 'Todo desde {name}',
  'merge.bulk.allInto': 'Mantener todo de {name}',
  'merge.bulk.allSkip': 'Saltar todo',
  'merge.counts': '{from} desde origen · {into} mantener · {skip} saltar · {total} total',
  'merge.col.path': 'Ruta',
  'merge.col.status': 'Estado',
  'merge.col.previewFrom': 'Preview · {name}',
  'merge.col.previewInto': 'Preview · {name}',
  'merge.col.choice': 'Elección',
  'merge.status.modified': 'Modificado',
  'merge.status.onlyInFrom': 'Solo en origen',
  'merge.status.onlyInInto': 'Solo en destino',
  'merge.choice.from': 'Traer la versión de {name}',
  'merge.choice.into': 'Conservar la versión de {name}',
  'merge.choice.skip': 'No tocar esta ruta',
  'merge.choice.skip.short': 'Saltar',
  'merge.facets.comments': 'Traer comentarios',
  'merge.facets.draft': 'Traer borrador',
  'merge.cancel': 'Cancelar',
  'merge.apply': 'Aplicar ({n})',
  'merge.apply.pending': 'La aplicación se habilita en el siguiente paso (13b-iv #3).',
  'merge.applying': 'Aplicando…',
  'merge.outcome.ok': 'Merge aplicado ({n} commits).',
  'merge.outcome.empty': 'No había selecciones para aplicar.',
  'merge.outcome.partial': 'Merge parcial — {n} commits aplicados antes del fallo.',
  'merge.outcome.failedAt': 'Falló en "{path}": {reason}',
  'merge.outcome.remaining': 'Quedaron {n} entidades sin aplicar.',
  'merge.outcome.activity': 'Última actividad de "{name}": {at}',
  'merge.outcome.retry': 'Reintentar la fallida',
  'merge.outcome.skipContinue': 'Saltar y continuar con las {n} restantes',
  'merge.selector.from': 'Origen',
  'merge.selector.into': 'Destino',
  'merge.selector.swap': 'Invertir origen y destino',
  'merge.tutorial.flow.merge': 'Resolver un merge',
  'merge.tutorial.selector.title': 'Elegí origen y destino',
  'merge.tutorial.selector.body':
    '"Origen" es la variante de la que traés cambios, "Destino" la que los recibe (siempre comparás sus ramas main).',
  'merge.tutorial.swap.title': '⇄ invierte origen y destino',
  'merge.tutorial.swap.body': 'Útil cuando elegiste los lados al revés — no recalcula nada extra.',
  'merge.tutorial.bulk.title': 'Aplicá una elección a todos los archivos',
  'merge.tutorial.bulk.body':
    'Este botón marca todas las filas para traer la versión del origen de una sola vez.',
  'merge.tutorial.bulk.moreDetail':
    '"Mantener todo" hace lo mismo del lado del destino, y "Saltar todo" descarta la fila entera sin tocarla.',
  'merge.tutorial.fileChoice.title': 'Elegí archivo por archivo',
  'merge.tutorial.fileChoice.body':
    'Cada fila tiene su propio selector de 3 vías — origen, destino o saltar — para ajustar la elección masiva caso por caso.',
  'merge.tutorial.apply.title': 'Aplicá el merge',
  'merge.tutorial.apply.body':
    'Aplica solo las filas marcadas para traer del origen; el resto queda como está en el destino.',
  'merge.tutorial.retry.title': 'Si falla a mitad de camino, reintentá',
  'merge.tutorial.retry.body':
    'Un fallo parcial deja el resultado y el motivo a la vista — "Reintentar la fallida" reintenta solo esa entidad.',
  'merge.tutorial.retry.moreDetail':
    'Si preferís no resolverla ahora, "Saltar y continuar" aplica el resto de las pendientes sin esa entidad.',

  'errors.ver.010.title': 'No se pudo aplicar el merge',
  'errors.ver.010.message':
    'Un commit del merge falló. Los commits previos quedaron aplicados; el snapshot pre-merge sigue disponible para revertir desde /history.',
  'errors.ver.011.title': 'Entidad cambió externamente',
  'errors.ver.011.message':
    'Una entidad cambió en el destino entre la preview y el commit. Refrescá la página de merge para volver a calcular las diferencias.',
  'errors.ver.012.title': 'Merge-Group inconsistente',
  'errors.ver.012.message':
    'Detecté commits con el mismo Merge-Group pero datos contradictorios en su trailer. Reportalo — no es esperable.',

  'settings.variants.dormant.apply': 'Aplicar',
  'settings.variants.dormant.hint':
    'Las variantes sin actividad por más de N días aparecen en la sección "En reposo".',
  'settings.goals.dormant.apply': 'Aplicar',
  'settings.goals.dormant.hint':
    'Los objetivos sin progreso por más de N días se marcan como dormidos (🌙) en el dashboard y en la pared de objetivos.',

  'notes.title': 'Notas',
  'notes.new': 'Nueva nota',
  'notes.untitledTitle': 'Sin título',
  'notes.empty': 'Sin notas todavía. Empezá con "Nueva nota".',
  'notes.placeholderTitle': 'Título...',
  'notes.placeholderBody': 'Escribí algo...',
  'notes.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'notes.delete': 'Eliminar',
  'notes.confirm.delete.title': 'Mover nota a la papelera',
  'notes.confirm.delete.confirm': 'Sí, mover',
  'notes.confirm.cancel': 'Cancelar',
  'notes.scheduledFor': 'Fecha (aparece en /calendar)',
  'notes.scheduledForClear': 'Quitar fecha',
  'notes.status.saved': 'Guardado',
  'notes.status.saving': 'Guardando...',
  'notes.status.unsaved': 'Sin guardar',
  'notes.selectOne': 'Elegí una nota o creá una nueva.',
  'notes.backToIndex': 'Volver a notas',
  'notes.wall.searchPlaceholder': 'Buscar en notas...',
  'notes.wall.searchAria': 'Buscar notas',
  'notes.wall.searchClear': 'Limpiar búsqueda',
  'notes.wall.filtersClear': 'Quitar filtros',
  'notes.wall.tagsLabel': 'Filtrar por etiquetas',
  'notes.wall.noMatch': 'Ninguna nota coincide con el filtro.',
  'notes.wall.newPlaceholder': 'Escribí algo y enter — sale impreso',
  'notes.wall.newAria': 'Crear nueva nota',
  'notes.wall.newSubmit': 'Imprimir nota',
  'notes.wall.tickerLabel': 'Tira de notas',
  'notes.wall.tickerEnd': '— fin del rollo —',
  'notes.wall.group.today': 'Hoy',
  'notes.wall.group.yesterday': 'Ayer',
  'notes.wall.group.week': 'Esta semana',
  'notes.wall.group.month': 'Este mes',
  'notes.wall.group.older': 'Antes',
  'notes.wall.density.toCompact': 'Vista compacta',
  'notes.wall.density.toComfortable': 'Vista cómoda',
  'notes.wall.showMore': 'Mostrar más notas',
  'notes.wall.openAria': 'Abrir nota {title}',
  'notes.wall.deleteAria': 'Eliminar nota {title}',

  'notes.tutorial.compose.title': 'Escribí y mandá: así nace una nota',
  'notes.tutorial.compose.body':
    'Escribí lo que se te ocurra acá arriba y apretá Enter (o el botón →). No hace falta título ni elegir carpeta — se imprime como un sticky nuevo arriba del muro.',
  'notes.tutorial.format.title': 'Al abrir la nota tenés negrita, listas y links',
  'notes.tutorial.format.body':
    'Click en cualquier sticky del muro te lleva a su editor completo, con una barra mínima de formato — nada de Markdown crudo a la vista. "Volver a notas" te trae de vuelta al muro.',
  'notes.tutorial.tags.title': 'Le sumás tags al abrir la nota',
  'notes.tutorial.tags.body':
    'Adentro del editor (click en un sticky) elegís uno o más tags para esa nota. De vuelta acá, los chips que aparecen sobre el buscador filtran el muro por esos tags al tocarlos.',
  'notes.tutorial.search.title': 'Ctrl+K la encuentra sin scrollear',
  'notes.tutorial.search.body':
    'Probalo: Ctrl+K (o Cmd+K) abre la búsqueda global desde cualquier pantalla, no solo acá. Escribí y aparece mezclada con el resto de tus notas, tareas y demás.',

  'notes.tutorial.flow.essentials': 'Notas: lo esencial',
  'notes.tutorial.flow.folders': 'Organizar en carpetas',
  'notes.tutorial.flow.editorAdvanced': 'Editor: formato avanzado',
  'notes.tutorial.flow.drafts': 'Comentarios y borradores',

  'notes.tutorial.folders.create.title': 'Creá una carpeta',
  'notes.tutorial.folders.create.body':
    'Agrupá notas por tema o proyecto. El breadcrumb te muestra dónde estás parado dentro del árbol.',
  'notes.tutorial.folders.open.title': 'Entrá a una carpeta con click',
  'notes.tutorial.folders.open.body':
    'El muro muestra solo las notas que viven dentro de esa carpeta.',
  'notes.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'notes.tutorial.folders.manage.body':
    'Abrí este menú sobre cualquier subcarpeta para renombrarla, moverla dentro de otra, o eliminarla.',
  'notes.tutorial.folders.manage.moreDetail':
    'Notas no tiene arrastrar-y-soltar hacia una carpeta — mover una nota se hace desde este mismo menú.',
  'notes.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'notes.tutorial.folders.navigate.body':
    'Click en "Raíz" o en cualquier carpeta intermedia del breadcrumb salta directo a ese nivel, sin ir carpeta por carpeta.',
  'notes.tutorial.folders.schedule.title': 'Esta fecha programa la nota',
  'notes.tutorial.folders.schedule.body':
    'Elegí una fecha para que la nota aparezca en el calendario ese día — misma idea que organizarla en carpetas, pero en el tiempo en vez de en el espacio.',

  'notes.tutorial.editorAdvanced.format.title': 'Negrita e itálica dan énfasis al texto',
  'notes.tutorial.editorAdvanced.format.body': 'Seleccioná texto y probá el botón de negrita.',
  'notes.tutorial.editorAdvanced.format.moreDetail':
    'Al lado tenés itálica, tres niveles de heading, cita, y listas con viñetas o numeradas.',
  'notes.tutorial.editorAdvanced.structure.title': 'Este botón inserta un separador de escena',
  'notes.tutorial.editorAdvanced.structure.body':
    'Marca un corte visual dentro de la nota, sin crear una nota nueva.',
  'notes.tutorial.editorAdvanced.structure.moreDetail':
    'El pincel resalta texto en varios colores, y Alt+Shift+F activa el modo foco (oculta todo salvo el editor).',
  'notes.tutorial.editorAdvanced.image.title': 'Este botón inserta una imagen de tu galería',
  'notes.tutorial.editorAdvanced.image.body':
    'Abre el selector de imágenes ya subidas a tu galería para insertarlas en el texto.',

  'notes.tutorial.drafts.comment.title': 'Alt+C comenta la selección',
  'notes.tutorial.drafts.comment.body':
    'Seleccioná texto y probá Alt+C — deja un comentario anclado a esa selección, sin modificar el texto.',
  'notes.tutorial.drafts.propose.title': 'Alt+P propone un cambio',
  'notes.tutorial.drafts.propose.body':
    'Seleccioná texto y probá Alt+P — abre un borrador de reemplazo que podés aceptar o descartar después, a diferencia del comentario que no toca el texto.',
  'notes.tutorial.drafts.combinedView.title':
    'La vista "combinada" muestra comentarios y borradores',
  'notes.tutorial.drafts.combinedView.body':
    'Cambiá de "limpia" a "combinada" para ver las nubes de comentarios y las marcas de borrador superpuestas al texto.',
  'notes.tutorial.drafts.index.title': 'Este botón lista todos los comentarios',
  'notes.tutorial.drafts.index.body':
    'Abre un panel con todos los comentarios de la nota, activos y huérfanos, para saltar directo a cualquiera.',
  'notes.tutorial.drafts.index.moreDetail':
    'El botón de al lado hace lo mismo con los borradores pendientes de aceptar o descartar.',
  'notes.tutorial.drafts.lock.title': 'Otra pestaña puede estar editando esta misma nota',
  'notes.tutorial.drafts.lock.body':
    'Si abrís la misma nota en dos pestañas, la segunda ve este aviso: puede quedarse en modo lectura o tomar control (lo que cierra la primera pestaña).',

  'tree.filter.placeholder': 'Filtrar...',
  'tree.filter.placeholderIn': 'Filtrar en {kind}...',
  'tree.noMatches': 'Sin coincidencias.',
  'tree.matches.count': '{n} coincidencias',
  'tree.filter.matches.listLabel': 'Coincidencias',
  'tree.filter.matches.noBreadcrumb': 'Raíz',
  'tree.direction.label': 'Dirección de búsqueda',
  'tree.direction.general': 'General (más cerca)',
  'tree.direction.up': 'Hacia arriba',
  'tree.direction.down': 'Hacia abajo',
  'tree.reorder.moved': 'Movido a la posición {position}.',

  'tags.placeholder': 'Agregar etiqueta...',
  'tags.createPrefix': 'Crear',
  'tags.empty':
    'Sin etiquetas todavía. Se crean desde cualquier entidad — notas, tareas, metas, etc. — no desde acá.',

  'tags.page.title': 'Etiquetas',
  'tags.tutorial.flow.essentials': 'Tags: lo esencial',
  'tags.tutorial.flow.organize': 'Organizar tags',
  'tags.tutorial.origin.body':
    'Las etiquetas se crean desde cualquier entidad (notas, tareas, metas, etc), no desde acá. Esta pantalla es el listado centralizado de todas las que ya existen en tu workspace.',
  'tags.tutorial.filter.title': 'Filtrar etiquetas',
  'tags.tutorial.filter.body': 'Escribí acá para encontrar una etiqueta por nombre en la lista.',
  'tags.tutorial.filter.moreDetail':
    'El filtro ignora mayúsculas y acentos, y coincide con cualquier parte del nombre — no hace falta escribirlo completo ni exacto.',
  'tags.tutorial.detail.title': 'Ver dónde se usa una etiqueta',
  'tags.tutorial.detail.body':
    'Esta lista no navega al detalle de una etiqueta — hacelo desde el chip de etiqueta que ves en una nota, tarea, meta u otra entidad. Ahí vas a ver todo lo etiquetado, agrupado por tipo.',
  'tags.tutorial.organize.recolor.title': 'Recolorear una etiqueta',
  'tags.tutorial.organize.recolor.body':
    'El punto de color abre una paleta — el nuevo color se aplica a la etiqueta en todas las entidades que la usan.',
  'tags.tutorial.organize.rename.title': 'Renombrar una etiqueta',
  'tags.tutorial.organize.rename.body':
    'Tocá el nombre para editarlo en el lugar. Enter confirma, Escape cancela.',
  'tags.tutorial.organize.merge.title': 'Combinar dos etiquetas',
  'tags.tutorial.organize.merge.body':
    '"Combinar" abre un selector de destino: la etiqueta de esta fila desaparece y todo lo que la usaba pasa a usar la que elijas. Es irreversible — la app te pide confirmación antes de aplicarlo.',
  'tags.tutorial.organize.delete.title': 'Eliminar una etiqueta',
  'tags.tutorial.organize.delete.body':
    'Eliminar la quita de todas las entidades que la usan (el contador de la fila te dice cuántas). También pide confirmación antes de aplicarse.',
  'tags.page.filterPlaceholder': 'Filtrar etiquetas...',
  'tags.page.noMatch': 'Ninguna etiqueta coincide con el filtro.',
  'tags.page.usageCountOne': '{count} uso',
  'tags.page.usageCountMany': '{count} usos',
  'tags.page.merge': 'Combinar',
  'tags.page.delete': 'Eliminar',
  'tags.page.mergeInto': 'Combinar con...',
  'tags.page.mergeNoTargets': 'No hay otra etiqueta para combinar.',
  'tags.page.mergeConfirm':
    '¿Combinar "{from}" con "{to}"? "{from}" desaparece y no se puede deshacer.',
  'tags.page.deleteConfirm': '¿Eliminar la etiqueta "{label}"? No se usa en ninguna entidad.',
  'tags.page.deleteConfirmUsed':
    '¿Eliminar la etiqueta "{label}"? Se quitará de {count} entidad(es) que la usan.',
  'tags.page.confirm.delete.title': 'Eliminar etiqueta',
  'tags.page.confirm.delete.confirm': 'Sí, eliminar',
  'tags.page.confirm.merge.title': 'Combinar etiquetas',
  'tags.page.confirm.merge.confirm': 'Sí, combinar',
  'tags.page.confirm.cancel': 'Cancelar',

  'tags.detail.back': 'Volver a etiquetas',
  'tags.detail.notFound': 'Esta etiqueta ya no existe.',
  'tags.detail.empty':
    'Nada tiene esta etiqueta todavía. Etiquetá una nota, tarea u otra entidad para que aparezca acá.',

  'palette.label': 'Búsqueda global',
  'palette.openButton': 'Abrir búsqueda global',
  'palette.placeholder': 'Buscar... (probá tag:trabajo o kind:tareas)',
  'palette.empty': 'Escribí para buscar entre tus notas.',
  'palette.unknownTag': 'No existe la etiqueta',
  'palette.unknownKind': 'No existe el tipo',
  'palette.viewTag': 'Ver todo lo de #{label}',
  'palette.hint': '↑↓ navegar · enter abrir · esc cerrar',
  'palette.kindUnknown': 'Otro',
  'palette.recents.title': 'Recientes',
  'palette.recents.empty': 'Aún no abriste nada en esta sesión. Escribí para buscar.',
  'palette.queries.title': 'Búsquedas anteriores',
  'palette.queries.forget': 'Olvidar búsqueda',

  'palette.tutorial.open.title': 'Un buscador para todo el cerebro',
  'palette.tutorial.open.body':
    'Este botón abre la búsqueda global: notas, tareas, metas, libros, todo lo que tengas, sin importar en qué página estés parado.',
  'palette.tutorial.open.moreDetail':
    'Ctrl+K (Cmd+K en Mac) la abre desde cualquier lugar, sin tocar el mouse.',
  'palette.tutorial.search.title': 'Escribí y filtrá',
  'palette.tutorial.search.body':
    'Empezá a tipear para buscar por texto. Sin nada escrito ves tus últimas búsquedas y lo último que abriste.',
  'palette.tutorial.search.moreDetail':
    'Sumá tag:etiqueta para filtrar solo lo que tiene esa etiqueta, o kind:tareas (kind:notas, kind:metas...) para filtrar por tipo — se pueden combinar. Y podés "olvidar" una búsqueda guardada con la ✕ que aparece al lado.',
  'palette.tutorial.navigate.title': 'Flechas para moverte entre resultados',
  'palette.tutorial.navigate.body': '↑ y ↓ mueven la selección sin soltar el teclado.',
  'palette.tutorial.navigate.moreDetail':
    'Si el resultado marcado es una etiqueta, Enter te lleva directo a esa vista de #etiqueta en vez de abrir una entidad.',
  'palette.tutorial.pick.title': 'Enter abre lo seleccionado',
  'palette.tutorial.pick.body':
    'Enter navega directo a esa entidad y cierra la búsqueda. Esc en cualquier momento la cierra sin elegir nada.',

  'shortcuts.help.title': 'Atajos de teclado',
  'shortcuts.help.open': 'Mostrar ayuda de atajos',
  'shortcuts.help.close': 'Cerrar ayuda',
  'shortcuts.group.global': 'Globales',
  'shortcuts.group.editableSafe': 'Fuera de campos de texto',
  'shortcuts.group.page': 'De esta página',

  'tutorial.control.open': 'Guía de la página',
  'tutorial.control.shortcuts': 'Atajos de la página',
  'tutorial.nav.next': 'Siguiente',
  'tutorial.nav.back': 'Atrás',
  'tutorial.nav.skip': 'Saltar',
  'tutorial.nav.done': 'Listo',
  'tutorial.nav.progress': '{current} de {total}',
  'tutorial.nav.actionHint': 'Probalo en la página — avanza solo cuando lo hacés.',
  'tutorial.nav.actionDone': '¡Bien! Avanzando…',
  'tutorial.nav.skipStep': 'Saltar este paso',
  'tutorial.nav.moreDetail': 'Ver más detalle',
  'tutorial.nav.lessDetail': 'Ver menos',
  'shortcuts.palette': 'Abrir búsqueda global',
  'shortcuts.treeFilter': 'Foco al filtro del árbol',
  'shortcuts.create': 'Crear nueva entidad (según ruta)',
  'shortcuts.focusMode': 'Modo pantalla completa de edición',
  'shortcuts.quickCapture': 'Anotar una idea sin salir de la sección actual',

  'quickCapture.title': 'Anotar una idea',
  'quickCapture.placeholder': 'Escribí algo... la primera línea es el título',
  'quickCapture.hint':
    'Enter para guardar · Shift+Enter salto de línea · Esc cancelar · pegá una imagen para mandarla a una galería',
  'quickCapture.openNote': 'Abrir',
  'quickCapture.openGallery': 'Abrir galería',
  'quickCapture.fallbackGalleryTitle': 'Capturas rápidas',

  'errors.aut.005.title': 'Esta entidad está abierta en otra pestaña',
  'errors.aut.005.message':
    'Otra pestaña la está editando. Podés abrirla en solo lectura o tomar control desde acá.',

  'errors.aut.006.title': 'Se tomó control desde otra ventana',
  'errors.aut.006.message':
    'Otra pestaña tomó el control de esta entidad. Tu vista quedó en modo lectura.',

  'notes.lock.foreign.title': 'Esta nota está abierta en otra pestaña',
  'notes.lock.foreign.message':
    'Para evitar pisar cambios, esta nota está en modo lectura. Podés tomar control para empezar a editar acá.',
  'notes.lock.foreign.readonly': 'Abrir solo lectura',
  'notes.lock.foreign.takeover': 'Tomar control',
  'notes.lock.evicted.title': 'Otra ventana tomó el control',
  'notes.lock.evicted.message':
    'Otra pestaña empezó a editar esta nota. Tu vista quedó en modo lectura.',
  'notes.lock.evicted.dismiss': 'Entendido',
  'notes.lock.readonly': 'Solo lectura',

  'tasks.title': 'Tareas',
  'tasks.new': 'Nueva tarea',
  'tasks.untitledTitle': 'Sin título',
  'tasks.empty': 'Sin tareas todavía. Empezá con "Nueva tarea".',
  'tasks.placeholderTitle': 'Título...',
  'tasks.placeholderBody': 'Notas, contexto, sub-pasos...',
  'tasks.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'tasks.delete': 'Eliminar',
  'tasks.confirm.delete.title': 'Mover tarea a la papelera',
  'tasks.confirm.delete.confirm': 'Sí, mover',
  'tasks.confirm.cancel': 'Cancelar',
  'tasks.status.saved': 'Guardado',
  'tasks.status.saving': 'Guardando...',
  'tasks.status.unsaved': 'Sin guardar',
  'tasks.selectOne': 'Elegí una tarea o creá una nueva.',
  'tasks.backToIndex': 'Volver a tareas',
  'tasks.done.label': 'Hecha',
  'tasks.due.label': 'Fechas',
  'tasks.due.add': 'Agregar fecha',
  'tasks.due.remove': 'Quitar',
  'tasks.due.placeholder': 'AAAA-MM-DD',
  'tasks.due.overdue': 'Vencida',
  'tasks.due.today': 'Hoy',
  'tasks.due.tomorrow': 'Mañana',
  'tasks.reminder.toggleLabel': 'Recordarme esta tarea',
  'tasks.reminder.toggleHint':
    'Crea un recordatorio automático que se acerca a vos a medida que se acerca la fecha.',
  'tasks.reminder.requiresDueDate': 'Agregá una fecha para activar el recordatorio.',
  'tasks.lock.foreign.title': 'Esta tarea está abierta en otra pestaña',
  'tasks.lock.foreign.message':
    'Para evitar pisar cambios, esta tarea está en modo lectura. Podés tomar control para empezar a editar acá.',
  'tasks.lock.foreign.readonly': 'Abrir solo lectura',
  'tasks.lock.foreign.takeover': 'Tomar control',
  'tasks.lock.evicted.title': 'Otra ventana tomó el control',
  'tasks.lock.evicted.message':
    'Otra pestaña empezó a editar esta tarea. Tu vista quedó en modo lectura.',
  'tasks.lock.evicted.dismiss': 'Entendido',

  'tasks.board.searchPlaceholder': 'Buscar tareas...',
  'tasks.board.searchAria': 'Buscar tareas',
  'tasks.board.searchClear': 'Limpiar búsqueda',
  'tasks.board.hideDone': 'Ocultar hechas',
  'tasks.board.noMatch': 'Ninguna tarea coincide con el filtro.',
  'tasks.board.columnEmpty': 'Sin tareas en esta columna.',
  'tasks.board.newPlaceholder': 'Nueva tarea — escribí y enter',
  'tasks.board.newAria': 'Crear tarea en {bucket}',
  'tasks.board.openAria': 'Abrir tarea {title}',
  'tasks.board.deleteAria': 'Eliminar tarea {title}',
  'tasks.board.toggleDone': 'Marcar como hecha la tarea {title}',
  'tasks.board.toggleUndone': 'Marcar como pendiente la tarea {title}',
  'tasks.board.moveAria': 'Mover {title} a {bucket}',
  'tasks.board.bucket.today.title': 'Hoy',
  'tasks.board.bucket.today.short': 'Hoy',
  'tasks.board.bucket.week.title': 'Esta semana',
  'tasks.board.bucket.week.short': 'Semana',
  'tasks.board.bucket.backlog.title': 'Backlog',
  'tasks.board.bucket.backlog.short': 'Backlog',

  'tasks.garden.headerTitle': 'Tareas',
  'tasks.garden.newAction': 'sembrar',
  'tasks.garden.newPlaceholder': '¿Qué sembrás?',
  'tasks.garden.toggleDay': 'Día',
  'tasks.garden.toggleNight': 'Noche',
  'tasks.garden.toggleWatering': 'Modo riego',
  'tasks.garden.planterToday': 'HOY · floración',
  'tasks.garden.planterWeek': 'ESTA SEMANA · brote',
  'tasks.garden.planterBacklog': 'BACKLOG · semilla',
  'tasks.garden.harvestBasket': 'Cesta de cosecha',
  'tasks.garden.harvestCount': '{n} cosechadas',
  'tasks.garden.harvestAction': 'Cosechar',
  'tasks.garden.loadMore': 'cargar más',
  'tasks.garden.loadMoreCount': '{n} semillas sumergidas',
  'tasks.garden.transplantPrompt': 'Trasplantar a:',
  'tasks.garden.empty.today': 'sin floraciones por hoy',
  'tasks.garden.empty.week': 'sin brotes esta semana',
  'tasks.garden.empty.backlog': 'semillero vacío',
  'tasks.garden.searchPlaceholder': 'Buscar en el jardín...',
  'tasks.garden.searchAria': 'Buscar tareas',
  'tasks.garden.searchClear': 'Limpiar búsqueda',
  'tasks.garden.counts': '❀ {today} · 🌱 {week} · ⋄ {backlog}',
  'tasks.garden.aria.open': 'Abrir tarea {title}',
  'tasks.garden.aria.transplanted': 'tarea {title} trasplantada a {stage}',
  'tasks.garden.aria.harvested': 'tarea {title} cosechada',
  'tasks.garden.aria.wilting': '{title}: {days} días sin completar',
  'tasks.garden.aria.water': 'Regar {title} (sube prioridad)',
  'tasks.garden.aria.watered': '{title} regada, sube de prioridad',
  'tasks.garden.openPatio': 'Ver patio',
  'tasks.garden.legend.aria': 'Referencia de símbolos del jardín',
  'tasks.garden.legend.summary': 'Qué significan los símbolos',
  'tasks.garden.filtersToggle': 'Búsqueda y vista',
  'tasks.garden.legend.seed': 'Semilla · backlog',
  'tasks.garden.legend.sprout': 'Brote · esta semana',
  'tasks.garden.legend.bloom': 'Floración · hoy',

  'tasks.tutorial.compose.title': 'Escribí y enviá: plantá una tarea',
  'tasks.tutorial.compose.body':
    'Escribí el título acá arriba y apretá Enter (o "+ sembrar"). Sin fecha, nace en el cantero Semilla — tu backlog.',
  'tasks.tutorial.date.title': 'Al abrirla, le ponés una fecha',
  'tasks.tutorial.date.body':
    'Click en una tarea abre su detalle. Con fecha puesta se ubica sola en Floración (hoy) o Brote (esta semana), y aparece también en /calendar.',
  'tasks.tutorial.date.moreDetail':
    'En el detalle, el campo de fecha es un selector nativo: elegí un día y se agrega como chip. Podés sumar más de una fecha a la misma tarea (chips separados) y sacarlas con la ×.',
  'tasks.tutorial.transplant.title': 'Shift+→ la trasplanta al cantero siguiente',
  'tasks.tutorial.transplant.body':
    'Probalo: con una tarea enfocada, Shift+→ la mueve un cantero a la derecha, Shift+← a la izquierda. También podés arrastrarla con el mouse entre canteros.',
  'tasks.tutorial.transplantDrag.title': 'También podés arrastrarla con el mouse',
  'tasks.tutorial.transplantDrag.body':
    'Tomá una tarea y soltala sobre otro cantero — el mismo trasplante que Shift+→, pero a mano. Si preferís el teclado, el atajo de arriba alcanza igual.',
  'tasks.tutorial.harvest.title': 'Enter abre el menú — "Cosechar" la completa',
  'tasks.tutorial.harvest.body':
    'Con la tarea enfocada, Enter abre un menú con los canteros y, al final, "Cosechar". Al cosechar cae acá, a la cesta, y el cambio queda commiteado al historial.',
  'tasks.tutorial.water.title': '🚿 Regalas para que no se marchite',
  'tasks.tutorial.water.body':
    'Una tarea que lleva más de 3 días en Floración empieza a marchitarse (glyph distinto). Activá el riego acá arriba y tocá la gotita de una tarea en Brote o Semilla para subirla de posición antes de que le toque Floración.',
  'tasks.tutorial.viewToggle.title': 'Vista de lista + atajos de fila',
  'tasks.tutorial.viewToggle.body':
    'Cambia el jardín por una lista plana ordenada por cantero. Con la fila enfocada: J/K mueve el cursor, Espacio cosecha, E abre la tarea, Supr la borra.',

  'tasks.tutorial.flow.essentials': 'Tareas: lo esencial',
  'tasks.tutorial.flow.folders': 'Organizar en carpetas',
  'tasks.tutorial.folders.create.title': 'Creá una carpeta',
  'tasks.tutorial.folders.create.body':
    'Agrupá tareas por tema o proyecto. El breadcrumb te muestra dónde estás parado dentro del árbol.',
  'tasks.tutorial.folders.open.title': 'Entrá a una carpeta con click',
  'tasks.tutorial.folders.open.body':
    'El jardín muestra solo las tareas que viven dentro de esa carpeta.',
  'tasks.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'tasks.tutorial.folders.manage.body':
    'Abrí este menú sobre cualquier subcarpeta para renombrarla, moverla dentro de otra, o eliminarla.',
  'tasks.tutorial.folders.manage.moreDetail':
    'Tareas no tiene arrastrar-y-soltar hacia una carpeta — mover una tarea se hace desde este mismo menú.',
  'tasks.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'tasks.tutorial.folders.navigate.body':
    'Click en "Raíz" o en cualquier carpeta intermedia del breadcrumb salta directo a ese nivel, sin ir carpeta por carpeta.',
  'tasks.tutorial.flow.patio': 'Patio: archivo de cosechas',
  'tasks.tutorial.patio.intro.title': 'El patio archiva lo que ya cosechaste',
  'tasks.tutorial.patio.intro.body':
    'Cada tarea completada cae acá, agrupada por el mes en que la terminaste — un archivo de solo lectura, no hay riego ni cosecha en esta pantalla (eso pasa en el jardín).',
  'tasks.tutorial.patio.shape.title': 'Árbol o flor, según cuánto vivió',
  'tasks.tutorial.patio.shape.body':
    'Si una tarea pasó 14 días o más en Floración antes de cosecharse, se archiva como árbol en vez de flor — una marca visual de las que más tiempo estuvieron activas.',
  'tasks.tutorial.patio.open.title': 'Click para volver a abrirla',
  'tasks.tutorial.patio.open.body':
    'Cualquier planta del patio se abre igual que en el jardín: click y vas a su detalle completo.',
  'tasks.tutorial.patio.back.title': 'Volver al jardín',
  'tasks.tutorial.patio.back.body': 'Este botón te lleva de vuelta a /tasks.',

  'tasks.tutorial.flow.editor': 'Editor de tarea completo',
  'tasks.tutorial.editor.reminder.title': 'Recordatorio ligado a la fecha',
  'tasks.tutorial.editor.reminder.body':
    'Con al menos una fecha puesta, activá el recordatorio acá — se dispara con la app abierta, cerca de la fecha (no se puede activar sin fecha, ni con la tarea ya cosechada).',
  'tasks.tutorial.editor.tags.title': 'Etiquetá la tarea',
  'tasks.tutorial.editor.tags.body':
    'Escribí acá para buscar una etiqueta existente o crear una nueva. La primera etiqueta define el color de la tarea en el jardín.',
  'tasks.tutorial.editor.focus.title': 'Alt+Shift+F: modo foco',
  'tasks.tutorial.editor.focus.body':
    'Oculta título, fecha, recordatorio y etiquetas — queda solo el cuerpo de la tarea, para escribir sin distracciones. El mismo atajo lo vuelve a mostrar.',
  'tasks.tutorial.editor.delete.title': 'Borrar manda a la papelera',
  'tasks.tutorial.editor.delete.body':
    'No es definitivo: la tarea va a la papelera y se puede restaurar durante 30 días.',
  'tasks.garden.legend.wilted': 'Marchita · días sin completarse',
  'tasks.garden.legend.countToday': 'tareas para hoy',
  'tasks.garden.legend.countWeek': 'tareas para esta semana',
  'tasks.garden.legend.countBacklog': 'tareas en backlog',

  'tasks.garden.viewMode.toList': 'Ver como lista',
  'tasks.garden.viewMode.toGarden': 'Ver como jardín',
  'tasks.garden.list.overdue': 'Vencida',
  'tasks.garden.list.harvest': 'Cosechar',
  'tasks.garden.list.delete': 'Borrar',
  'tasks.shortcuts.next': 'Fila siguiente',
  'tasks.shortcuts.prev': 'Fila anterior',
  'tasks.shortcuts.open': 'Abrir fila enfocada',
  'tasks.shortcuts.harvest': 'Cosechar fila enfocada',
  'tasks.shortcuts.delete': 'Borrar fila enfocada',

  'tasks.patio.title': 'Patio',
  'tasks.patio.subtitle': 'Tus cosechas',
  'tasks.patio.backToGarden': 'Volver al jardín',
  'tasks.patio.empty': 'Todavía no cosechaste nada. Cuando cierres tareas, aparecen acá.',
  'tasks.patio.treeLabel': 'Árbol — {days} días vivida',
  'tasks.patio.bloomLabel': 'Flor — cosechada {date}',
  'tasks.patio.openAria': 'Abrir tarea cosechada {title}',
  'tasks.patio.month.format': '{month} {year}',

  'goals.title': 'Metas',
  'goals.new': 'Nueva meta',
  'goals.untitledTitle': 'Sin título',
  'goals.empty': 'Sin metas todavía. Empezá con "Nueva meta".',
  'goals.placeholderTitle': 'Título...',
  'goals.placeholderBody': '¿Por qué? ¿Cómo? Sub-pasos, hitos...',
  'goals.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'goals.delete': 'Eliminar',
  'goals.confirm.delete.title': 'Mover meta a la papelera',
  'goals.confirm.delete.confirm': 'Sí, mover',
  'goals.confirm.cancel': 'Cancelar',
  'goals.status.saved': 'Guardado',
  'goals.status.saving': 'Guardando...',
  'goals.status.unsaved': 'Sin guardar',
  'goals.selectOne': 'Elegí una meta o creá una nueva.',
  'goals.backToIndex': 'Volver a metas',
  'goals.completed.label': 'Completada',
  'goals.deadline.label': 'Plazo',
  'goals.priority.label': 'Prioridad',
  'goals.priority.low': 'Baja',
  'goals.priority.med': 'Media',
  'goals.priority.high': 'Alta',
  'goals.progress.label': 'Progreso',
  'goals.progress.derivedHint': 'Calculado a partir de los pasos.',
  'goals.steps.label': 'Pasos',
  'goals.steps.empty': 'Todavía no agregaste pasos para esta meta.',
  'goals.steps.add': 'Agregar paso',
  'goals.steps.placeholder': 'Describí el paso...',
  'goals.steps.remove': 'Quitar paso',
  'goals.steps.toggleAria': 'Marcar paso como hecho',
  'goals.steps.titleAria': 'Título del paso',
  'goals.editor.canvasHint': 'Tocá cualquier punto del cielo para agregar un paso a esta meta',
  'goals.editor.canvasAria': 'Lienzo de la constelación',
  'goals.editor.newStepPlaceholder': 'Nombre del paso…',
  'goals.editor.newStepAria': 'Nombre del paso nuevo',
  'goals.editor.starMenuAria': 'Acciones del paso',
  'goals.editor.starRename': 'Renombrar',
  'goals.editor.starToggle': 'Marcar/desmarcar',
  'goals.editor.starRemove': 'Quitar',
  'goals.editor.starOpenHint': 'Click: marcar · Shift+click: seleccionar · click derecho: menú',

  'goals.tutorial.flow.essentials': 'Objetivos: lo esencial',
  'goals.tutorial.flow.constellation': 'Mapa de la constelación',
  'goals.tutorial.flow.folders': 'Organizar en carpetas',

  'goals.tutorial.mark.title': 'Click marca un paso como hecho',
  'goals.tutorial.mark.body':
    'Cada estrella de la constelación es un paso de la meta. Click la marca hecha o pendiente — no hace falta entrar al editor para eso.',
  'goals.tutorial.openPeek.title': 'Click en una estrella abre su vista rápida',
  'goals.tutorial.openPeek.body':
    'El primer click sobre cualquier estrella de una meta abre un peek flotante ahí mismo, sin salir de la wall: título, plazo, prioridad y progreso, todo editable.',
  'goals.tutorial.peekRename.title': 'Renombrá la meta desde el peek',
  'goals.tutorial.peekRename.body':
    'Click en el título del peek lo vuelve editable — escribí el nuevo nombre y confirmá con Enter.',
  'goals.tutorial.peekCompleted.title': 'Marcá la meta entera como completada',
  'goals.tutorial.peekCompleted.body':
    'El check junto al título completa la meta entera de una, sin tener que marcar paso por paso.',
  'goals.tutorial.peekDeadline.title': 'Definí el plazo desde el peek',
  'goals.tutorial.peekDeadline.body':
    'Click en el chip de plazo abre un selector de fecha — sin plazo no hay recordatorio posible.',
  'goals.tutorial.peekDeadline.moreDetail':
    'Justo debajo tenés la prioridad (baja/media/alta) con los mismos tres botones que el editor completo.',
  'goals.tutorial.peekPriority.title': 'Elegí la prioridad de la meta',
  'goals.tutorial.peekPriority.body':
    'Los tres botones marcan baja, media o alta prioridad — se reflejan en el brillo de la estrella en la wall.',
  'goals.tutorial.peekDelete.title': 'Borrá la meta desde el peek',
  'goals.tutorial.peekDelete.body':
    'El tacho manda la meta entera a la papelera, con confirmación — no hace falta abrir el editor para borrar.',
  'goals.tutorial.peekDelete.moreDetail':
    '"Abrir mapa" (arriba del tacho) te lleva al editor completo de la constelación, con todos los pasos.',
  'goals.tutorial.openDetail.title': 'Shift+click abre la meta entera',
  'goals.tutorial.openDetail.body':
    'Shift+click en cualquier estrella te lleva directo al editor de esa meta, con todos sus pasos — un atajo para saltear el peek rápido y entrar de una al detalle.',
  'goals.tutorial.filters.title': 'Buscá, filtrá por etiqueta u ocultá completadas',
  'goals.tutorial.filters.body':
    'El botón "Ocultar completadas" saca del cielo las metas ya terminadas para que el foco quede en lo activo.',
  'goals.tutorial.filters.moreDetail':
    'La búsqueda de arriba filtra por título, y los chips de etiquetas (si hay) filtran por tag — ambos se combinan entre sí y con "ocultar completadas".',
  'goals.tutorial.move.title': 'Arrastrá una estrella para mover toda su meta',
  'goals.tutorial.move.body':
    'Un drag desde cualquier estrella mueve la constelación completa de esa meta por el cielo — la posición se guarda sola. Sus pasos se reacomodan juntos, pegados entre sí.',
  'goals.tutorial.viewToggle.title': 'Vista de lista + atajos de fila',
  'goals.tutorial.viewToggle.body':
    'Cambia el cielo por una lista plana de metas. Con la fila enfocada: J/K mueve el cursor, Espacio marca/desmarca lograda, E abre la meta, Supr la borra.',

  'goals.tutorial.constellation.create.title': 'Click en el lienzo siembra un paso nuevo',
  'goals.tutorial.constellation.create.body':
    'Click en cualquier punto vacío del lienzo abre un campo de texto ahí mismo — escribí el paso y confirmá con Enter, o Escape para cancelar.',
  'goals.tutorial.constellation.drag.title': 'Arrastrá una estrella para reubicar ese paso',
  'goals.tutorial.constellation.drag.body':
    'Tomá cualquier estrella y soltala en otro punto del lienzo — su posición se guarda sola, y las líneas que la conectan se recalculan solas.',
  'goals.tutorial.constellation.toggleDone.title': 'Click marca el paso como hecho',
  'goals.tutorial.constellation.toggleDone.body':
    'Un click simple (sin arrastrar) sobre una estrella la marca hecha o pendiente.',
  'goals.tutorial.constellation.rename.title': 'Click derecho abre el menú del paso',
  'goals.tutorial.constellation.rename.body':
    'Click derecho sobre una estrella abre un menú con renombrar, marcar/desmarcar y quitar — sin salir del lienzo.',
  'goals.tutorial.constellation.delete.title': 'Quitá un paso desde su menú',
  'goals.tutorial.constellation.delete.body':
    'Dentro del menú de click derecho, "Quitar" borra ese paso de la constelación.',
  'goals.tutorial.constellation.multiSelect.title': 'Shift+click selecciona varias estrellas',
  'goals.tutorial.constellation.multiSelect.body':
    'Shift+click va sumando estrellas a una selección múltiple — click normal en el lienzo vacío la cancela.',
  'goals.tutorial.constellation.batchToolbar.title':
    'Actuá sobre todos los pasos seleccionados a la vez',
  'goals.tutorial.constellation.batchToolbar.body':
    'Con una selección activa aparece una barra flotante: marcá/desmarcá o eliminá todos los pasos seleccionados de una sola vez.',
  'goals.tutorial.constellation.batchToolbar.moreDetail':
    'El botón "x" de la barra cancela la selección sin tocar los pasos.',
  'goals.tutorial.constellation.deadline.title': 'Definí el plazo (y la hora) de la meta',
  'goals.tutorial.constellation.deadline.body':
    'Click en el chip de plazo abre un selector de fecha; con fecha elegida aparece también un campo de hora.',
  'goals.tutorial.constellation.deadline.moreDetail':
    'Sin hora definida, el plazo vence a las 23:59 del día elegido.',
  'goals.tutorial.constellation.priority.title': 'Elegí la prioridad de la meta',
  'goals.tutorial.constellation.priority.body':
    'Los tres botones (baja/media/alta) debajo del lienzo marcan qué tan urgente es esta meta.',
  'goals.tutorial.constellation.reminderEnabled.title': 'Activá el recordatorio de la meta',
  'goals.tutorial.constellation.reminderEnabled.body':
    'Con un plazo definido, este toggle activa avisos para esta meta puntual.',
  'goals.tutorial.constellation.reminderLead.title': 'Elegí cuándo empezar a avisar',
  'goals.tutorial.constellation.reminderLead.body':
    'Este selector reemplaza, solo para esta meta, el tiempo de anticipación global configurado en Ajustes.',
  'goals.tutorial.constellation.reminderDormant.title': 'Avisos si la meta se duerme',
  'goals.tutorial.constellation.reminderDormant.body':
    'Este toggle te avisa aparte si esta meta lleva mucho tiempo sin progreso — "dormida" según el umbral de Ajustes.',

  'goals.tutorial.folders.create.title': 'Creá una carpeta',
  'goals.tutorial.folders.create.body':
    'El ícono de carpeta con "+" crea una subcarpeta dentro de donde estés parado — le ponés nombre y confirmás.',
  'goals.tutorial.folders.open.title': 'Entrá a una carpeta con click',
  'goals.tutorial.folders.open.body':
    'Click en cualquier carpeta del breadcrumb te lleva adentro — las metas de esa carpeta pasan a mostrarse en el cielo.',
  'goals.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'goals.tutorial.folders.manage.body':
    'Los tres puntos junto a cada carpeta abren renombrar, mover o borrar.',
  'goals.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'goals.tutorial.folders.navigate.body':
    'El primer ícono del breadcrumb siempre vuelve a la carpeta raíz, sin importar cuán hondo estés.',
  'goals.editor.selectionToolbarAria': 'Acciones por lote sobre pasos seleccionados',
  'goals.editor.selectionCount': '{n} seleccionados',
  'goals.editor.selectionToggleDone': 'Marcar/desmarcar',
  'goals.editor.selectionDelete': 'Eliminar',
  'goals.editor.selectionDeleteConfirm': '¿Eliminar los pasos seleccionados?',
  'goals.editor.selectionClear': 'Cancelar selección',
  'goals.editor.daysLeft': 'En {n} d',
  'goals.editor.overdueLabel': 'Vencido hace {n} d',
  'goals.editor.seedDeadline': 'Sembrar plazo',
  'goals.editor.deadlineAria': 'Plazo de la meta',
  'goals.editor.deadlineTimeAria': 'Hora del plazo (por defecto 23:59)',
  'goals.editor.deadlineTimeHint': 'Hora del plazo. Sin definir, se toma como 23:59.',
  'goals.editor.priorityAria': 'Prioridad de la meta',
  'goals.editor.progressPill': '{done} de {total} pasos · {pct}%',
  'goals.editor.progressEmpty': 'Sembrá pasos para ver avance',
  'goals.editor.firstStarHint':
    'Tocá una estrella para marcarla · arrastrala para moverla · clic derecho para más opciones · shift+clic para seleccionar varias',
  'goals.deadline.add': 'Definir plazo',
  'goals.deadline.remove': 'Quitar plazo',
  'goals.deadline.none': 'Sin plazo',
  'goals.deadline.today': 'Hoy',
  'goals.deadline.tomorrow': 'Mañana',
  'goals.lock.foreign.title': 'Esta meta está abierta en otra pestaña',
  'goals.lock.foreign.message':
    'Para evitar pisar cambios, esta meta está en modo lectura. Podés tomar control para empezar a editar acá.',
  'goals.lock.foreign.readonly': 'Abrir solo lectura',
  'goals.lock.foreign.takeover': 'Tomar control',
  'goals.lock.evicted.title': 'Otra ventana tomó el control',
  'goals.lock.evicted.message':
    'Otra pestaña empezó a editar esta meta. Tu vista quedó en modo lectura.',
  'goals.lock.evicted.dismiss': 'Entendido',
  'goals.reminder.toggleLabel': 'Recordarme esta meta',
  'goals.reminder.toggleHint':
    'Crea un recordatorio automático que se acerca a vos a medida que se acerca el plazo.',
  'goals.reminder.requiresDeadline': 'Definí un plazo para activar el recordatorio.',
  'goals.reminder.notifyOnDormantLabel': 'Avisarme si esta meta se duerme',
  'goals.reminder.notifyOnDormantHint':
    'Crea un recordatorio puntual apenas la meta cruce el umbral de dormancia. Se borra solo si retomás el progreso.',
  'goals.reminder.leadLabel': 'Empezar a avisar',
  'goals.reminder.leadUseGlobal': 'Usar default global ({minutes})',
  'goals.reminder.leadHint': 'Reemplaza el default global solo para esta meta.',
  'goals.wall.searchPlaceholder': 'Buscar metas...',
  'goals.wall.searchAria': 'Buscar metas',
  'goals.wall.searchClear': 'Limpiar búsqueda',
  'goals.wall.filtersClear': 'Quitar filtros',
  'goals.wall.tagsLabel': 'Filtrar por etiquetas',
  'goals.wall.hideCompleted': 'Ocultar completadas',
  'goals.wall.noMatch': 'Ninguna meta coincide con el filtro.',
  'goals.wall.newPlaceholder': '¿Qué querés lograr? Escribí y enter',
  'goals.wall.newAria': 'Crear nueva meta',
  'goals.wall.newSubmit': 'Crear meta',
  'goals.wall.emptyHeadline': '¿Qué querés lograr?',
  'goals.wall.emptyHint': 'Escribí tu primera meta y enter.',
  'goals.wall.openAria': 'Abrir meta {title}',
  'goals.wall.deleteAria': 'Eliminar meta {title}',
  'goals.wall.toggleDone': 'Marcar como completada la meta {title}',
  'goals.wall.toggleUndone': 'Marcar como pendiente la meta {title}',
  'goals.wall.toggleStepDone': 'Marcar paso "{step}" de la meta "{goal}" como hecho',
  'goals.wall.toggleStepUndone': 'Marcar paso "{step}" de la meta "{goal}" como pendiente',
  'goals.wall.completedBadge': 'Lograda',
  'goals.wall.overdueBadge': 'Plazo vencido',
  'goals.wall.dormantBadge': 'Sin avances hace tiempo',
  'goals.wall.dueIn': 'Faltan {days} d',
  'goals.wall.dueToday': 'Vence hoy',
  'goals.wall.dueTomorrow': 'Vence mañana',
  'goals.wall.peekAria': 'Vista previa de la meta {title}',
  'goals.wall.peekTitleAria': 'Editar nombre de la meta',
  'goals.wall.peekClose': 'Cerrar vista previa',
  'goals.wall.peekOpenMap': 'Abrir mapa de estrellas',
  'goals.wall.peekProgressEmpty': 'Sin pasos todavía',
  'goals.wall.peekProgress': '{done} de {total} · {pct}%',
  'goals.wall.peekDeadlineEmpty': 'Sin plazo',

  'goals.wall.viewMode.toList': 'Ver como lista',
  'goals.wall.viewMode.toWall': 'Ver como constelación',
  'goals.shortcuts.next': 'Fila siguiente',
  'goals.shortcuts.prev': 'Fila anterior',
  'goals.shortcuts.open': 'Abrir fila enfocada',
  'goals.shortcuts.toggleCompleted': 'Marcar/desmarcar lograda',
  'goals.shortcuts.delete': 'Borrar fila enfocada',

  'lists.title': 'Listas',
  'lists.new': 'Nueva lista',
  'lists.untitledTitle': 'Sin título',
  'lists.empty': 'Sin listas todavía. Empezá con "Nueva lista".',
  'lists.placeholderTitle': 'Título...',
  'lists.placeholderBody': 'Ítems, ideas, lo que sea...',
  'lists.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'lists.delete': 'Eliminar',
  'lists.confirm.delete.title': 'Mover lista a la papelera',
  'lists.confirm.delete.confirm': 'Sí, mover',
  'lists.confirm.cancel': 'Cancelar',
  'lists.status.saved': 'Guardado',
  'lists.status.saving': 'Guardando...',
  'lists.status.unsaved': 'Sin guardar',
  'lists.selectOne': 'Elegí una lista o creá una nueva.',
  'lists.createNew': 'Crear lista nueva',
  'lists.backToIndex': 'Volver a listas',
  'lists.lock.foreign.title': 'Esta lista está abierta en otra pestaña',
  'lists.lock.foreign.message':
    'Para evitar pisar cambios, esta lista está en modo lectura. Podés tomar control para empezar a editar acá.',
  'lists.lock.foreign.readonly': 'Abrir solo lectura',
  'lists.lock.foreign.takeover': 'Tomar control',
  'lists.lock.evicted.title': 'Otra ventana tomó el control',
  'lists.lock.evicted.message':
    'Otra pestaña empezó a editar esta lista. Tu vista quedó en modo lectura.',
  'lists.lock.evicted.dismiss': 'Entendido',
  'lists.tutorial.create.title': 'Escribí y enviá: arma una lista nueva',
  'lists.tutorial.create.body':
    'Escribí un nombre acá y apretá Enter. Se suma al directorio A–Z de la izquierda, lista para abrir.',
  'lists.tutorial.rail.title': 'El rail A–Z salta directo a una lista',
  'lists.tutorial.rail.body':
    'Probalo: click en cualquier letra o nombre del rail te lleva directo a esa sección, sin scrollear la pizarra entera.',
  'lists.board.searchPlaceholder': 'Buscar en la pizarra...',
  'lists.board.searchAria': 'Buscar listas',
  'lists.board.searchClear': 'Limpiar búsqueda',
  'lists.board.filtersClear': 'Quitar filtros',
  'lists.board.tagsLabel': 'Filtrar por etiquetas',
  'lists.board.noMatch': 'Sin coincidencias en la pizarra.',
  'lists.board.newPlaceholder': 'Nueva lista...',
  'lists.board.newAria': 'Crear nueva lista',
  'lists.board.newSubmit': 'Crear lista',
  'lists.board.emptyHeadline': 'Tu pizarra está limpia',
  'lists.board.emptyHint': 'Escribí el título de tu primera lista y enter.',
  'lists.board.openAria': 'Abrir lista {title}',
  'lists.board.deleteAria': 'Eliminar lista {title}',
  'lists.board.moreItems': '+{count} más',
  'lists.board.cardEmpty': 'Lista vacía. Abrila para agregar ítems.',
  'lists.board.axisAlpha': 'A–Z',
  'lists.board.axisTag': 'Tags',
  'lists.board.axisToggleAria': 'Cambiar eje del índice',
  'lists.board.untagged': 'Sin etiqueta',
  'lists.board.railAria': 'Índice lateral',
  'lists.board.jumpTo': 'Saltar a {label}',
  'lists.board.untitledInitial': '#',

  'lists.tutorial.toggle.title': 'Modo tiza dibuja sobre la lista',
  'lists.tutorial.toggle.body':
    'Este botón agrega una capa de dibujo libre encima del cuerpo de la lista — trazos, no texto. Con modo tiza apagado, los clicks van al editor normal.',
  'lists.tutorial.tools.title': 'Al activarlo aparece un editor de capas completo',
  'lists.tutorial.tools.body':
    'Paleta de colores, tres grosores, deshacer/rehacer, capas nombradas que podés ocultar/bloquear/reordenar, y exportar a PNG o SVG. Todo vive acá, activalo cuando quieras probarlo.',
  'lists.boardStyle.toggle': 'Vista pizarra completa',
  'lists.boardStyle.toggleAria': 'Activar o desactivar vista pizarra completa',
  'lists.boardStyle.on': 'Pizarra',
  'lists.boardStyle.off': 'Vista normal',
  'chalk.toggle': 'Modo tiza',
  'chalk.toggleAria': 'Activar o desactivar modo tiza',
  'chalk.on': 'Tiza on',
  'chalk.off': 'Tiza',
  'chalk.toolAria': 'Herramienta',
  'chalk.tool.chalk': 'Tiza',
  'chalk.tool.eraser': 'Goma',
  'chalk.colorAria': 'Color de tiza',
  'chalk.color.white': 'Blanca',
  'chalk.color.yellow': 'Amarilla',
  'chalk.color.pink': 'Rosa',
  'chalk.color.blue': 'Celeste',
  'chalk.color.green': 'Verde',
  'chalk.sizeAria': 'Grosor',
  'chalk.size.s': 'Fino',
  'chalk.size.m': 'Medio',
  'chalk.size.l': 'Grueso',
  'chalk.undo': 'Deshacer trazo',
  'chalk.undoAria': 'Deshacer el último trazo o acción de capa',
  'chalk.redo': 'Rehacer trazo',
  'chalk.redoAria': 'Rehacer el último trazo o acción de capa deshecha',
  'chalk.shortcuts.toggle': 'Tiza · Alternar modo tiza',
  'chalk.shortcuts.chalk': 'Tiza · Elegir tiza',
  'chalk.shortcuts.eraser': 'Tiza · Elegir goma',
  'chalk.shortcuts.undo': 'Tiza · Deshacer trazo',
  'chalk.shortcuts.redo': 'Tiza · Rehacer trazo',
  'chalk.shortcuts.color.white': 'Tiza · Color blanco',
  'chalk.shortcuts.color.yellow': 'Tiza · Color amarillo',
  'chalk.shortcuts.color.pink': 'Tiza · Color rosa',
  'chalk.shortcuts.color.blue': 'Tiza · Color celeste',
  'chalk.shortcuts.color.green': 'Tiza · Color verde',
  'chalk.clear': 'Borrar capa',
  'chalk.clearConfirm': '¿Borrar todos los trazos de la capa activa?',
  'chalk.confirm.clear.title': 'Vaciar capa',
  'chalk.confirm.clear.confirm': 'Sí, vaciar',
  'chalk.confirm.cancel': 'Cancelar',
  'chalk.layers': 'Capas',
  'chalk.layersHint':
    'Cada capa junta sus propios trazos — mostralos, ocultalos o bloquealos por separado sin tocar el resto.',
  'chalk.export': 'Exportar',
  'chalk.layersEmpty': 'Sin capas todavía. El primer trazo crea una.',
  'chalk.layerEmpty': 'Vacía',
  'chalk.strokeCount': '{n} trazos',
  'chalk.addLayer': 'Nueva capa',
  'chalk.layerDefault': 'Capa {n}',
  'chalk.layerName': 'Nombre de la capa',
  'chalk.selectLayer': 'Activar esta capa',
  'chalk.show': 'Mostrar capa',
  'chalk.hide': 'Ocultar capa',
  'chalk.lock': 'Bloquear capa',
  'chalk.unlock': 'Desbloquear capa',
  'chalk.moveUp': 'Mover capa arriba',
  'chalk.moveDown': 'Mover capa abajo',
  'chalk.removeLayer': 'Eliminar capa',
  'chalk.removeConfirm': '¿Eliminar la capa "{name}" y sus trazos?',
  'chalk.confirm.remove.title': 'Eliminar capa',
  'chalk.confirm.remove.confirm': 'Sí, eliminar',

  'lists.tutorial.flow.essentials': 'Listas: lo esencial',
  'lists.tutorial.flow.chalk': 'Herramientas del tablero de tiza',
  'lists.tutorial.flow.folders': 'Organizar en carpetas',

  'lists.tutorial.search.title': 'Buscá dentro de la pizarra',
  'lists.tutorial.search.body':
    'Filtra por título y por el contenido de los ítems a la vez — resalta las coincidencias en cada card.',
  'lists.tutorial.axis.title': 'Cambiá el eje del índice lateral',
  'lists.tutorial.axis.body':
    'A-Z agrupa alfabéticamente; Tags agrupa por etiqueta (con "Sin etiqueta" al final). El rail salta directo al grupo elegido.',
  'lists.tutorial.deleteEntry.title': 'Borrá una lista desde el estante',
  'lists.tutorial.deleteEntry.body':
    'El tacho que aparece al pasar el mouse sobre una card la manda a la papelera (se puede restaurar después).',
  'lists.tutorial.deleteEntry.moreDetail':
    'Pide confirmación antes de moverla — nunca borra directo sin ese paso.',

  'lists.tutorial.chalkIntro.title': 'El tablero de tiza tiene su propia caja de herramientas',
  'lists.tutorial.chalkIntro.body':
    'Si el modo tiza no está activo, prendelo con el botón "Tiza" de la barra antes de seguir — el resto de este recorrido vive adentro de esa barra.',
  'lists.tutorial.chalkDraw.title': 'Elegí tiza y dibujá un trazo',
  'lists.tutorial.chalkDraw.body':
    'Con la tiza seleccionada, clickeá y arrastrá sobre el tablero para trazar una línea con textura de grano.',
  'lists.tutorial.chalkErase.title': 'La goma borra por donde pasa',
  'lists.tutorial.chalkErase.body':
    'Cambia el puntero a modo borrado — arrastrá sobre un trazo existente para eliminarlo por partes.',
  'lists.tutorial.chalkColor.title': 'Elegí uno de los 5 colores de tiza',
  'lists.tutorial.chalkColor.body':
    'Blanca, amarilla, rosa, celeste o verde — el color activo se usa para el próximo trazo.',
  'lists.tutorial.chalkSize.title': 'Elegí el grosor del trazo',
  'lists.tutorial.chalkSize.body': 'Fino, medio o grueso — se aplica al trazo que sigue.',
  'lists.tutorial.chalkUndo.title': 'Deshacer el último trazo o cambio de capa',
  'lists.tutorial.chalkUndo.body':
    'Retrocede una acción a la vez — dibujar, borrar, o cualquier cambio del panel de capas.',
  'lists.tutorial.chalkRedo.title': 'Rehacer lo último deshecho',
  'lists.tutorial.chalkRedo.body': 'El botón espejo de deshacer — vuelve a aplicar la acción.',
  'lists.tutorial.chalkShortcuts.title': 'Atajos de teclado del tablero',
  'lists.tutorial.chalkShortcuts.body':
    'B elige tiza, E elige goma, [ deshace, ] rehace, 1-5 eligen color — todos inertes mientras escribís en un campo de texto. Ctrl+Shift+T alterna el modo tiza (probalo ahora).',
  'lists.tutorial.chalkLayersOpen.title': 'Abrí el panel de capas',
  'lists.tutorial.chalkLayersOpen.body':
    'Cada capa agrupa sus propios trazos — podés mostrarlas, ocultarlas o reordenarlas por separado.',
  'lists.tutorial.chalkLayersAdd.title': 'Sumá una capa nueva',
  'lists.tutorial.chalkLayersAdd.body':
    'El primer trazo que hacés ya crea una capa sola; este botón agrega una capa adicional en blanco.',
  'lists.tutorial.chalkLayersManage.title': 'Cada fila tiene sus propios controles',
  'lists.tutorial.chalkLayersManage.body':
    'Click en el nombre para renombrar, el ojo oculta/muestra, el candado bloquea (evita dibujar encima), las flechas reordenan, y el tacho elimina la capa completa.',
  'lists.tutorial.chalkLayersManage.moreDetail':
    'Bloquear una capa no la oculta — solo impide que un trazo nuevo caiga ahí por accidente mientras dibujás en otra.',
  'lists.tutorial.chalkExport.title': 'Exportá el tablero como imagen',
  'lists.tutorial.chalkExport.body':
    'PNG para compartir como imagen plana, SVG para conservar los trazos como vectores editables.',
  'lists.tutorial.chalkClear.title': 'Limpiar pizarra borra todos los trazos de la capa activa',
  'lists.tutorial.chalkClear.body':
    'Solo afecta la capa seleccionada, no las demás — pide confirmación porque no se puede deshacer con undo una vez cerrada la lista.',
  'lists.tutorial.chalkClear.moreDetail':
    'Si querés vaciar todo el tablero, repetí la acción en cada capa por separado — no hay un "vaciar todas" de un solo click.',

  'lists.tutorial.folders.create.title': 'Creá una carpeta',
  'lists.tutorial.folders.create.body':
    'El ícono de carpeta con "+" crea una subcarpeta dentro de donde estés parado — le ponés nombre y confirmás.',
  'lists.tutorial.folders.open.title': 'Entrá a una carpeta con click',
  'lists.tutorial.folders.open.body':
    'Click en cualquier carpeta del breadcrumb te lleva adentro — las listas de esa carpeta pasan a mostrarse en el estante.',
  'lists.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'lists.tutorial.folders.manage.body':
    'Los tres puntos junto a cada carpeta abren renombrar, mover o borrar.',
  'lists.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'lists.tutorial.folders.navigate.body':
    'El primer ícono del breadcrumb siempre vuelve a la carpeta raíz, sin importar cuán hondo estés.',

  'writings.title': 'Escritos',
  'writings.tutorial.flow.essentials': 'Writings: lo esencial',
  'writings.tutorial.flow.library': 'Explorar la biblioteca',
  'writings.tutorial.create.title': 'Escribí un título y enviá: nace el escrito',
  'writings.tutorial.create.body':
    'Podés dejarlo sin título ("Sin título") y ponerlo después. Al enviar entrás directo al editor.',
  'writings.tutorial.editor.title': 'El editor es full-bleed: solo vos y el texto',
  'writings.tutorial.editor.body':
    'Sin paneles laterales, ancho de lectura cómodo. La barra de arriba tiene el título, la fecha límite opcional, tags, y el estado del guardado.',
  'writings.tutorial.deadline.title': 'Fecha límite opcional, con recordatorio',
  'writings.tutorial.deadline.body':
    'Elegí una fecha límite si este escrito la necesita. Se puede quitar en cualquier momento con la X.',
  'writings.tutorial.deadline.moreDetail':
    'Con fecha límite puesta se habilita un recordatorio (campana, debajo): te avisa en la sección de Recordatorios cuando se acerca.',
  'writings.tutorial.tags.title': 'Etiquetá el escrito para encontrarlo por tema',
  'writings.tutorial.tags.body':
    'Las etiquetas son transversales a toda la app: el mismo tag agrupa notas, tareas y escritos relacionados.',
  'writings.tutorial.autosave.title': 'Autosave cada ~2.5 segundos, sin que hagas nada',
  'writings.tutorial.autosave.body':
    'El indicador de la barra superior pasa de "Sin guardar" a "Guardando..." a "Guardado" solo. Nunca hace falta guardar a mano.',
  'writings.tutorial.focus.title': 'Alt+Shift+F oculta todo lo demás',
  'writings.tutorial.focus.body':
    'Es un atajo global de la app (funciona en cualquier editor): activa el modo foco, que esconde la barra superior y deja solo el texto en pantalla.',
  'writings.tutorial.typewriter.title': 'El editor también tiene modo máquina de escribir',
  'writings.tutorial.typewriter.body':
    'Mantiene la línea activa centrada en pantalla mientras escribís. Es infraestructura compartida del editor, no algo propio de Writings — el mismo botón aparece en Notes y Books.',
  'writings.tutorial.delete.title': 'Borrar manda a la papelera, no destruye',
  'writings.tutorial.delete.body':
    'Pide confirmación y el escrito queda recuperable 30 días en la papelera antes de borrarse en serio.',
  'writings.tutorial.library.open.title': 'La biblioteca reúne todo lo que no estás leyendo ahora',
  'writings.tutorial.library.open.body':
    'Se abre en un modal aparte de "Seguir donde dejaste": ahí vive el resto de tus escritos.',
  'writings.tutorial.library.search.title': 'Buscá por título o contenido',
  'writings.tutorial.library.search.body':
    'Filtra al toque, sin enviar nada. Se combina con las etiquetas de abajo.',
  'writings.tutorial.library.view.title': 'Tres vistas: estantería, mesa o lista',
  'writings.tutorial.library.view.body':
    'Elegí la que te resulte más cómoda para escanear títulos — la app recuerda tu elección.',
  'writings.tutorial.library.group.title': 'Agrupá por carpeta y ordená como quieras',
  'writings.tutorial.library.group.body':
    'Este botón agrupa la lista por carpeta. El selector de al lado cambia el orden dentro de cada grupo.',
  'writings.tutorial.library.group.moreDetail':
    'Ordenar por "Editado recientemente", título o cantidad de palabras — el select vive junto al buscador.',
  'writings.tutorial.library.close.title': 'Escape cierra la biblioteca',
  'writings.tutorial.library.close.body':
    'También podés usar la X de arriba o click afuera del modal.',
  'writings.new': 'Nuevo escrito',
  'writings.untitledTitle': 'Sin título',
  'writings.empty': 'Sin escritos todavía. Empezá con "Nuevo escrito".',
  'writings.placeholderTitle': 'Título...',
  'writings.placeholderBody': 'Escribí lo que tengas en mente...',
  'writings.deadline.label': 'Plazo',
  'writings.deadline.remove': 'Quitar plazo',
  'writings.reminder.toggleLabel': 'Recordarme este escrito',
  'writings.reminder.toggleHint':
    'Crea un recordatorio automático que se acerca a vos a medida que se acerca el plazo.',
  'writings.reminder.requiresDeadline': 'Definí un plazo para activar el recordatorio.',
  'writings.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'writings.delete': 'Eliminar',
  'writings.confirm.delete.title': 'Mover escrito a la papelera',
  'writings.confirm.delete.confirm': 'Sí, mover',
  'writings.confirm.cancel': 'Cancelar',
  'writings.status.saved': 'Guardado',
  'writings.status.saving': 'Guardando...',
  'writings.status.unsaved': 'Sin guardar',
  'writings.selectOne': 'Elegí un escrito o creá uno nuevo.',
  'writings.lock.foreign.title': 'Este escrito está abierto en otra pestaña',
  'writings.lock.foreign.message':
    'Para evitar pisar cambios, este escrito está en modo lectura. Podés tomar control para empezar a editar acá.',
  'writings.lock.foreign.readonly': 'Abrir solo lectura',
  'writings.lock.foreign.takeover': 'Tomar control',
  'writings.lock.evicted.title': 'Otra ventana tomó el control',
  'writings.lock.evicted.message':
    'Otra pestaña empezó a editar este escrito. Tu vista quedó en modo lectura.',
  'writings.lock.evicted.dismiss': 'Entendido',

  'writings.shelf.searchPlaceholder': 'Buscar en escritos...',
  'writings.shelf.searchAria': 'Buscar escritos',
  'writings.shelf.searchClear': 'Limpiar búsqueda',
  'writings.shelf.filtersClear': 'Quitar filtros',
  'writings.shelf.tagsLabel': 'Filtrar por etiquetas',
  'writings.shelf.noMatch': 'Ningún escrito coincide con el filtro.',
  'writings.shelf.newPlaceholder': 'Nuevo escrito. Escribí el título y enter',
  'writings.shelf.newAria': 'Crear nuevo escrito',
  'writings.shelf.newSubmit': 'Crear escrito',
  'writings.shelf.emptyHeadline': 'Tu biblioteca de borrador',
  'writings.shelf.emptyHint': 'Escribí el título de tu primer escrito y enter.',
  'writings.shelf.openAria': 'Abrir escrito {title}',
  'writings.shelf.deleteAria': 'Eliminar escrito {title}',
  'writings.shelf.cardEmpty': 'Sin contenido todavía. Abrilo para empezar.',
  'writings.shelf.sortLabel': 'Ordenar por',
  'writings.shelf.sort.updated': 'Editado recientemente',
  'writings.shelf.sort.title': 'Título',
  'writings.shelf.sort.wordCount': 'Cantidad de palabras',
  'writings.shelf.words': '{n} palabras',
  'writings.shelf.wordsOne': '1 palabra',
  'writings.shelf.wordsZero': 'Sin palabras',
  'writings.shelf.continue.title': 'Seguir donde dejaste',
  'writings.shelf.continue.cta': 'Seguir escribiendo',
  'writings.shelf.continue.othersTitle': 'El resto de tu biblioteca',
  'writings.shelf.library.open': 'Ver toda la biblioteca ({n})',
  'writings.shelf.library.title': 'Tu biblioteca',
  'writings.shelf.library.close': 'Cerrar biblioteca',
  'writings.shelf.view.label': 'Vista',
  'writings.shelf.view.shelf': 'Estantería',
  'writings.shelf.view.table': 'Mesa',
  'writings.shelf.view.list': 'Lista',
  'writings.shelf.group.toggle': 'Agrupar por carpeta',
  'writings.shelf.group.untitled': 'Sin carpeta',
  'writings.editor.back': 'Volver a escritos',
  'writings.editor.backAria': 'Volver a la biblioteca',
  'writings.editedAgo.justNow': 'recién',
  'writings.editedAgo.minutes': 'hace {n} min',
  'writings.editedAgo.hours': 'hace {n} h',
  'writings.editedAgo.days': 'hace {n} d',
  'writings.editedAgo.months': 'hace {n} meses',
  'writings.editedAgo.years': 'hace {n} años',

  'books.title': 'Libros',
  'books.new': 'Nuevo libro',
  'books.untitledTitle': 'Sin título',
  'books.empty': 'Sin libros todavía. Empezá con "Nuevo libro".',
  'books.shelf.filter': 'Buscar libro...',
  'books.shelf.empty': 'La estantería está vacía.',
  'books.shelf.emptyCta': 'Crear el primer libro',
  'books.shelf.filterNoMatch': 'Ningún libro coincide.',
  'books.shelf.tooltip': '{title} · {chapters} · ~{words} palabras · {ago}',
  'books.shelf.toggleGrid': 'Vista de estantería',
  'books.shelf.toggleList': 'Vista de lista',
  'books.shelf.toggleTree': 'Vista de árbol',
  'books.shelf.unshelved': 'Sin estante',
  'books.shelf.emptyShelfHint': 'Arrastrá un libro acá para llenar este estante.',
  'books.shelf.densityCompact': 'Vista compacta',
  'books.shelf.densityNormal': 'Vista normal',
  'books.shelf.clearFilter': 'Limpiar búsqueda',
  'books.catalog.indexLabel': 'Índice',
  'books.catalog.indexBookTitle': 'ÍNDICE',
  'books.catalog.indexBookSubtitle': 'Catálogo',
  'books.catalog.openIndex': 'Abrir el catálogo de la biblioteca',
  'books.catalog.title': 'Catálogo de la biblioteca',
  'books.catalog.filter': 'Buscar en el catálogo...',
  'books.catalog.close': 'Cerrar catálogo',
  'books.catalog.shelves': 'Estantes',
  'books.catalog.books': 'Libros',
  'books.catalog.allShelves': 'Todos los estantes',
  'books.catalog.empty': 'No hay libros para mostrar.',
  'books.catalog.bookCount': '{count} libros',
  'books.catalog.totalBooks': '{count} libros · biblioteca completa',
  'books.catalog.chapters': '{count} cap.',
  'books.catalog.pin': 'Anclar estante al tope',
  'books.catalog.unpin': 'Desanclar estante',
  'books.desk.chaptersTitle': 'Capítulos',
  'books.desk.addChapter': 'Agregar capítulo',
  'books.desk.emptyChapters': 'Este libro no tiene capítulos todavía.',
  'books.desk.previewMissing': '(sin contenido)',
  'books.reader.crumbBook': 'Libro',
  'books.reader.previous': 'Capítulo anterior',
  'books.reader.next': 'Capítulo siguiente',
  'books.reader.indexOpen': 'Abrir índice de capítulos',
  'books.reader.indexClose': 'Cerrar índice',
  'books.reader.indexTitle': 'Índice del libro',
  'books.reader.notFound': 'Capítulo no encontrado.',
  'books.reader.backToDesk': 'Volver al libro',
  'books.reader.metaTitle': 'Libro',
  'books.reader.statChapters': 'Capítulos',
  'books.reader.statWords': 'Palabras',
  'books.reader.statReading': 'Lectura',
  'books.reader.progressTitle': 'Progreso',
  'books.reader.progressLabel': 'Capítulo {current} de {total}',
  'books.reader.chapterTitle': 'Capítulo actual',
  'books.reader.notesTitle': 'Notas',
  'books.reader.notesPlaceholder':
    'Sin notas todavía. Próximamente vas a poder anotar mientras leés.',
  'books.tutorial.flow.essentials': 'Books: lo esencial',
  'books.tutorial.flow.folders': 'Organizar en carpetas',
  'books.tutorial.flow.chapterIndex': 'Editar el índice de capítulos',
  'books.tutorial.flow.editorAdvanced': 'Formato del editor',
  'books.tutorial.flow.collab': 'Comentarios y propuestas',
  'books.tutorial.flow.tts': 'Lectura en voz alta',
  'books.tutorial.upload.title': 'Subís un libro arrastrándolo o con "Nuevo libro"',
  'books.tutorial.upload.body':
    'Arrastralo directo a la estantería, o probá el botón "Nuevo libro" de arriba. Aparece como lomo + portada en el estante actual.',
  'books.tutorial.organize.title': 'Arrastrá un lomo para moverlo de estante',
  'books.tutorial.organize.body':
    'Tomá cualquier libro del estante y soltalo en otro — así los organizás por tema (Filosofía, Pendientes, lo que quieras).',
  'books.tutorial.density.title': 'Este toggle ajusta cuántos libros ves por fila',
  'books.tutorial.density.body':
    'Probalo: alterná entre vista normal y compacta para ver más o menos libros por fila sin scrollear tanto.',
  'books.tutorial.density.moreDetail':
    'Al lado también tenés el buscador (filtra por título al tipear) y el toggle grid↔lista, que cambia el estante por una tabla compacta.',
  'books.tutorial.catalog.title': 'Este volumen abre el catálogo completo',
  'books.tutorial.catalog.body':
    'A diferencia del estante (que sólo muestra la carpeta actual), el catálogo lista todos tus libros de todos los estantes para saltar a cualquiera sin navegar carpeta por carpeta.',
  'books.tutorial.open.title': 'Click en el lomo abre el lector',
  'books.tutorial.open.body': 'Cualquier libro del estante se abre con un flip 3D real al tocarlo.',
  'books.tutorial.open.moreDetail':
    'Ya adentro, el botón de flip (↻) da vuelta la tapa y muestra sinopsis + biografía del autor; si dejaste un marcador puesto, una cinta al costado te lleva directo ahí. El menú "⋯" de la barra superior elimina, duplica o exporta el libro a Markdown.',
  'books.tutorial.readerPaging.title': 'PageDown pasa página',
  'books.tutorial.readerPaging.body':
    'Probalo: PageDown avanza, PageUp retrocede — sin tocar el mouse.',
  'books.tutorial.readerChapterNav.title': 'Alt+→ salta al siguiente capítulo',
  'books.tutorial.readerChapterNav.body': 'Probalo: Alt+→ avanza de capítulo, Alt+← retrocede.',
  'books.tutorial.readerFocus.title': 'Ctrl+. activa el modo foco',
  'books.tutorial.readerFocus.body':
    'Probalo: esconde todo lo que no sea el texto — mismo atajo para volver.',
  'books.tutorial.readerToc.title': 'Este ícono abre el índice de capítulos',
  'books.tutorial.readerToc.body':
    "Probalo: también se abre con Ctrl+' desde cualquier lado del lector.",
  'books.tutorial.readerDraw.title': 'Modo dibujo',
  'books.tutorial.readerDraw.body':
    'Dibujá a mano alzada sobre la página, con grosor y color propios — convive con el texto, no lo reemplaza.',
  'books.tutorial.folders.create.title': 'Creá una carpeta',
  'books.tutorial.folders.create.body':
    'Agrupá libros por tema o proyecto. El breadcrumb te muestra dónde estás parado dentro del árbol.',
  'books.tutorial.folders.drop.title': 'Soltá un libro sobre una subcarpeta para moverlo ahí',
  'books.tutorial.folders.drop.body':
    'Arrastrá cualquier libro del estante y soltalo sobre una de las carpetas hijas del breadcrumb — se mueve directo, sin tener que abrir esa carpeta primero.',
  'books.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'books.tutorial.folders.manage.body':
    'Abrí este menú sobre cualquier subcarpeta para renombrarla, moverla dentro de otra, o eliminarla.',
  'books.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'books.tutorial.folders.navigate.body':
    'Click en "Raíz" o en cualquier carpeta intermedia del breadcrumb salta directo a ese nivel, sin ir carpeta por carpeta.',
  'books.tutorial.chapterIndex.add.title': 'Este botón agrega un capítulo nuevo',
  'books.tutorial.chapterIndex.add.body':
    'Suma un capítulo en blanco al final del índice y te lleva directo a escribirlo.',
  'books.tutorial.chapterIndex.reorder.title': 'Las flechas ↑↓ reordenan capítulos',
  'books.tutorial.chapterIndex.reorder.body':
    'Subí o bajá un capítulo en el orden del libro — cambia dónde aparece en el índice y en la navegación del lector.',
  'books.tutorial.chapterIndex.delete.title': 'La ✕ elimina un capítulo',
  'books.tutorial.chapterIndex.delete.body':
    'Pide confirmación antes de borrar — el capítulo completo, con todo su texto, se pierde.',
  'books.tutorial.editorAdvanced.format.title': 'Negrita e itálica dan énfasis al texto',
  'books.tutorial.editorAdvanced.format.body': 'Seleccioná texto y probá el botón de negrita.',
  'books.tutorial.editorAdvanced.format.moreDetail':
    'Al lado, el botón de itálica hace lo mismo con cursiva.',
  'books.tutorial.editorAdvanced.heading.title': 'Los headings estructuran el capítulo',
  'books.tutorial.editorAdvanced.heading.body': 'Probá convertir una línea en heading de nivel 2.',
  'books.tutorial.editorAdvanced.heading.moreDetail':
    'Los botones vecinos dan heading de nivel 3 y 4, para subsecciones más chicas.',
  'books.tutorial.editorAdvanced.citation.title': 'Este botón marca una cita',
  'books.tutorial.editorAdvanced.citation.body':
    'Da formato de bloque de cita al párrafo seleccionado.',
  'books.tutorial.editorAdvanced.list.title': 'Este botón arma una lista con viñetas',
  'books.tutorial.editorAdvanced.list.body': 'Convierte la selección en una lista con viñetas.',
  'books.tutorial.editorAdvanced.list.moreDetail':
    'El botón de al lado hace lo mismo pero numerada.',
  'books.tutorial.editorAdvanced.sceneBreak.title': 'Este botón inserta un separador de escena',
  'books.tutorial.editorAdvanced.sceneBreak.body':
    'Marca un corte visual entre escenas dentro del mismo capítulo, sin crear un capítulo nuevo.',
  'books.tutorial.editorAdvanced.image.title': 'Este botón inserta una imagen de tu galería',
  'books.tutorial.editorAdvanced.image.body':
    'Abre el selector de imágenes ya subidas a tu galería para insertarlas en el texto.',
  'books.tutorial.editorAdvanced.typewriter.title': 'El modo typewriter centra la línea activa',
  'books.tutorial.editorAdvanced.typewriter.body':
    'Mantiene la línea donde estás escribiendo siempre a media pantalla, como una máquina de escribir.',
  'books.tutorial.editorAdvanced.stats.title': 'Este ícono abre las estadísticas de escritura',
  'books.tutorial.editorAdvanced.stats.body':
    'Muestra palabras y tiempo de lectura del capítulo, del libro entero, y tu total acumulado.',
  'books.tutorial.collab.comment.title': 'Alt+C comenta la selección',
  'books.tutorial.collab.comment.body':
    'Seleccioná texto y probá Alt+C — deja un comentario anclado a esa selección, sin modificar el texto.',
  'books.tutorial.collab.propose.title': 'Alt+P propone un cambio',
  'books.tutorial.collab.propose.body':
    'Seleccioná texto y probá Alt+P — abre un borrador de reemplazo que podés aceptar o descartar después, a diferencia del comentario que no toca el texto.',
  'books.tutorial.tts.toggle.title': 'Ctrl+Alt+R lee el capítulo en voz alta',
  'books.tutorial.tts.toggle.body':
    'Arranca la lectura en voz alta desde donde estás. El mismo atajo pausa y reanuda.',
  'books.tutorial.tts.controls.title': 'Estos controles ajustan la lectura en voz alta',
  'books.tutorial.tts.controls.body': 'Abrí el panel de configuración de la lectura.',
  'books.tutorial.tts.controls.moreDetail':
    'Ahí elegís voz y velocidad; al lado, el botón ✕ corta la lectura por completo.',
  'books.tutorial.tts.bookmark.title': 'Pasá el mouse sobre un párrafo para marcarlo',
  'books.tutorial.tts.bookmark.body':
    'Aparece un pin — marcalo como tu página guardada. La próxima vez que abras el libro, la cinta del marcador te lleva directo ahí.',
  'books.tutorial.tts.export.title': 'Esta flecha exporta el capítulo a Markdown',
  'books.tutorial.tts.export.body':
    'Descarga el capítulo actual como archivo .md, con las imágenes resueltas.',
  'books.shortcuts.prevChapter': 'Libros · Capítulo anterior',
  'books.shortcuts.nextChapter': 'Libros · Capítulo siguiente',
  'books.shortcuts.toggleIndex': 'Libros · Mostrar/ocultar índice de capítulos',
  'books.shortcuts.prevPage': 'Libros · Página anterior',
  'books.shortcuts.nextPage': 'Libros · Página siguiente',
  'books.placeholderTitle': 'Título del libro...',
  'books.deleteConfirm': '¿Mover "{title}" y todos sus capítulos a la papelera?',
  'books.delete': 'Eliminar libro',
  'books.status.saved': 'Guardado',
  'books.status.saving': 'Guardando...',
  'books.status.unsaved': 'Sin guardar',
  'books.selectOne': 'Elegí un libro o creá uno nuevo.',
  'books.chapters.title': 'Capítulos',
  'books.chapters.new': 'Nuevo capítulo',
  'books.chapters.empty': 'Sin capítulos. Agregá el primero.',
  'books.chapters.untitled': 'Sin título',
  'books.chapters.placeholderTitle': 'Título del capítulo...',
  'books.chapters.placeholderBody': 'Escribí el capítulo...',
  'books.chapters.selectOne': 'Elegí un capítulo o agregá uno nuevo.',
  'books.chapters.moveUp': 'Subir',
  'books.chapters.moveDown': 'Bajar',
  'books.chapters.delete': 'Eliminar',
  'books.chapters.deleteConfirm':
    '¿Eliminar el capítulo "{title}"? Esta acción no va a la papelera y es irreversible.',
  'books.chapters.imagePick': 'Subir imagen del capítulo',
  'books.chapters.imageRemove': 'Quitar imagen del capítulo',
  'books.chapters.countOne': '1 capítulo',
  'books.chapters.countMany': '{count} capítulos',
  'books.chapters.filterPlaceholder': 'Buscar capítulo...',
  'books.chapters.filterNoMatch': 'Ningún capítulo coincide.',
  'books.chapters.collapse': 'Plegar capítulos',
  'books.chapters.expand': 'Mostrar capítulos',
  'books.chapters.dragHandle': 'Arrastrar para reordenar',
  'books.chapters.wordsShort': '{count} pal',
  'books.chapters.wordsLong': '{count} palabras',
  'books.bookStats': '{chapters} · ~{words} palabras · editado {ago}',
  'books.bookStats.zero': 'Sin contenido todavía',
  'books.editedAgo.justNow': 'recién',
  'books.editedAgo.minutes': 'hace {n} min',
  'books.editedAgo.hours': 'hace {n} h',
  'books.editedAgo.days': 'hace {n} d',
  'books.editedAgo.months': 'hace {n} meses',
  'books.editedAgo.years': 'hace {n} años',
  'books.breadcrumb.root': 'Libros',
  'books.menu.delete': 'Mover a papelera',
  'books.menu.duplicate': 'Duplicar libro',
  'books.menu.exportMd': 'Exportar a Markdown',
  'books.reader.exportChapter': 'Exportar capítulo a Markdown',
  'books.editor.toggleFocus': 'Entrar en modo foco',
  'books.editor.exitFocus': 'Salir de modo foco',
  'books.editor.focusLabel': 'Foco',
  'books.editor.footerWords': '{n} palabras',
  'books.editor.footerChars': '{n} caracteres',
  'books.editor.footerReading': '{n} min de lectura',
  'books.editor.footerReadingZero': 'Lectura corta',
  'books.editor.pageTurnPrev': 'Página anterior',
  'books.editor.pageTurnNext': 'Página siguiente',
  'books.editor.pageCounter': 'Páginas {left}-{right} de {total}',
  'books.editor.kbdHint': 'PgUp/PgDn · Alt+←→',
  'books.editor.editTitle': 'Editar título del capítulo',
  'books.editor.newChapter': 'Nuevo capítulo',
  'books.editor.draw.toggle': 'Modo dibujo',
  'books.editor.draw.toggleAria': 'Activar o desactivar dibujo a mano alzada en la página',
  'books.editor.comment': 'Comentar',
  'books.editor.propose': 'Proponer cambio',
  'books.editor.selectTextHint': 'Seleccioná texto para comentar o proponer un cambio',
  'books.index.title': 'Índice',
  'books.index.empty': 'Este libro todavía no tiene capítulos.',
  'books.index.pagesOne': 'pag. {page} ({count} p.)',
  'books.index.pagesRange': 'pag. {start} – {end} ({count} p.)',
  'books.index.pagesOneEstimated': 'pag. {page} (~{count} p.)',
  'books.index.pagesRangeEstimated': 'pag. {start} – {end} (~{count} p.)',
  'books.index.pageOf': 'Página {page} de {total}',
  'books.open.subtitlePlaceholder': 'Subtítulo (opcional)…',
  'books.open.backTitle': 'Reverso',
  'books.open.backPlaceholder': 'Escribí una contratapa: sinopsis, dedicatoria, notas finales…',
  'books.open.coverLabel': 'Portada',
  'books.open.indexLabel': 'Índice',
  'books.open.backLabel': 'Reverso',
  'books.open.prevSpread': 'Página anterior',
  'books.open.nextSpread': 'Página siguiente',
  'books.open.spreadOf': '{current} / {total}',
  'books.open.openBook': 'Abrir libro',
  'books.open.closeBook': 'Cerrar libro',
  'books.open.flipToBack': 'Ver contratapa',
  'books.open.flipToFront': 'Ver portada',
  'books.open.goToBookmark': 'Ir al marcador',
  'books.open.synopsisLabel': 'Sinopsis',
  'books.open.synopsisPlaceholder': 'Escribí una sinopsis…',
  'books.open.authorLabel': 'Autor',
  'books.open.authorEmptyHint': 'Agregá tu biografía de autor en Ajustes',
  'books.open.coverPick': 'Subir foto de portada',
  'books.open.coverRemove': 'Volver a la portada procedural',
  'books.open.backPick': 'Subir foto de contratapa',
  'books.open.backRemove': 'Volver a la contratapa procedural',
  'books.shortcuts.newChapter': 'Libros · Nuevo capítulo',
  'books.shortcuts.moveChapterUp': 'Libros · Subir capítulo',
  'books.shortcuts.moveChapterDown': 'Libros · Bajar capítulo',
  'books.shortcuts.toggleChapterList': 'Libros · Mostrar/ocultar lista de capítulos',
  'books.shortcuts.toggleFocus': 'Libros · Modo foco',
  'books.shortcuts.toggleTts': 'Libros · Leer en voz alta',
  'books.confirm.deleteBook.title': 'Mover libro a la papelera',
  'books.confirm.deleteChapter.title': 'Eliminar capítulo',
  'books.confirm.cancel': 'Cancelar',
  'books.confirm.deleteBook.confirm': 'Sí, mover',
  'books.confirm.deleteChapter.confirm': 'Sí, eliminar',
  'books.lock.foreign.title': 'Este libro está abierto en otra pestaña',
  'books.lock.foreign.message':
    'Para evitar pisar cambios, este libro está en modo lectura. Podés tomar control para empezar a editar acá.',
  'books.lock.foreign.readonly': 'Abrir solo lectura',
  'books.lock.foreign.takeover': 'Tomar control',
  'books.lock.evicted.title': 'Otra ventana tomó el control',
  'books.lock.evicted.message':
    'Otra pestaña empezó a editar este libro. Tu vista quedó en modo lectura.',
  'books.lock.evicted.dismiss': 'Entendido',

  'books.tts.play': 'Leer en voz alta',
  'books.tts.pause': 'Pausar lectura',
  'books.tts.stop': 'Detener lectura',
  'books.tts.settings': 'Ajustes de lectura',
  'books.tts.rate': 'Velocidad',
  'books.tts.voice': 'Voz',
  'books.tts.voiceDefault': 'Voz del sistema',

  'images.title': 'Imágenes',
  'images.breadcrumb.root': 'Galerías',
  'images.new': 'Nueva galería',
  'images.untitledTitle': 'Sin título',
  'images.empty': 'Sin galerías todavía. Empezá con "Nueva galería".',
  'images.placeholderTitle': 'Nombre de la galería...',
  'images.deleteConfirm': '¿Mover "{title}" y todas sus imágenes a la papelera?',
  'images.delete': 'Eliminar galería',
  'images.confirm.deleteGallery.title': 'Mover galería a la papelera',
  'images.confirm.deleteGallery.confirm': 'Sí, mover',
  'images.confirm.cancel': 'Cancelar',
  'images.status.saved': 'Guardado',
  'images.status.saving': 'Guardando...',
  'images.status.unsaved': 'Sin guardar',
  'images.selectOne': 'Elegí una galería o creá una nueva.',
  'images.images.title': 'Imágenes',
  'images.images.add': 'Agregar imágenes',
  'images.images.empty': 'Sin imágenes. Agregá la primera.',
  'images.images.dropHint': 'Arrastrá imágenes acá, pegá con Ctrl+V o usá "Agregar imágenes".',
  'images.images.deleteConfirm': '¿Eliminar la imagen "{name}"? No se manda a papelera.',
  'images.confirm.deleteImage.title': 'Eliminar imagen',
  'images.confirm.deleteImage.confirm': 'Sí, eliminar',
  'images.images.delete': 'Eliminar',
  'images.lock.foreign.title': 'Esta galería está abierta en otra pestaña',
  'images.lock.foreign.message':
    'Para evitar pisar cambios, esta galería está en modo lectura. Podés tomar control para empezar a editar acá.',
  'images.lock.foreign.readonly': 'Abrir solo lectura',
  'images.lock.foreign.takeover': 'Tomar control',
  'images.lock.evicted.title': 'Otra ventana tomó el control',
  'images.lock.evicted.message':
    'Otra pestaña empezó a editar esta galería. Tu vista quedó en modo lectura.',
  'images.lock.evicted.dismiss': 'Entendido',
  'images.index.search': 'Buscar galería...',
  'images.index.sort.recent': 'Recientes',
  'images.index.sort.title': 'Por nombre',
  'images.index.sort.label': 'Ordenar',
  'images.index.tagFilter.all': 'Todas las etiquetas',
  'images.index.tagFilter.label': 'Filtrar por etiqueta',
  'images.index.noMatch': 'Ninguna galería coincide con la búsqueda.',
  'images.index.newCard': 'Nueva galería',
  'images.index.coverCount.one': '1 foto',
  'images.index.coverCount.many': '{count} fotos',
  'images.index.coverCount.empty': 'vacía',
  'images.editedAgo.justNow': 'recién',
  'images.editedAgo.minutes': 'hace {n} min',
  'images.editedAgo.hours': 'hace {n} h',
  'images.editedAgo.days': 'hace {n} d',
  'images.editedAgo.months': 'hace {n} meses',
  'images.editedAgo.years': 'hace {n} años',
  'images.tutorial.create.title': '"Nueva galería" te da una sala',
  'images.tutorial.create.body':
    'Cada galería es una sala nueva en el plano del museo, lista para colgar imágenes.',
  'images.tutorial.create.moreDetail':
    'Desde el plano también buscás por título, ordenás por reciente o alfabético, filtrás por tag, y organizás en subcarpetas — todo arriba del todo, junto al buscador.',
  'images.tutorial.upload.title': 'Adentro, arrastrás o pegás las imágenes',
  'images.tutorial.upload.body':
    'Soltá archivos acá o pegá con Ctrl+V — se cuelgan solas en la pared. Si son muchas, la sala se auto-pagina en cuartos.',
  'images.tutorial.upload.moreDetail':
    'El arrastre funciona sobre toda la pared, no solo un punto — soltá varias imágenes juntas y se cuelgan todas. Si preferís el selector de archivos del sistema, el botón "+" abre el mismo diálogo.',
  'images.tutorial.open.title': 'Click en un cuadro lo abre en grande',
  'images.tutorial.open.body':
    'El lightbox muestra la imagen a tamaño completo con su nombre y dimensiones. Escape, o click afuera, lo cierra.',
  'images.tutorial.deleteImage.title': 'El tacho en cada cuadro lo borra',
  'images.tutorial.deleteImage.body': 'Pide confirmación — no hay deshacer.',
  'images.tutorial.navigate.title': 'Click selecciona, doble click entra',
  'images.tutorial.navigate.body':
    'Desde el plano del museo, un click en una sala la previsualiza acá abajo; doble click te mete adentro.',
  'images.tutorial.minimap.title': 'El mini-mapa salta entre cuartos',
  'images.tutorial.minimap.body':
    'Cuando la sala tiene varios cuartos (se auto-pagina al subir muchas imágenes), el mini-mapa del pie te lleva directo a cualquiera, sin scrollear toda la pared.',
  'images.tutorial.minimap.moreDetail':
    'El botón "Recorrer" del plano del museo te trae directo a la sala activa. Cuando hay más de un cuarto, "← Cuarto anterior" y "Cuarto siguiente →" al pie de la pared hacen lo mismo que el mini-mapa, un cuarto a la vez.',
  'images.tutorial.deleteGallery.title': 'El menú "⋯" borra la galería entera',
  'images.tutorial.deleteGallery.body':
    'Elegí "Eliminar" ahí adentro — pide confirmación porque se lleva todas las imágenes de la sala.',
  'images.tutorial.deleteGallery.moreDetail':
    'El título y las etiquetas de la galería (arriba, junto al menú) también se editan desde acá — no hace falta entrar a ningún otro lado.',
  'images.museum.planLabel': 'Planta del museo',
  'images.museum.activeSala': 'Sala activa',
  'images.museum.cuarto': 'Cuarto {n} de {total}',
  'images.museum.walk': 'Recorrer',
  'images.museum.nextCuarto': 'Cuarto siguiente →',
  'images.museum.prevCuarto': '← Cuarto anterior',
  'images.museum.frameOfTotal': 'Obra {n} de {total}',
  'images.museum.emptyRoom': 'Esta sala todavía no tiene obras.',
  'images.museum.backToPlan': '◂ Planta',
  'images.museum.view3d': 'Sala 3D',
  'images.museum.viewList': 'Vista lista',
  'images.museum.enter3d':
    'Click para mirar alrededor · WASD para caminar · Escape para soltar el mouse',
  'images.museum.exit3d': 'Escape para soltar el mouse',
  'images.museum.loading3d': 'Cargando la sala…',
  'images.museum.frameHover': 'Ver "{name}"',
  'images.museum.deleteHint': ' · Supr borra',

  'files.title': 'Archivos',
  'files.new': 'Nueva colección',
  'files.untitledTitle': 'Sin título',
  'files.empty': 'Sin colecciones de archivos todavía. Empezá con "Nueva colección".',
  'files.placeholderTitle': 'Nombre de la colección...',
  'files.deleteConfirm': '¿Mover "{title}" y todos sus archivos a la papelera?',
  'files.delete': 'Eliminar colección',
  'files.confirm.deleteCollection.title': 'Mover colección a la papelera',
  'files.confirm.deleteCollection.confirm': 'Sí, mover',
  'files.confirm.cancel': 'Cancelar',
  'files.status.saved': 'Guardado',
  'files.status.saving': 'Guardando...',
  'files.status.unsaved': 'Sin guardar',
  'files.selectOne': 'Elegí una colección o creá una nueva.',
  'files.backToIndex': 'Volver a archivos',
  'files.wall.itemOne': 'archivo',
  'files.wall.itemMany': 'archivos',
  'files.wall.openAria': 'Abrir casillero {n} — {title}',
  'files.wall.empty': 'Aún no hay colecciones. Empezá con "Nueva colección".',
  'files.wall.newCollection': 'Nueva colección',
  'files.wall.lockerNumber': 'Casillero {n}',
  'files.wall.closeAria': 'Cerrar casillero',
  'files.items.title': 'Archivos',
  'files.items.add': 'Agregar archivos',
  'files.items.empty': 'Sin archivos. Agregá el primero.',
  'files.items.dropHint': 'Arrastrá archivos acá o usá "Agregar archivos".',
  'files.items.deleteConfirm': '¿Eliminar el archivo "{name}"? No se manda a papelera.',
  'files.items.freeModeOn': 'Fijar en el corcho',
  'files.items.freeModeOff': 'Volver a la grilla',
  'files.confirm.deleteItem.title': 'Eliminar archivo',
  'files.confirm.deleteItem.confirm': 'Sí, eliminar',
  'files.tutorial.upload.title': '"Nueva colección" te da un casillero',
  'files.tutorial.upload.body':
    'Cada colección de archivos ocupa un casillero numerado en la pared. Después le agregás los archivos sueltos que quieras.',
  'files.tutorial.open.title': 'Click en un casillero lo abre',
  'files.tutorial.open.body':
    'Se abre inline si hay pocas colecciones, o en overlay si hay muchas. Ahí arrastrás archivos nuevos o usás "Agregar archivos".',
  'files.tutorial.flow.essentials': 'Files: lo esencial',
  'files.tutorial.flow.folders': 'Organizar en subcarpetas',
  'files.tutorial.tags.title': 'El primer tag pinta el frente del casillero',
  'files.tutorial.tags.body':
    'Con el casillero abierto, agregale un tag desde la barra superior. El color del primer tag queda pintado en el frente, para identificarlo de un vistazo en la pared.',
  'files.tutorial.reorder.title': 'Arrastrá para subir o reordenar',
  'files.tutorial.reorder.body':
    'Soltá archivos sueltos sobre el tablero para subirlos, o arrastrá un archivo ya subido sobre otro para reordenarlos.',
  'files.tutorial.renameItem.title': 'El lápiz renombra un archivo',
  'files.tutorial.renameItem.body':
    'Cada archivo tiene su propio nombre editable, distinto del nombre original que trajiste del disco.',
  'files.tutorial.editTitle.title': 'El nombre de la colección se edita directo',
  'files.tutorial.editTitle.body':
    'Click en el título del casillero y escribí el nombre nuevo — se guarda solo.',
  'files.tutorial.deleteCollection.title': 'Los tres puntos borran la colección',
  'files.tutorial.deleteCollection.body':
    'Abrí el menú "⋯" junto al título y elegí "Eliminar colección" — manda todo a la papelera, con confirmación antes de borrar.',
  'files.tutorial.download.title': 'Cada archivo se descarga por separado',
  'files.tutorial.download.body':
    'Adentro del casillero, cada archivo tiene su propio botón de descarga — no hace falta bajar la colección entera.',
  'files.tutorial.folders.create.title': 'Creá una subcarpeta',
  'files.tutorial.folders.create.body':
    'El ícono de carpeta con "+" crea una subcarpeta dentro de donde estés parado — le ponés nombre y confirmás.',
  'files.tutorial.folders.open.title': 'Entrá a una subcarpeta con click',
  'files.tutorial.folders.open.body':
    'Click en cualquier subcarpeta del breadcrumb te lleva adentro — las colecciones de esa carpeta pasan a mostrarse en la pared.',
  'files.tutorial.folders.manage.title': 'Renombrá, moví o borrá una subcarpeta',
  'files.tutorial.folders.manage.body':
    'Los tres puntos junto a cada subcarpeta abren renombrar, mover o borrar.',
  'files.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'files.tutorial.folders.navigate.body':
    'El primer ícono del breadcrumb siempre vuelve a la carpeta raíz, sin importar cuán hondo estés.',
  'files.items.moveUp': 'Subir',
  'files.items.moveDown': 'Bajar',
  'files.items.delete': 'Eliminar',
  'files.items.rename': 'Renombrar',
  'files.items.renamePlaceholder': 'Nombre del archivo',
  'files.items.renameSave': 'Guardar nombre',
  'files.items.renameCancel': 'Cancelar',
  'files.lock.foreign.title': 'Esta colección está abierta en otra pestaña',
  'files.lock.foreign.message':
    'Para evitar pisar cambios, esta colección está en modo lectura. Podés tomar control para empezar a editar acá.',
  'files.lock.foreign.readonly': 'Abrir solo lectura',
  'files.lock.foreign.takeover': 'Tomar control',
  'files.lock.evicted.title': 'Otra ventana tomó el control',
  'files.lock.evicted.message':
    'Otra pestaña empezó a editar esta colección. Tu vista quedó en modo lectura.',
  'files.lock.evicted.dismiss': 'Entendido',

  'folders.newIn': 'Carpeta en {kind}',
  'folders.createPrompt': 'Nombre de la carpeta:',
  'folders.actionPrompt': '¿Qué querés hacer con esta carpeta?',
  'folders.rename': 'Renombrar',
  'folders.move': 'Mover',
  'folders.delete': 'Eliminar',
  'folders.renamePrompt': 'Nuevo nombre:',
  'folders.movePrompt': 'Nueva carpeta padre (ruta relativa; vacío = raíz):',
  'folders.deleteConfirm': '¿Eliminar la carpeta "{path}" y mover todo su contenido a la papelera?',
  'folders.entityMovePrompt': 'Mover a carpeta (ruta relativa; vacío = raíz):',
  'folders.root': 'Raíz',
  'folders.addSubfolder': 'Nueva subcarpeta',
  'folders.breadcrumbLabel': 'Ruta de carpetas',
  'folders.actions': 'Acciones de carpeta',

  'trash.title': 'Papelera',
  'trash.empty': 'Vaciar papelera',
  'trash.tutorial.appears.title': 'Borrar algo lo trae acá, no lo destruye',
  'trash.tutorial.appears.body':
    'Notas, tareas, libros, lo que sea que borres aparece acá con preview de su contenido real. Nada se pierde del disco todavía.',
  'trash.tutorial.search.title': 'Buscá por nombre cuando hay mucho acumulado',
  'trash.tutorial.search.body':
    'Probalo: escribí acá arriba, o filtrá por tipo de entidad con los chips que aparecen debajo (notas, tareas, etc).',
  'trash.tutorial.filter.title': 'Los chips filtran por tipo de entidad',
  'trash.tutorial.filter.body':
    'Cada chip muestra cuántas hay de ese tipo — clickealo para ver solo esas, o "Todo" para volver a la lista completa.',
  'trash.tutorial.view.title': 'El ojo abre un preview de lo que era',
  'trash.tutorial.view.body':
    'Ves el contenido real de la entidad borrada (facts, tags, extracto) antes de decidir si restaurarla o purgarla.',
  'trash.tutorial.view.moreDetail': 'Escape, o click afuera, cierra el modal.',
  'trash.tutorial.restore.title': 'Restaurás, purgás, o esperás 30 días',
  'trash.tutorial.restore.body':
    'Cada card tiene botones para restaurar (vuelve a donde estaba) o purgar (borra en serio, pide confirmación). Si no hacés nada, se purga sola a los 30 días — el countdown se ve en la card. "Vaciar" arriba borra todo de una.',
  'trash.tutorial.purge.title': 'El tacho de una card la borra para siempre',
  'trash.tutorial.purge.body':
    'Pide confirmación — a diferencia de restaurar, esto no tiene vuelta atrás.',
  'trash.tutorial.emptyAll.title': '"Vaciar" purga todo de una',
  'trash.tutorial.emptyAll.body':
    'Igual que el purgado individual pero para toda la papelera — pide confirmación antes de borrar todo en serio.',
  'trash.emptyState': 'La papelera está vacía.',
  'trash.restore': 'Restaurar',
  'trash.purge': 'Borrar',
  'trash.purgeConfirm': '¿Borrar "{title}" definitivamente? Esta acción es irreversible.',
  'trash.confirm.purge.title': 'Borrar definitivamente',
  'trash.confirm.purge.confirm': 'Sí, borrar',
  'trash.confirm.cancel': 'Cancelar',
  'trash.emptyConfirm': '¿Vaciar la papelera? Todo el contenido se borrará definitivamente.',
  'trash.confirm.empty.title': 'Vaciar papelera',
  'trash.confirm.empty.confirm': 'Sí, vaciar',
  'trash.untitledTitle': 'Sin título',
  'trash.kind.note': 'Nota',
  'trash.kind.task': 'Tarea',
  'trash.kind.goal': 'Meta',
  'trash.kind.list': 'Lista',
  'trash.kind.writing': 'Escrito',
  'trash.kind.book': 'Libro',
  'trash.kind.image': 'Galería',
  'trash.kind.file': 'Colección',
  'trash.kind.track': 'Canción',
  'trash.kind.playlist': 'Playlist',
  'trash.preview.loading': 'Cargando previsualización…',
  'trash.preview.unavailable': 'No se pudo leer la previsualización.',
  'trash.preview.noContent': 'Sin contenido visible.',
  'trash.preview.createdAt': 'Creado',
  'trash.preview.updatedAt': 'Modificado',
  'trash.preview.chapters': 'Capítulos',
  'trash.preview.images': 'Imágenes',
  'trash.preview.files': 'Archivos',
  'trash.preview.artist': 'Artista',
  'trash.preview.duration': 'Duración',
  'trash.preview.tracks': 'Canciones',
  'trash.preview.dueAt': 'Vence',
  'trash.preview.dueDates': 'Fechas',
  'trash.preview.deadline': 'Fecha límite',
  'trash.preview.status': 'Estado',
  'trash.preview.status.done': 'Hecho',
  'trash.preview.status.pending': 'Pendiente',
  'trash.preview.status.completed': 'Cumplida',
  'trash.preview.status.open': 'Abierta',
  'trash.filter.all': 'Todos',
  'trash.filter.aria': 'Filtrar por tipo',
  'trash.purgeForever': 'Eliminar para siempre',
  'trash.countdown.daysLeft': 'Se purga en {n} d',
  'trash.countdown.today': 'Se purga hoy',
  'trash.countdown.aria': '{n} de {total} días restantes',
  'trash.empty.title': 'Nada que recuperar',
  'trash.empty.body': 'Todo lo que borrés cae acá por 30 días antes de purgarse.',
  'trash.noMatch': 'Sin items de este tipo en la papelera.',
  'trash.galleryImages.one': '1 imagen',
  'trash.galleryImages.many': '{n} imágenes',
  'trash.taskPending': 'Pendiente',
  'trash.taskDone': 'Hecha',
  'trash.view': 'Ver',
  'trash.viewClose': 'Cerrar',
  'trash.search.placeholder': 'Buscar en la papelera…',
  'trash.search.aria': 'Buscar por título',
  'trash.search.clear': 'Limpiar búsqueda',
  'trash.details.deletedAt': 'Eliminado',

  'tree.type.all': 'Todo',
  'tree.type.notes': 'Notas',
  'tree.type.tasks': 'Tareas',
  'tree.type.goals': 'Metas',
  'tree.type.lists': 'Listas',
  'tree.type.writings': 'Escritos',
  'tree.type.books': 'Libros',
  'tree.type.images': 'Imágenes',
  'tree.type.files': 'Archivos',
  'editor.milestoneDistance': '{n} commits desde «{name}»',
  'editor.contentAria': 'Editor de texto',
  'shortcuts.quickAdd': 'Ir al campo para crear',
  'glossary.label': 'Qué significa esto',
  'glossary.tasks.watering':
    'Regar sube una tarea un puesto dentro de su lista. Activá el modo y tocá la gota 💧 de la tarea.',
  'glossary.tasks.counts': 'Tareas pendientes: ❀ para hoy · 🌱 para esta semana · ⋄ en backlog.',
  'glossary.sync.notConfigured':
    'Todavía no hay un repositorio remoto de GitHub configurado, así que no hay con qué sincronizar.',
  'glossary.history.search':
    'Podés buscar por texto del mensaje, pegar un sha, filtrar con facet:main, facet:comments o facet:draft, o ver solo lo reciente con since:7d.',
  'tutorial.suggestion.text': '¿Querés un recorrido rápido de esta página?',
  'tutorial.suggestion.accept': 'Mostrame',
  'tutorial.suggestion.dismiss': 'Ahora no',
  'editor.bookmark.set': 'Marcar este párrafo',
  'editor.bookmark.unset': 'Quitar marcador',
  'editor.insertImage': 'Insertar imagen',
  'editor.imagePicker.title': 'Insertar imagen',
  'editor.imagePicker.empty': 'No hay galerías con imágenes todavía.',
  'editor.imagePicker.galleryEmpty': 'Esta galería está vacía.',
  'editor.imagePicker.untitled': 'Sin título',
  'editor.view.label': 'Vista',
  'editor.view.clean': 'Limpia',
  'editor.view.combined': 'Combinada',
  'editor.view.clean.aria': 'Cambiar a vista limpia',
  'editor.view.combined.aria': 'Cambiar a vista combinada',
  'editor.bubble.propose': 'Proponer cambio',
  'editor.bubble.comment': 'Comentar',
  'editor.bubble.link': 'Vincular a…',
  'editor.linkPicker.placeholder': 'Buscar una entidad para vincular...',
  'editor.linkPicker.empty': 'No se encontró nada.',
  'editor.session.active': 'Capturando propuesta… Esc para terminar',
  'editor.session.saving': 'Guardando…',
  'editor.session.saved': 'Guardado',
  'editor.cloud.aria': 'Ver comentario',
  'editor.index.drafts.aria': 'Ver borradores pendientes',
  'editor.draftInsert.aria': 'Ver bloque propuesto (inserción) en los borradores pendientes',
  'editor.index.comments.aria': 'Ver comentarios',
  'editor.highlight.button': 'Resaltar',
  'editor.highlight.clear': 'Quitar resaltado',
  'editor.highlight.color.yellow': 'Amarillo',
  'editor.highlight.color.green': 'Verde',
  'editor.highlight.color.blue': 'Azul',
  'editor.highlight.color.rose': 'Rosa',
  'editor.highlight.color.violet': 'Violeta',
  'editor.list.bullet': 'Lista con viñetas',
  'editor.list.ordered': 'Lista numerada',
  'editor.mark.bold': 'Negrita',
  'editor.mark.italic': 'Cursiva',
  'editor.sceneBreak': 'Separador de escena',
  'editor.typewriter.button': 'Modo máquina de escribir',
  'editor.heading.level2': 'Subtítulo (H2)',
  'editor.heading.level3': 'Subtítulo (H3)',
  'editor.heading.level4': 'Subtítulo (H4)',
  'editor.citation': 'Cita',
  'editor.citation.authorPlaceholder': 'Autor',
  'editor.citation.yearPlaceholder': 'Año',

  'stats.open': 'Estadísticas de escritura',
  'stats.record': 'Récord',
  'stats.today': 'Hoy',
  'stats.average': 'Promedio',
  'stats.words': '{n} palabras',
  'stats.scope.chapter': 'Capítulo',
  'stats.scope.book': 'Libro',
  'stats.scope.global': 'Global',

  'dashboard.title': 'Panel',
  'dashboard.subtitle': 'Todo lo activo, de un vistazo.',
  'dashboard.tutorial.widgets.body':
    'Acá se juntan, en modo lectura, tus tareas de hoy, objetivos activos, recordatorios próximos y notas/escritos recientes. Click en cualquier entrada te lleva directo a su sección — el Panel no reemplaza la navegación por entidad, la resume.',
  'dashboard.tutorial.resurface.body':
    '"Redescubrí esto" muestra contenido viejo al azar (o relacionado con lo último que viste). El botón 🔀 sortea otra selección; el ✕ por entrada la descarta sin borrarla.',
  'dashboard.tasks.title': 'Tareas de hoy',
  'dashboard.tasks.empty': 'Sin tareas para hoy. Buen momento para respirar.',
  'dashboard.task.untitled': 'Sin título',
  'dashboard.goals.title': 'Objetivos activos',
  'dashboard.goals.empty': 'Sin objetivos activos todavía.',
  'dashboard.goal.untitled': 'Sin título',
  'dashboard.goal.dormant': 'Sin avances hace tiempo',
  'dashboard.reminders.title': 'Recordatorios próximos',
  'dashboard.reminders.empty': 'Sin recordatorios próximos.',
  'dashboard.reminders.viewAll': 'Ver todos',
  'dashboard.reminder.untitled': 'Sin título',
  'dashboard.recent.title': 'Notas y escritos recientes',
  'dashboard.recent.empty': 'Todavía no tocaste ninguna nota ni escrito.',
  'dashboard.recent.untitled': 'Sin título',
  'dashboard.resurface.title': 'Redescubrí esto',
  'dashboard.resurface.empty': 'Todavía no hay nada lo bastante viejo para redescubrir.',
  'dashboard.resurface.shuffle': 'Otra',
  'dashboard.resurface.dismiss': 'No me interesa esto',
  'dashboard.resurface.modeRandom': 'Aleatorio',
  'dashboard.resurface.modeRelated': 'Relacionado',

  'calendar.title': 'Calendario',
  'calendar.view.month': 'Mes',
  'calendar.view.year': 'Año',
  'calendar.nav.prev': 'Anterior',
  'calendar.nav.next': 'Siguiente',
  'calendar.nav.today': 'Hoy',
  'calendar.filters.kind': 'Tipo',
  'calendar.filters.tag': 'Tag',
  'calendar.filters.clear': 'Limpiar tags',
  'calendar.wallboard.empty': 'Ningún evento visible con los filtros actuales.',
  'calendar.wallboard.clearFilter': 'Limpiar filtros',
  'calendar.kind.task': 'Tareas',
  'calendar.kind.goal': 'Metas',
  'calendar.day.heading': 'Día {date}',
  'calendar.day.empty': 'Sin entradas en este día.',
  'calendar.day.untitled': 'Sin título',
  'calendar.day.dragToReschedule': 'Arrastrá a otro día para reagendar',
  'calendar.day.newTask': 'Nueva tarea',
  'calendar.day.newGoal': 'Nueva meta',
  'calendar.day.newReminder': 'Nuevo recordatorio',
  'calendar.kind.note': 'Notas',
  'calendar.day.newNote': 'Nueva nota',
  'calendar.view.week': 'Semana',
  'calendar.tutorial.views.title': 'Tres formas de mirar el tiempo',
  'calendar.tutorial.views.body':
    'Probalo: cambiá entre mes, semana y año desde acá. Mes te da el detalle día a día, año te muestra los doce meses de un vistazo.',
  'calendar.tutorial.views.moreDetail':
    'El botón "Hoy" y los selectores de mes/año de la izquierda te llevan directo a cualquier período sin tener que ir haciendo click en Anterior/Siguiente uno por uno.',
  'calendar.tutorial.day.title': 'Click en un día abre todo lo que tiene',
  'calendar.tutorial.day.body':
    'Tareas, recordatorios y demás con esa fecha aparecen en un modal, agrupados por tipo. Filtrás por tipo desde ahí mismo.',
  'calendar.tutorial.create.title': 'Desde el modal creás algo nuevo con esa fecha',
  'calendar.tutorial.create.body':
    'El modal del día te lleva a crear una tarea o un recordatorio que ya nace con esa fecha puesta — no hace falta asignarla después a mano.',
  'calendar.tutorial.dragReschedule.title': 'Arrastrá una tarea del wallboard a otro día',
  'calendar.tutorial.dragReschedule.body':
    'Soltarla sobre una celda del mes reprograma esa tarea a la nueva fecha, sin abrir nada.',
  'calendar.tutorial.filter.title': 'El wallboard de la derecha filtra por tipo',
  'calendar.tutorial.filter.body':
    'Probalo: click en el encabezado de cualquier card (tareas, metas, recordatorios) prende o apaga ese tipo en la vista completa.',
  'calendar.tutorial.kindToggle.title': 'Cada card se puede colapsar',
  'calendar.tutorial.kindToggle.body':
    'El chevron a la izquierda del nombre abre o cierra la lista de esa card sin sacarla del filtro — para eso está el toggle de la card entera (arriba).',
  'calendar.tutorial.kindCreate.title': 'El + de cada card crea directo de ese tipo',
  'calendar.tutorial.kindCreate.body':
    'Un atajo más al mismo lugar que el modal del día: crear sin elegir fecha primero.',
  'calendar.tutorial.search.title': 'Buscá cualquier evento por título',
  'calendar.tutorial.search.body':
    'Escribí en el buscador del toolbar — los resultados te llevan directo a la fecha de ese evento.',
  'calendar.tutorial.gotoDate.title': 'Saltá directo a una fecha puntual',
  'calendar.tutorial.gotoDate.body':
    'El selector de fecha del toolbar te lleva a cualquier día del calendario sin navegar mes a mes.',
  'calendar.day.openBook': 'Ver en la agenda',
  'calendar.book.close': 'Cerrar libro',
  'calendar.book.emptyDay': 'Página en blanco.',
  'calendar.book.weekHeading': 'Semana del {date}',
  'calendar.tutorial.flow.essentials': 'Calendario: lo esencial',
  'calendar.tutorial.flow.week': 'Agenda semanal',
  'calendar.tutorial.week.enter.title': 'La vista semana abre el libro de cuero',
  'calendar.tutorial.week.enter.body':
    'Es una zona propia, separada del mes y el año: cada semana ocupa una doble página.',
  'calendar.tutorial.week.enter.moreDetail':
    'También llegás acá desde el botón "Ver en la agenda" del modal de un día — abre el libro directo en esa semana.',
  'calendar.tutorial.week.nav.title': 'Las flechas de la página izquierda cambian de semana',
  'calendar.tutorial.week.nav.body':
    'Igual que Anterior/Siguiente arriba, pero sin salir del libro.',
  'calendar.tutorial.week.pickDay.title':
    'Click en un día de la lista lo abre en la página derecha',
  'calendar.tutorial.week.pickDay.body':
    'Ahí ves todo lo que tiene ese día, agrupado por tipo, con los recordatorios como post-its.',
  'calendar.tutorial.week.create.title': 'Cuatro plumas, una por tipo',
  'calendar.tutorial.week.create.body':
    'Tarea, meta, recordatorio o nota — cada pluma crea directo con la fecha del día abierto.',
  'calendar.tutorial.week.close.title': 'La cruz cierra el libro',
  'calendar.tutorial.week.close.body': 'Volvés a la vista mes donde estabas antes de abrirlo.',
  'tree.type.calendar': 'Calendario',
  'tree.type.reminders': 'Recordatorios',

  'common.delete': 'Borrar',

  'reminders.title': 'Recordatorios',
  'reminders.new': 'Nuevo recordatorio',
  'reminders.pending': 'Pendientes',
  'reminders.done': 'Hechos',
  'reminders.emptyPending': 'No tenés recordatorios pendientes.',
  'reminders.untitled': 'Sin título',
  'reminders.titlePlaceholder': 'Título del recordatorio',
  'reminders.noteLabel': 'Nota',
  'reminders.notePlaceholder': 'Agregá una nota (opcional)…',
  'reminders.ronroneoHint': 'Mantené el cursor sobre la paloma para ver la nota',
  'reminders.markDone': 'Marcar como hecho',
  'reminders.markPending': 'Reabrir',
  'reminders.toast.title': 'Recordatorio',
  'reminders.toast.goalTitle': 'Recordatorio de meta',
  'reminders.toast.goalDormantTitle': 'Meta dormida',
  'reminders.toast.taskTitle': 'Recordatorio de tarea',
  'reminders.toast.writingTitle': 'Recordatorio de escrito',
  'reminders.toast.open': 'Ver',
  'reminders.toast.snooze': 'Posponer',
  'reminders.sourceGoalBadge': 'Meta',
  'reminders.sourceTaskBadge': 'Tarea',
  'reminders.sourceWritingBadge': 'Escrito',
  'reminders.confirm.disable.title': 'Desactivar recordatorio',
  'reminders.confirm.disable.confirm': 'Desactivar',
  'reminders.confirm.cancel': 'Cancelar',
  'reminders.deleteGoalConfirm':
    'Esto va a desactivar el recordatorio automático de la meta "{title}". ¿Continuar?',
  'reminders.deleteGoalDormantConfirm':
    'Esto va a desactivar el aviso de dormancia de la meta "{title}". ¿Continuar?',
  'reminders.deleteTaskConfirm':
    'Esto va a desactivar el recordatorio automático de la tarea "{title}". ¿Continuar?',
  'reminders.deleteWritingConfirm':
    'Esto va a desactivar el recordatorio automático del escrito "{title}". ¿Continuar?',
  'reminders.searchPlaceholder': 'Buscar recordatorios…',
  'reminders.quickAddPlaceholder':
    'Nuevo recordatorio… (usá @ para fecha, ej. "Llamar mamá @mañana 9")',
  'reminders.quickAddHint': 'Enter ⏎',
  'reminders.createFirst': 'Crear el primero',
  'reminders.deletedToast': 'Borrado: "{title}"',
  'reminders.undo': 'Deshacer',
  'reminders.snooze1h': 'Posponer 1 h',
  'reminders.snooze1d': 'Posponer 1 día',
  'reminders.snoozeNextMonday': 'Posponer al próximo lunes',
  'reminders.snoozeWeekend': 'Posponer al fin de semana',
  'reminders.duplicate': 'Duplicar',
  'reminders.moreActions': 'Más acciones',
  'reminders.filter.section': 'Filtros',
  'reminders.filter.all': 'Todas',
  'reminders.bucket.overdue': 'Vencidas',
  'reminders.bucket.today': 'Hoy',
  'reminders.bucket.tomorrow': 'Mañana',
  'reminders.bucket.thisWeek': 'Esta semana',
  'reminders.bucket.later': 'Más adelante',
  'reminders.bucket.undated': 'Sin fecha',
  'reminders.bucket.done': 'Hechas',
  'reminders.shortcuts.search': 'Buscar',
  'reminders.shortcuts.next': 'Fila siguiente',
  'reminders.shortcuts.prev': 'Fila anterior',
  'reminders.shortcuts.open': 'Abrir fila enfocada',
  'reminders.shortcuts.toggleDone': 'Marcar/desmarcar hecho',
  'reminders.shortcuts.delete': 'Borrar fila enfocada',
  'reminders.shortcuts.hint':
    'Atajos: N nuevo · / buscar · J/K mover · E abrir · Espacio hecho · Supr borrar · Enter guardar · Esc cancelar',
  'reminders.dateRange': 'Rango de fechas',
  'reminders.dateFrom': 'Desde',
  'reminders.dateTo': 'Hasta',
  'reminders.dateClear': 'Limpiar fechas',
  'reminders.emptyPalomar': 'El palomar está en silencio. Soltá una paloma con un papelito.',
  'reminders.repisaEmpty': 'La repisa está vacía — ninguna paloma cansada.',
  'reminders.category.untagged': 'Sin categoría',
  'reminders.category.toggle': 'Agrupar por categoría',
  'reminders.category.tagsLabel': 'Categorías',
  'reminders.tutorial.compose.title': 'Escribí y enviá: soltá una paloma',
  'reminders.tutorial.compose.body':
    'Escribí el recordatorio y enviá el formulario. Se enrolla en un papelito y una paloma nueva ocupa una jaula — anillo de color si es recurrente, transparente si es puntual.',
  'reminders.tutorial.open.title': 'Click en una paloma abre el detalle',
  'reminders.tutorial.open.body':
    'Ahí editás el texto, la posponés (1 hora, 1 día, el lunes que viene, o el finde), la duplicás o la borrás.',
  'reminders.tutorial.states.title': 'La puerta se abre sola cuando se acerca la hora',
  'reminders.tutorial.states.body':
    'Los vencidos sin atender se acumulan en la repisa, abajo. Al sonar, la paloma vuela por la pantalla y pica el ícono del rail — no hace falta que tengas la página abierta para notarlo.',
  'reminders.tutorial.filters.title': 'Filtrá por fecha cuando hay muchas',
  'reminders.tutorial.filters.body':
    'Probalo: elegí un rango "desde"/"hasta" acá. Solo quedan visibles las palomas de ese rango — "Limpiar fechas" vuelve a mostrarlas todas.',
  'reminders.tutorial.flow.essentials': 'Recordatorios: lo esencial',
  'reminders.tutorial.flow.shortcuts': 'Atajos de teclado',
  'reminders.tutorial.flow.snooze': 'Posponer y gestionar un recordatorio',
  'reminders.tutorial.recurrence.title': 'Repetición automática',
  'reminders.tutorial.recurrence.body':
    'Elegí cada cuántos días/semanas/meses/años se repite. Al cumplirse, la paloma vuelve a soltarse sola con la próxima fecha calculada.',
  'reminders.tutorial.pause.title': 'Pausar sin borrar',
  'reminders.tutorial.pause.body':
    'Probalo: tildá "En pausa". La paloma sigue en su jaula pero no vuela ni avisa hasta que la destildes.',
  'reminders.tutorial.search.title': 'Buscá por nombre',
  'reminders.tutorial.search.body':
    'Probalo: hacé click acá y escribí. El palomar se filtra a las palomas cuyo papelito contiene ese texto.',
  'reminders.tutorial.existence.title': 'Lo que no se ve queda registrado',
  'reminders.tutorial.existence.body':
    'Al borrar una paloma aparece un aviso abajo con "Deshacer" por unos segundos. Y las que marcás como hechas no desaparecen: quedan acá, en el registro de papelitos tomados.',
  'reminders.tutorial.shortcuts.next.title': 'J — fila siguiente',
  'reminders.tutorial.shortcuts.next.body':
    'Probalo: apretá J. El foco de teclado baja a la próxima paloma del palomar, nichos primero y después la repisa de vencidas.',
  'reminders.tutorial.shortcuts.prev.title': 'K — fila anterior',
  'reminders.tutorial.shortcuts.prev.body': 'Probalo: apretá K. El foco sube a la paloma anterior.',
  'reminders.tutorial.shortcuts.open.title': 'E — abrir la paloma enfocada',
  'reminders.tutorial.shortcuts.open.body':
    'Probalo: apretá E. Abre el detalle de la paloma que tiene el foco de teclado, sin necesidad de hacer click.',
  'reminders.tutorial.shortcuts.toggleDone.title': 'Espacio — marcar/desmarcar hecho',
  'reminders.tutorial.shortcuts.toggleDone.body':
    'Probalo: apretá Espacio sobre la fila enfocada. Alterna entre pendiente y hecho, igual que el botón del detalle.',
  'reminders.tutorial.shortcuts.delete.title': 'Supr — borrar la paloma enfocada',
  'reminders.tutorial.shortcuts.delete.body':
    'Probalo: apretá Supr. Borra la paloma enfocada directo, sin abrir el detalle — con el mismo aviso de "Deshacer" de siempre.',
  'reminders.tutorial.shortcuts.new.title': 'N — nuevo recordatorio',
  'reminders.tutorial.shortcuts.new.body':
    'Probalo: apretá N desde cualquier lado de la página. El cursor salta directo al campo de "nuevo recordatorio".',
  'reminders.tutorial.snooze.openDetail.title': 'Abrí una paloma para posponerla o gestionarla',
  'reminders.tutorial.snooze.openDetail.body':
    'Todo lo que sigue vive en el menú ⋮ del detalle: posponer, duplicar o eliminar.',
  'reminders.tutorial.snooze.openOverflow.title': 'Abrí el menú ⋮',
  'reminders.tutorial.snooze.openOverflow.body':
    'Probalo: hacé click en los tres puntos. Se despliega el menú de posponer y gestionar.',
  'reminders.tutorial.snooze.options.title': '4 formas rápidas de posponer',
  'reminders.tutorial.snooze.options.body':
    '"1 hora", "1 día", "el próximo lunes" o "el fin de semana" — cada una suma ese tiempo (o salta a ese día) sobre la fecha actual del recordatorio.',
  'reminders.tutorial.snooze.duplicate.title': 'Duplicar',
  'reminders.tutorial.snooze.duplicate.body':
    'Probalo: hacé click en "Duplicar". Crea una copia idéntica (mismo título, fecha y repetición) como paloma nueva.',
  'reminders.tutorial.snooze.reopenOverflow.title': 'El menú se cierra solo — reabrilo',
  'reminders.tutorial.snooze.reopenOverflow.body':
    'Cada click del menú ⋮ lo cierra automáticamente. Volvé a abrirlo para la próxima acción.',
  'reminders.tutorial.snooze.delete.title': 'Eliminar',
  'reminders.tutorial.snooze.delete.body':
    'Probalo: hacé click en "Eliminar". Borra la paloma con el mismo aviso de "Deshacer" de siempre.',
  'reminders.detailTitle': 'Papelito',
  'reminders.dueAtLabel': 'Cuándo vuela',
  'reminders.recurrenceLabel': 'Anillo',
  'reminders.recurrence.none': 'Puntual (sin anillo)',
  'reminders.recurrence.day': 'Cada día',
  'reminders.recurrence.week': 'Cada semana',
  'reminders.recurrence.month': 'Cada mes',
  'reminders.recurrence.year': 'Cada año',
  'reminders.recurrence.every': 'Cada',
  'reminders.pausedLabel': 'Pausada (cortinita corrida)',
  'reminders.registry': 'Registro de entregas',
  'common.save': 'Guardar',

  'calendar.kind.reminder': 'Recordatorios',
  'calendar.search.placeholder': 'Buscar evento…',
  'calendar.search.empty': 'Sin coincidencias',
  'calendar.toolbar.goto': 'Ir al día',
  'calendar.period.month': 'Mes',
  'calendar.period.year': 'Año',
  'trash.kind.reminder': 'Recordatorio',

  'common.on': 'Activado',
  'common.off': 'Desactivado',

  'settings.title': 'Configuración',
  'settings.tutorial.open.title': 'El engranaje del rail te trae acá',
  'settings.tutorial.open.body':
    'Desde cualquier pantalla, el ícono de engranaje al pie del rail lateral te trae a /settings.',
  'settings.tutorial.nav.title': 'Cada tab tiene su propia sección',
  'settings.tutorial.nav.body':
    'Probalo: click en General, Tema, Sync, Versionado, Variantes, Exportar, Recordatorios, Objetivos o Autor — el panel de la derecha cambia a esa sección.',
  'settings.tutorial.apply.title': 'General necesita "Aplicar" — cambiá el valor primero',
  'settings.tutorial.apply.body':
    'Editá la zona horaria en el campo de arriba — el botón se habilita solo cuando el valor cambió. Click en "Aplicar" (o Enter en el campo) lo guarda.',
  'settings.tutorial.instant.title': 'Tema y Sync aplican al toque, sin botón',
  'settings.tutorial.instant.body':
    'A diferencia de General, en Tema el color/tono/acento cambian apenas los tocás — no hay nada que confirmar. Versionado, Variantes, Objetivos y Autor sí tienen su propio botón "Aplicar", como General.',
  'settings.tutorial.flow.navigation': 'Settings: navegación',
  'settings.tutorial.general.title': 'General: la tab que ves al entrar',
  'settings.tutorial.general.body':
    'Zona horaria (usada por fechas y recordatorios) y el botón de reindexar la búsqueda si notás resultados desactualizados.',

  'settings.tutorial.flow.remoteVersioning': 'Remoto y versionado',
  'settings.tutorial.remoteVersioning.remote.title': 'Remoto: backup a un repo Git privado',
  'settings.tutorial.remoteVersioning.remote.body':
    'Click en la tab "Remoto" — ahí configurás URL y token de un repo Git privado (GitHub u otro) para respaldar tu workspace fuera del disco local.',
  'settings.tutorial.remoteVersioning.remote.moreDetail':
    '"Guardar" valida y guarda la config, "Push" sube el estado actual, "Limpiar" borra la config guardada. El toggle "compactar con push" combina la compactación de historial con cada push, y el link "Ir a Sync" te lleva al panel dedicado de sincronización.',
  'settings.tutorial.remoteVersioning.versioning.title':
    'Versionado: cada cuánto se guarda tu historial',
  'settings.tutorial.remoteVersioning.versioning.body':
    'Click en la tab "Versionado" — ahí controlás cada cuántos minutos se hace un commit automático de tus cambios, y cuándo se compacta el historial.',
  'settings.tutorial.remoteVersioning.versioning.moreDetail':
    'El umbral de compactación es la cantidad de commits acumulados antes de que el historial se comprima automáticamente — subilo si querés conservar más granularidad, bajalo si el repo local está creciendo demasiado.',
  'settings.tutorial.remoteVersioning.variants.title': 'Variantes: cuándo se marcan inactivas',
  'settings.tutorial.remoteVersioning.variants.body':
    'Click en la tab "Variantes" — ahí definís después de cuántos días sin edición una variante se considera "dormida" en su vista dedicada.',

  'settings.tutorial.flow.remindersGoals': 'Recordatorios, objetivos y autor',
  'settings.tutorial.remindersGoals.reminders.title': 'Recordatorios: cuánto antes te avisan',
  'settings.tutorial.remindersGoals.reminders.body':
    'Click en la tab "Recordatorios" — elegís cuántos minutos antes de la hora programada querés que aparezca el aviso.',
  'settings.tutorial.remindersGoals.goals.title': 'Objetivos: cuándo se marcan dormidos',
  'settings.tutorial.remindersGoals.goals.body':
    'Click en la tab "Objetivos" — mismo patrón que Variantes: después de cuántos días sin actividad un objetivo pasa a "dormido".',
  'settings.tutorial.remindersGoals.author.title': 'Autor: tu bio para exports y firmas',
  'settings.tutorial.remindersGoals.author.body':
    'Click en la tab "Autor" — un texto libre que se usa como firma en exports y donde la app necesite identificarte como autor.',

  'settings.tutorial.flow.themeExport': 'Tema y export',
  'settings.tutorial.themeExport.theme.title': 'Tema: colores custom, claro y oscuro',
  'settings.tutorial.themeExport.theme.body':
    'Click en la tab "Tema" — elegís claro/oscuro/automático y ajustás el color de fondo y de acento a tu gusto, con feedback de contraste en vivo.',
  'settings.tutorial.themeExport.theme.moreDetail':
    'El slider de tono y los botones de saturación ajustan el fondo; la grilla de swatches elige el color de acento. El indicador de contraste (AA/AAA) te avisa si la combinación es difícil de leer, sin bloquearte. "Restablecer" vuelve todo al tema por defecto.',
  'settings.tutorial.themeExport.export.title': 'Export: snapshot ZIP de tu workspace',
  'settings.tutorial.themeExport.export.body':
    'Click en la tab "Exportar" — genera un ZIP descargable con tus datos, con opción de incluir todas las variantes o solo la rama activa, y de incluir los archivos adjuntos (imágenes, etc).',
  'settings.soon': 'Próximamente',
  'settings.section.general': 'General',
  'settings.section.versioning': 'Versionado',
  'settings.section.variants': 'Variantes',
  'settings.section.goals': 'Objetivos',
  'settings.section.reminders': 'Recordatorios',
  'settings.section.theme': 'Tema',
  'settings.section.author': 'Autor',
  'settings.authorBio.label': 'Biografía de autor',
  'settings.authorBio.hint': 'Aparece en el reverso de la portada de tus libros.',
  'settings.authorBio.apply': 'Aplicar',
  'settings.timezone.label': 'Zona horaria (IANA)',
  'settings.timezone.hint':
    'Escribí para filtrar; aceptá con Enter. Las fechas se muestran en esta zona.',
  'settings.timezone.current': 'Actual',
  'settings.timezone.apply': 'Aplicar',
  'settings.timezone.invalid':
    'Zona horaria inválida. Usá formato Continent/City (ej. America/Lima).',
  'settings.reindex.label': 'Índice de búsqueda',
  'settings.reindex.hint':
    'Reconstruye el índice de búsqueda leyendo todas las entidades desde disco. Útil si la paleta (Ctrl+K) no encuentra algo que debería existir.',
  'settings.reindex.button': 'Reindexar',
  'settings.reindex.button.busy': 'Reindexando…',
  'settings.reindex.done': 'Índice reconstruido.',
  'settings.versioning.autocommit': 'Autocommit cada (minutos)',
  'settings.versioning.autocommit.apply': 'Aplicar',
  'settings.versioning.autocommit.hint':
    'Cada N minutos, si hubo cambios, se hace un commit automático. Mínimo 1, máximo 180.',
  'settings.versioning.push': 'Push tras autocommit',
  'settings.versioning.push.configure': 'Configurar en /sync',
  'settings.versioning.compactionThreshold': 'Compactar historial a partir de (commits)',
  'settings.versioning.compactionThreshold.apply': 'Aplicar',
  'settings.versioning.compactionThreshold.hint':
    'Cuando una rama supera este número de commits, la compactación en segundo plano la agrupa en snapshots. Mínimo 50, máximo 10000. Por defecto 500.',
  'settings.variants.dormant': 'Variantes a reposo tras (días)',
  'settings.goals.dormant': 'Objetivos a reposo tras (días)',
  'settings.reminders.lead.label': 'Empezar a avisarme',
  'settings.reminders.lead.hint':
    'Cuándo arranca la serie de avisos antes del momento del recordatorio (manual o derivado de meta). Después se van densificando (1 h, 30 min, 10 min, 2 min antes) hasta llegar al momento.',
  'settings.reminders.lead.preset.1w': '1 semana antes',
  'settings.reminders.lead.preset.1d': '1 día antes',
  'settings.reminders.lead.preset.6h': '6 horas antes',
  'settings.reminders.lead.preset.1h': '1 hora antes',
  'settings.reminders.lead.preset.10m': '10 minutos antes',
  'settings.theme.override': 'Tema',
  'settings.theme.option.auto': 'Automático',
  'settings.theme.option.light': 'Claro',
  'settings.theme.option.dark': 'Oscuro',
  'settings.theme.hint':
    'Automático sigue la preferencia del sistema. Fijar claro u oscuro la guarda en la carpeta del workspace.',
  'settings.theme.resolved': 'Activo',
  'settings.theme.custom.title': 'Personalización',
  'settings.theme.custom.hint':
    'El contraste mínimo entre fondo y texto se preserva. Sólo cambia el matiz y el acento.',
  'settings.theme.bgHue.label': 'Matiz del fondo',
  'settings.theme.bgSat.label': 'Saturación',
  'settings.theme.bgSat.low': 'Baja',
  'settings.theme.bgSat.mid': 'Media',
  'settings.theme.bgSat.high': 'Alta',
  'settings.theme.accent.label': 'Acento',
  'settings.theme.accent.contrast': 'Contraste del acento vs su texto',
  'settings.theme.wcag.fail': 'No cumple AA',
  'settings.theme.reset': 'Restaurar tema por defecto',
  'tags.color.label': 'Color del tag',
  'tags.color.default': 'Volver al color por defecto',
  'tags.color.custom': 'Color personalizado',
  'tags.color.contrastWarning': 'Este color se distingue poco del fondo.',

  'music.title': 'Música',
  'music.library': 'Biblioteca',
  'music.playlists': 'Playlists',
  'music.upload': 'Subir MP3',
  'music.newPlaylist': 'Nueva playlist',
  'music.newPlaylistTitle': 'Nueva playlist',
  'music.untitledPlaylist': 'Sin título',
  'music.untitledTrack': 'Sin título',
  'music.emptyLibrary': 'Subí MP3s para empezar.',
  'music.emptyPlaylist': 'Esta playlist está vacía. Usá "+ Añadir canciones" para sumar tracks.',
  'music.addToPlaylist': 'Agregar a la playlist activa',
  'music.removeFromPlaylist': 'Quitar de la playlist',
  'music.playAll': 'Reproducir',
  'music.addTracks': 'Añadir canciones',
  'music.searchTracks': 'Buscar en la biblioteca…',
  'music.allTracksAdded': 'Todas las canciones de la biblioteca ya están en esta playlist.',
  'music.noTracksMatch': 'Ninguna canción coincide con la búsqueda.',
  'music.backToPlaylists': 'Volver',
  'music.done': 'Listo',
  'music.favorite': 'Favorita',
  'music.favoriteToggle': 'Marcar como favorita',
  'music.sidebar.favorites': 'Playlists favoritas',
  'music.sidebar.topTracks': 'Más escuchadas',
  'music.sidebar.emptyFavorites': 'Marcá playlists como favoritas con ★',
  'music.sidebar.emptyTopTracks': 'Aún no reproduciste nada.',
  'music.plays': '{n} reproducciones',
  'music.deleteTrackConfirm':
    '¿Borrar "{name}" de la biblioteca? Se quitará también de todas las playlists.',
  'music.confirm.deleteTrack.title': 'Borrar canción',
  'music.confirm.deleteTrack.confirm': 'Sí, borrar',
  'music.confirm.cancel': 'Cancelar',
  'music.deletePlaylistConfirm': '¿Borrar la playlist "{title}"?',
  'music.confirm.deletePlaylist.title': 'Borrar playlist',
  'music.confirm.deletePlaylist.confirm': 'Sí, borrar',
  'music.openLibrary': 'Ir a la biblioteca',
  'music.col.title': 'Título',
  'music.col.duration': 'Duración',
  'music.col.size': 'Tamaño',
  'music.col.added': 'Añadido',
  'music.duration.unknown': '—',
  'music.dropZone.title': 'Soltá tus MP3 acá',
  'music.dropZone.hint': 'o usá el botón "+ Subir MP3"',
  'music.dropZone.dragging': 'Soltá para subir',
  'music.bulk.selectedCount': '{n} seleccionados',
  'music.bulk.delete': 'Borrar',
  'music.bulk.addTo': 'Agregar a…',
  'music.bulk.clear': 'Limpiar selección',
  'music.bulk.confirmDelete': '¿Borrar las {n} canciones seleccionadas?',
  'music.confirm.bulkDelete.title': 'Borrar canciones',
  'music.confirm.bulkDelete.confirm': 'Sí, borrar',
  'music.bulk.selectRow': 'Seleccionar',
  'music.queue.title': 'Cola',
  'music.queue.clear': 'Vaciar',
  'music.queue.jumpTo': 'Saltar a esta canción',
  'music.queue.remove': 'Quitar de la cola',
  'music.queue.empty': 'La cola está vacía. Tocá ▶ en cualquier track.',
  'music.surface.aria': 'Superficie resonante reactiva al audio',
  'music.surface.noTrackLoaded': 'Elegí un tema para reproducir.',
  'music.surface.idleHint': 'Reproducí algo para que la pileta vibre.',
  'music.surface.volumeNote':
    'La superficie sigue la dinámica del track, no el volumen del sistema (el navegador no lo expone).',
  'music.album.noAlbum': 'Sin álbum',
  'music.album.unknownArtist': 'Sin artista',
  'music.album.tracksCount': '{n} canciones',
  'music.album.tracksCountOne': '1 canción',
  'music.album.empty': 'Tu biblioteca está vacía. Subí MP3s para verlos agrupados por álbum.',
  'music.tabs.aria': 'Vista de la biblioteca',
  'music.tabs.albums': 'Álbumes',
  'music.tabs.playlists': 'Playlists',
  'music.modal.playlists.empty': 'Aún no tenés playlists. Creá una con +.',
  'music.waveform.aria': 'Línea de tiempo del track. Hacé click para saltar.',
  'music.lyrics.toggle': 'Mostrar/ocultar letra',
  'music.lyrics.searchOnline': 'Buscar letra online',
  'music.lyrics.externalBadge': 'Letra no verificada · vía lyrics.ovh',
  'music.lyrics.filenameHint': 'Archivo',
  'music.lyrics.artistPlaceholder': 'Artista',
  'music.lyrics.titlePlaceholder': 'Título',
  'music.lyrics.search': 'Buscar',
  'music.lyrics.searching': 'Buscando…',
  'music.lyrics.searchError': 'No se pudo conectar con lyrics.ovh. Probá de nuevo.',
  'music.lyrics.searchEmpty': 'No se encontró letra para ese artista/título. Probá ajustarlos.',
  'music.tutorial.upload.title': 'Subís MP3s y se organizan solos',
  'music.tutorial.upload.body':
    'Elegí archivos o arrastralos a la biblioteca. La app lee los tags ID3 y arma los álbumes — los tracks sin tag caen en "Sin álbum", sin inventar nada.',
  'music.tutorial.album.title': 'Click en un álbum carga sus tracks en la cola',
  'music.tutorial.album.body':
    'Expandí cualquier álbum de la izquierda — sus tracks se suman a la cola de la derecha, lista para reproducir en orden.',
  'music.tutorial.play.title': 'Espacio reproduce o pausa, desde cualquier lado',
  'music.tutorial.play.body':
    'Probalo: la barra espaciadora reproduce/pausa incluso si no tenés foco en un control — la membrana central empieza a vibrar con el audio real (FFT), no una animación de relleno.',
  'music.tutorial.search.title': '"/" enfoca la búsqueda de la biblioteca',
  'music.tutorial.search.body':
    'Probalo: la tecla "/" lleva el foco directo al buscador, sin tener que clickearlo primero.',
  'music.tutorial.miniplayer.title': 'Los controles te siguen a todas las secciones',
  'music.tutorial.miniplayer.body':
    'Si salís de /music, la mini-barra de abajo sigue mostrando el track actual con play/pausa, siguiente/anterior y avance de 10 segundos. Click en el título vuelve a la membrana.',
  'music.tutorial.flow.essentials': 'Music: lo esencial',
  'music.tutorial.album.moreDetail':
    'Arrastrá cualquier track de la biblioteca a la pestaña "Playlists" para sumarlo sin abrir la playlist. La cola de reproducción (columna derecha) deja saltar a cualquier track ya encolado o vaciarla entera con el botón de arriba.',
  'music.tutorial.seek.title': 'Clickeá o arrastrá la línea de tiempo para saltar',
  'music.tutorial.seek.body':
    'La waveform de "Reproduciendo ahora" no es solo decorativa: clickeala o arrastrala para saltar a cualquier punto del track.',
  'music.tutorial.bulkSelect.title': 'Seleccioná varios tracks a la vez',
  'music.tutorial.bulkSelect.body':
    'Click en el círculo de cada fila los va marcando; shift+click selecciona un rango completo entre la última marca y esta.',
  'music.tutorial.bulkDelete.title': 'Borrá toda la selección de una',
  'music.tutorial.bulkDelete.body':
    'Con uno o más tracks marcados aparece esta barra — "Eliminar" los manda a todos a la papelera junto.',
  'music.tutorial.bulkAddToPlaylist.title': 'Sumá la selección a una playlist',
  'music.tutorial.bulkAddToPlaylist.body':
    'Elegí una playlist del desplegable y todos los tracks marcados se agregan de una, sin repetir el gesto track por track.',
  'music.tutorial.bulkClear.title': 'Deshacé la selección',
  'music.tutorial.bulkClear.body': 'Limpia las marcas sin tocar ningún track.',
  'music.tutorial.flow.playlists': 'Armar y curar playlists',
  'music.tutorial.tabPlaylists.title': 'La pestaña Playlists es la otra vista de la biblioteca',
  'music.tutorial.tabPlaylists.body':
    'Alterna entre "Álbumes" y "Playlists" en la misma columna izquierda — sin cambiar de ruta.',
  'music.tutorial.playlistCreate.title': 'Creá una playlist nueva',
  'music.tutorial.playlistCreate.body': 'Arranca vacía, lista para sumarle tracks.',
  'music.tutorial.playlistOpen.title': 'Click en una playlist la abre para editarla',
  'music.tutorial.playlistOpen.body':
    'El editor toma toda la columna central: ahí reordenás, agregás y sacás tracks.',
  'music.tutorial.playlistFavorite.title': 'Marcala como favorita',
  'music.tutorial.playlistFavorite.body':
    'La estrella la destaca con un ícono propio en el listado de playlists.',
  'music.tutorial.playlistPlay.title': 'Reproducí la playlist completa en orden',
  'music.tutorial.playlistPlay.body': 'Arranca desde el primer track de la lista.',
  'music.tutorial.playlistShuffle.title': 'O en orden aleatorio',
  'music.tutorial.playlistShuffle.body': 'Mismo botón que reproducir, pero mezclando el orden.',
  'music.tutorial.playlistReorder.title': 'Arrastrá un track para reordenar la playlist',
  'music.tutorial.playlistReorder.body':
    'Tomá cualquier fila del asa (⋮⋮) y soltala en la posición que quieras dentro de la misma playlist.',
  'music.tutorial.playlistAddTracks.title': 'Agregá tracks con el buscador',
  'music.tutorial.playlistAddTracks.body':
    'Abrí el picker y buscá por nombre — solo muestra tracks que todavía no están en esta playlist.',
  'music.tutorial.playlistAddTracks.moreDetail':
    'De paso: en "Reproduciendo ahora" (fuera del editor de playlist) hay un botón para mostrar la letra del track si la tiene incrustada, o buscarla online por artista/título si no. Los atajos de teclado "n"/"p" (siguiente/anterior) ya figuran en el diálogo global de atajos (?).',
  'music.tutorial.playlistDelete.title': 'Eliminá la playlist',
  'music.tutorial.playlistDelete.body':
    'Borra la playlist (no los tracks, que siguen en la biblioteca) con confirmación previa.',
  'music.tutorial.flow.youtube': 'Traer música de YouTube',
  'music.tutorial.youtubeUrl.title': 'Pegá la URL de un video de YouTube',
  'music.tutorial.youtubeUrl.body':
    'En la app de escritorio/Android se descarga directo. En el navegador, el mismo link sirve para generar un script listo para tu terminal.',
  'music.tutorial.youtubeDownload.title': 'Descargalo',
  'music.tutorial.youtubeDownload.body':
    'En escritorio/Android: extrae el audio, lo convierte a MP3 y lo agrega directo a tu biblioteca. En el navegador este botón abre el generador de comandos en su lugar.',
  'music.shortcuts.playPause': 'Reproducir / pausar',
  'music.shortcuts.newPlaylist': 'Nueva playlist',
  'music.shortcuts.focusSearch': 'Buscar en la biblioteca',
  'music.shortcuts.togglePlaylistsView': 'Alternar álbumes / playlists',
  'music.prev': 'Anterior',
  'music.next': 'Siguiente',
  'music.playPause': 'Reproducir/pausar',
  'music.shuffle': 'Aleatorio',
  'music.stop': 'Detener',
  'music.repeat': 'Repetir',
  'music.repeat.off': 'Repetir: desactivado',
  'music.repeat.one': 'Repetir esta canción',
  'music.seek': 'Barra de progreso',
  'music.skipBack10': 'Retroceder 10 segundos',
  'music.skipForward10': 'Avanzar 10 segundos',
  'music.playShuffled': 'Reproducir aleatorio',
  'music.youtube.placeholder': 'Pegá un link de YouTube…',
  'music.youtube.download': 'Descargar',
  'music.youtube.downloading': 'Descargando…',
  'music.youtube.unavailableTooltip':
    'La descarga automática solo funciona en la app de escritorio/móvil. Acá podés generar un script para descargarlo desde tu terminal.',
  'music.youtube.cmd.open': 'Generar comando',
  'music.youtube.cmd.title': 'Descargar de YouTube con un script',
  'music.youtube.cmd.hint':
    'La versión web no puede correr programas en tu computadora, así que no puede descargar directo. Elegí las opciones y copiá el script: pegalo en tu terminal (PowerShell en Windows, o la terminal de Linux/macOS) y listo.',
  'music.youtube.cmd.format': 'Qué querés descargar',
  'music.youtube.cmd.formatAudio': 'Audio (MP3)',
  'music.youtube.cmd.formatVideo': 'Video (MP4)',
  'music.youtube.cmd.destFolder': 'Carpeta de destino',
  'music.youtube.cmd.destFolderPlaceholder':
    'Ej: C:\\Users\\vos\\Música (dejalo vacío para la carpeta actual)',
  'music.youtube.cmd.pickFolder': 'Elegir carpeta',
  'music.youtube.cmd.folderPickedHint':
    'Por seguridad, el navegador solo puede darnos el nombre de la carpeta, no la ruta completa. Completá la ruta a mano arriba, o abrí la terminal ya parado dentro de esa carpeta antes de pegar el script.',
  'music.youtube.cmd.filename': 'Nombre del archivo (opcional)',
  'music.youtube.cmd.filenamePlaceholder': 'Dejalo vacío para usar el título del video',
  'music.youtube.cmd.shell': 'Terminal',
  'music.youtube.cmd.shellWindows': 'Windows (PowerShell)',
  'music.youtube.cmd.shellUnix': 'Linux / macOS (bash)',
  'music.youtube.cmd.copy': 'Copiar script',
  'music.youtube.cmd.copied': 'Copiado',
  'music.youtube.cmd.dismiss': 'Cerrar',
  'music.youtube.cmd.close': 'Cerrar',
  'tree.type.music': 'Música',

  'comments.title': 'Comentarios',
  'comments.close': 'Cerrar comentarios',
  'comments.popover.title': 'Comentario',
  'comments.popover.placeholder': 'Escribí tu comentario…',
  'comments.loading': 'Cargando comentarios…',
  'comments.empty.title': 'Sin comentarios todavía',
  'comments.empty.hint':
    'Seleccioná texto en el editor y comentá desde el menú que aparece, o con Alt+C.',
  'comments.new': 'Nuevo comentario',
  'comments.form.title': 'Nuevo comentario',
  'comments.form.anchor.label': 'Anclar a',
  'comments.form.anchor.entity': 'Toda la entidad',
  'comments.form.anchor.block': 'Un bloque',
  'comments.form.block.label': 'Bloque',
  'comments.form.block.placeholder': 'Elegí un bloque…',
  'comments.form.body.label': 'Comentario',
  'comments.form.body.placeholder': 'Escribí tu comentario…',
  'comments.form.save': 'Guardar',
  'comments.form.cancel': 'Cancelar',
  'comments.actions.delete': 'Eliminar',
  'comments.confirm.delete': '¿Eliminar este comentario? No se puede deshacer.',
  'comments.confirm.deleteDialog.title': 'Eliminar comentario',
  'comments.confirm.deleteDialog.confirm': 'Sí, eliminar',
  'comments.confirm.cancel': 'Cancelar',
  'comments.orphaned.title': 'Huérfanos',
  'comments.orphaned.empty': 'Ninguno por ahora.',
  'comments.orphaned.hint':
    'Estos comentarios apuntaban a bloques que ya no existen. Eliminálos o re-ancla desde el bloque correspondiente.',
  'comments.anchor.entity': 'En toda la entidad',
  'comments.anchor.block': 'Bloque',
  'comments.anchor.range': 'Varios párrafos',
  'comments.errors.empty': 'El comentario no puede estar vacío.',
  'comments.errors.noBlock': 'Elegí un bloque al que anclar el comentario.',
  'comments.errors.noBlocks': 'No hay bloques con id en la entidad — anclá a toda la entidad.',
  'comments.errors.saveFailed': 'No se pudo guardar el comentario. Reintentá.',
  'comments.errors.deleteFailed': 'No se pudo borrar el comentario. Reintentá.',
  'comments.block.preview.empty': '(bloque vacío)',
  'comments.session.branchBadge': 'Comentando en la rama Comentarios de «{name}»',

  'search.kind.comment': 'Comentarios',
  'search.kind.draft': 'Borradores',
  'search.kind.commit': 'Commits',

  'connections.outgoing': 'Salientes',
  'connections.backlinks': 'Referenciado desde',
  'connections.orphaned': 'Entidad eliminada',
  'connections.unlink': 'Desvincular',
  'connections.untitled': 'Sin título',
  'connections.viewOnMap': 'Ver en el mapa',
  'connections.graph.title': 'Mapa de conexiones',
  'connections.graph.back': 'Volver',
  'connections.graph.open': 'Abrir',
  'connections.graph.empty': 'Esta entidad no tiene conexiones.',

  'drafts.title': 'Borradores pendientes',
  'drafts.close': 'Cerrar borradores',
  'drafts.loading': 'Cargando borradores…',
  'drafts.empty.title': 'Sin borradores pendientes',
  'drafts.empty.hint':
    'Seleccioná texto en la vista combinada y elegí "Proponer cambio" para crear uno.',
  'drafts.actions.accept': 'Aceptar',
  'drafts.actions.reject': 'Rechazar',
  'drafts.actions.acceptAll': 'Aceptar todos',
  'drafts.actions.rejectAll': 'Rechazar todos',
  'drafts.confirm.accept': '¿Aplicar este cambio a la entidad? Se hace un commit en main.',
  'drafts.confirm.reject': '¿Descartar este cambio?',
  'drafts.confirm.acceptAll':
    '¿Aplicar los {n} cambios a la entidad? Cada uno genera un commit en main.',
  'drafts.confirm.acceptAllDialog.title': 'Aplicar cambios',
  'drafts.confirm.acceptAllDialog.confirm': 'Sí, aplicar',
  'drafts.confirm.rejectAll': '¿Descartar los {n} cambios pendientes?',
  'drafts.confirm.rejectAllDialog.title': 'Descartar cambios',
  'drafts.confirm.rejectAllDialog.confirm': 'Sí, descartar',
  'drafts.confirm.cancel': 'Cancelar',
  'drafts.category.insert': 'Inserción',
  'drafts.category.delete': 'Eliminación',
  'drafts.category.mutate': 'Cambio',
  'drafts.preview.before': 'Antes',
  'drafts.preview.after': 'Después',
  'drafts.preview.beforeColumn': 'Antes',
  'drafts.preview.afterColumn': 'Después',
  'drafts.preview.empty': '(bloque vacío)',
  'drafts.preview.selectOne': 'Elegí un cambio a la izquierda.',
  'drafts.preview.pickSide': 'Hacé clic en el lado que quieras conservar.',
  'drafts.preview.keepBefore': 'Conservar el original (descartar el cambio)',
  'drafts.preview.keepAfter': 'Aplicar el cambio',
  'drafts.errors.saveFailed': 'No se pudo guardar el borrador. Reintentá.',
  'drafts.errors.applyFailed': 'No se pudo aplicar el cambio a main. Reintentá.',
  'drafts.errors.missingBlock':
    'El bloque ya no existe en la entidad — el cambio se marcó como huérfano.',
  'drafts.session.branchBadge': 'Editando en la rama Borrador de «{name}»',

  'errors.net.001.title': 'Falta configuración del remoto',
  'errors.net.001.message':
    'No hay URL del repositorio o el PAT no está cargado. Configurá ambos desde Configuración → Versionado remoto.',
  'errors.net.002.title': 'GitHub rechazó la autenticación',
  'errors.net.002.message':
    'El PAT no es válido, está vencido, o no tiene scope `repo`. Generá uno nuevo en github.com/settings/tokens y volvelo a cargar.',
  'errors.net.003.title': 'No se pudo conectar con GitHub',
  'errors.net.003.message':
    'Falló la operación contra el remoto. Puede ser un corte de red, un problema del proxy, o que el repo no existe. Tus archivos locales no fueron tocados.',
  'errors.net.004.title': 'Push parcial',
  'errors.net.004.message':
    'Algunas ramas no se pudieron subir. Mirá la pantalla de sincronización para ver cuáles fallaron y reintentá; las que sí subieron no se tocan.',
  'errors.net.005.title': 'Fetch parcial',
  'errors.net.005.message':
    'Algunas ramas no se pudieron traer del remoto. Mirá la pantalla de sincronización para ver cuáles fallaron y reintentá; tus refs locales no fueron modificadas.',
  'errors.net.006.title': 'Cambios remotos divergentes',
  'errors.net.006.message':
    'Hay ramas en las que el local y el remoto tienen commits distintos sin línea recta entre ellos. Abrí la pantalla de merge para resolver entidad por entidad antes de volver a pushear.',
  'errors.net.007.title': 'Push rechazado tras merge',
  'errors.net.007.message':
    'Después del merge, el remoto avanzó otra vez y rechazó el push. Hacé fetch y volvé a abrir merge — algún otro dispositivo está pusheando al mismo tiempo.',
  'errors.net.008.title': 'Auto-push omitido',
  'errors.net.008.message':
    'Se intentó disparar un auto-push mientras ya había uno en vuelo. Se omite — el siguiente trigger lo recupera.',
  'errors.exp.001.title': 'Falló la lectura del workspace',
  'errors.exp.001.message':
    'No se pudo leer algún archivo durante el export. Verificá los permisos de la carpeta y volvé a intentar.',
  'errors.exp.002.title': 'Falló la compresión',
  'errors.exp.002.message':
    'fflate no pudo armar el ZIP. Probá con menos archivos (desactivar assets) o reintentá.',
  'errors.exp.003.title': 'Workspace no disponible',
  'errors.exp.003.message':
    'No hay un workspace abierto. Volvé a autorizar la carpeta y reintentá.',
  'errors.mus.001.title': 'Visualización de audio no disponible',
  'errors.mus.001.message':
    'Este navegador no soporta o no pudo inicializar WebAudio. La música sigue reproduciéndose normalmente; sólo la visualización (forma de onda) queda desactivada.',
  'errors.mus.002.title': 'Descarga de YouTube no disponible',
  'errors.mus.002.message': 'Esta función sólo funciona en la versión de escritorio de la app.',
  'errors.mus.003.title': 'Link de YouTube inválido',
  'errors.mus.003.message': 'Pegá un link de un video de youtube.com o youtu.be.',
  'errors.mus.004.title': 'Falló la descarga',
  'errors.mus.004.message':
    'No se pudo descargar o convertir el video a MP3. Verificá el link y tu conexión, y reintentá.',
  'errors.mus.005.title': 'No se pudo buscar la letra',
  'errors.mus.005.message':
    'No se pudo conectar con el servicio de letras online. Verificá tu conexión y reintentá.',
  'errors.ui.001.title': 'Nota creada',
  'errors.ui.001.message': 'Se guardó en la raíz de tus notas.',
  'errors.ui.002.title': 'Tutorial mal configurado',
  'errors.ui.002.message': 'No se encontró contenido para esta guía. Probá recargar la página.',
  'errors.img.001.title': 'No se pudo leer la imagen',
  'errors.img.001.message':
    'El archivo de imagen no está o no se pudo leer del disco. Probá subirla de nuevo.',

  'settings.export.section.title': 'Exportar workspace',
  'settings.export.hint':
    'Generá un ZIP descargable con todo tu workspace. Útil para backup, migración o entrega.',
  'settings.export.option.variants.label': 'Incluir todas las variantes (.git)',
  'settings.export.option.variants.hint':
    'Incluye historial + ramas comments/draft de cada variante. Sin esto, el ZIP es un snapshot plano del main actual.',
  'settings.export.option.assets.label': 'Incluir assets pesados',
  'settings.export.option.assets.hint':
    'Incluye files/, images/ y music/. Desactivá si querés un ZIP livianito con sólo metadata.',
  'settings.export.button': 'Exportar ZIP',
  'settings.export.button.busy': 'Exportando…',
  'settings.export.progress.walking': 'Leyendo archivos ({count})…',
  'settings.export.progress.compressing': 'Comprimiendo {count} archivos…',
  'settings.export.progress.done': 'Listo. Descarga lanzada.',

  'settings.remote.section.title': 'Versionado remoto',
  'settings.remote.url.label': 'URL del repositorio',
  'settings.remote.url.placeholder': 'https://github.com/usuario/repo.git',
  'settings.remote.url.hint': 'Tiene que ser un repo HTTPS de GitHub. Privado o público da igual.',
  'settings.remote.token.label': 'Personal Access Token',
  'settings.remote.token.placeholder': 'ghp_… o un PAT clásico',
  'settings.remote.token.hint':
    'Generalo en github.com/settings/tokens con scope `repo`. Se guarda en .mi-cerebro/secrets.json (fuera de git).',
  'settings.remote.save': 'Guardar configuración',
  'settings.remote.clear': 'Borrar configuración',
  'settings.remote.push': 'Push de main (variante activa)',
  'settings.remote.pushing': 'Subiendo…',
  'settings.remote.lastPush': 'Último push: {when}',
  'settings.remote.notConfigured': 'No configurado todavía.',
  'settings.remote.configured': 'Configurado: {url}',
  'settings.remote.errors.invalidUrl':
    'La URL tiene que apuntar a un repo HTTPS de GitHub (https://github.com/owner/repo[.git]).',
  'settings.remote.errors.emptyToken': 'El PAT no puede estar vacío.',
  'settings.remote.proxy.label': 'Proxy CORS propio (opcional)',
  'settings.remote.proxy.placeholder': 'https://tu-proxy.workers.dev',
  'settings.remote.proxy.hint':
    'Push/fetch a GitHub pasan por un proxy CORS porque el navegador no puede hablarle directo. Por defecto se usa el proxy público de isomorphic-git — dejá esto vacío salvo que hayas desplegado el tuyo (ver docs/proyecto/features.md).',
  'settings.remote.proxy.active.public': 'Proxy CORS: público (cors.isomorphic-git.org).',
  'settings.remote.proxy.active.custom': 'Proxy CORS: propio ({url}).',
  'settings.remote.errors.invalidProxy': 'Tiene que ser una URL https:// válida.',
  'settings.remote.confirmClear':
    '¿Borrar la configuración del remoto? El PAT se va a borrar del disco.',
  'settings.remote.confirm.clear.title': 'Borrar configuración remota',
  'settings.remote.confirm.clear.confirm': 'Sí, borrar',
  'settings.remote.confirm.cancel': 'Cancelar',
  'settings.remote.openSync': 'Abrir sincronización completa',
  'settings.remote.compactWithRemote.label': 'Compactar aunque haya remoto',
  'settings.remote.compactWithRemote.hint':
    'La compactación reescribe historia local; el primer push posterior usa --force-with-lease. Si el remoto avanzó por otro lado, el push se aborta sin pisar trabajo ajeno.',

  'sync.title': 'Sincronización con GitHub',
  'sync.subtitle': 'Push y fetch de todas las variantes × {main, comments, draft}.',
  'sync.notConfigured':
    'Todavía no configuraste el remoto. Andá a Configuración → Versionado remoto.',
  'sync.notConfigured.title': 'Central sin línea al espejo',
  'sync.openSettings': 'Abrir configuración',
  'sync.actions.pushAll': 'Push todo',
  'sync.actions.fetchAll': 'Fetch todo',
  'sync.actions.pushing': 'Subiendo…',
  'sync.actions.fetching': 'Bajando…',
  'sync.lastBulkAt': 'Última operación: {when}',
  'sync.lastBulk.never': 'Última operación: sin registros aún.',
  'sync.table.variant': 'Variante',
  'sync.table.facet': 'Rama',
  'sync.table.ref': 'Ref local',
  'sync.table.status': 'Estado',
  'sync.table.lastSync': 'Última sync',
  'sync.status.idle': '—',
  'sync.status.ok': 'OK',
  'sync.status.upToDate': 'Al día',
  'sync.status.error': 'Error',
  'sync.status.absent': 'Sin ref remota',
  'sync.status.divergent': 'Divergente',
  'sync.console.variantHeader': 'Variante',
  'sync.console.divergent.action': 'Resolver merge',
  'sync.console.emptyCap': 'sin cápsula',
  'sync.panel.leversTitle': 'Palancas',
  'sync.panel.sealTitle': 'Sello',
  'sync.panel.sealNever': 'Sin operaciones aún',
  'sync.panel.sealLabel': 'Última operación bulk',
  'sync.panel.dispatchCount': '{count} envíos hoy',
  'sync.mute.mute': 'Silenciar silbido de despacho',
  'sync.mute.unmute': 'Activar silbido de despacho',
  'sync.autoPush.throttle.unit': 'min',
  'sync.summary.allOk': 'Todo en orden ({count} refs).',
  'sync.summary.partial': '{errors} de {total} refs fallaron.',
  'sync.summary.never': 'Aún no corrió ninguna operación bulk.',
  'sync.divergent.disabled': 'Resolvé las divergencias remotas antes de pushear (mirá el banner).',

  'remote.divergence.banner':
    'Hay cambios remotos divergentes en {count} rama(s). Abrí merge para resolver.',
  'remote.divergence.openMerge': 'Abrir merge',
  'merge.remote.label': 'Remoto: {ref}',
  'merge.remote.into.label': 'Hacia: {variant}',

  'remote.status.synced': 'Sincronizado con remoto',
  'remote.status.pending': 'Cambios sin pushear',
  'remote.status.divergent': 'Divergente con remoto',
  'remote.status.notConfigured': 'Sin remoto configurado',

  'sync.autoPush.title': 'Auto-push tras autocommit',
  'sync.autoPush.toggle': 'Pushear automáticamente al commitear',
  'sync.autoPush.throttle.label': 'Throttle (minutos)',
  'sync.autoPush.throttle.hint': 'Mínimo de minutos entre auto-pushes consecutivos. 5 por default.',
  'sync.autoPush.hourglass.remaining': 'Próximo auto-push en {time}',
  'sync.autoPush.skip.spark': 'Auto-push omitido: envío en curso',

  'sync.tutorial.notConfigured.title': 'Primero, la línea al espejo',
  'sync.tutorial.notConfigured.body':
    'Sin un remoto de GitHub configurado no hay qué sincronizar. Configurá el PAT desde Ajustes para activar esta consola.',
  'sync.tutorial.push.title': 'Push todo manda tus cambios',
  'sync.tutorial.push.body':
    'Sube el estado local de cada variante (main, comments, draft) a GitHub, una por una.',
  'sync.tutorial.fetch.title': 'Fetch todo trae lo remoto',
  'sync.tutorial.fetch.body':
    'Baja los cambios que hicieron desde otro dispositivo, sin fusionar nada todavía.',
  'sync.tutorial.console.title': 'Un tubo por rama',
  'sync.tutorial.console.body':
    'Cada cápsula muestra el ref y cuándo sincronizó por última vez. Roja o partida en dos: esa rama divergió entre local y remoto.',
  'sync.tutorial.autoPush.title': 'Auto-push tras cada commit',
  'sync.tutorial.autoPush.body':
    'Activá este switch para que cada autocommit dispare un push solo, sin tocar las palancas.',
  'sync.tutorial.autoPush.moreDetail':
    'El throttle de al lado limita cada cuántos minutos puede repetirse — evita mandar un push por cada commit chico seguido.',
  'sync.tutorial.divergent.title': 'Una rama dividida en dos',
  'sync.tutorial.divergent.body':
    'Cuando la cápsula se parte en dos mitades, local y remoto avanzaron por separado. "Resolver merge" te lleva a la confluencia de esa variante — cómo elegir qué lado gana vive ahí, no acá.',

  'home.title': 'Inicio',
  'home.goHome': 'Ir al inicio',
  'home.intro':
    'Tu segundo cerebro local. Cada sección tiene su propia metáfora visual — un jardín, un palomar, un muro de stickies, una estantería, un museo — pensada para que entiendas qué pasa con sólo mirar. Acá abajo, qué ves y cómo encadenar piezas.',
  'home.resume.button': 'Continuar donde quedaste ({route})',
  'home.onboarding.title': 'Primeros pasos',
  'home.onboarding.progress': '{done} de {total} listos',
  'home.onboarding.dismiss': 'Ocultar',
  'home.onboarding.note.title': 'Creá tu primera nota',
  'home.onboarding.note.description': 'Todo empieza con una idea capturada en algún lado.',
  'home.onboarding.theme.title': 'Elegí un tema',
  'home.onboarding.theme.description': 'Personalizá colores y fondo desde Configuración.',
  'home.onboarding.goal.title': 'Armá tu primer objetivo',
  'home.onboarding.goal.description': 'Definí hacia dónde vas, aunque sea chico.',
  'home.onboarding.flow.title': 'Recorré un flujo típico',
  'home.onboarding.flow.description': 'Un tutorial guiado te muestra cómo encadenar piezas.',
  'home.workflows.start': 'Recorrer este flujo',
  'home.workflows.title': 'Flujos típicos',
  'home.workflows.subtitle':
    'Recorridos cross-entity que ya funcionan end-to-end hoy. Sugerencias, no recetas.',
  'home.workflows.future.title': 'Próximamente',
  'home.workflows.future.subtitle':
    'Flujos que la metáfora prometería pero que todavía no están cableados. Los pasos describen cómo se sentirán cuando lleguen — los listamos para que la app no mienta sobre lo que sabe hacer.',
  'home.workflows.future.badge': 'próximamente',
  'home.group.entities': 'Qué hay (entidades)',
  'home.group.transversal': 'Herramientas transversales',
  'home.group.help': 'Configuración y ayuda',
  'home.steps.label': 'Pasos',

  'home.flow.capture.title': 'Capturar una idea suelta',
  'home.flow.capture.description':
    'Para cuando se te ocurre algo y no querés perderlo. Requiere estar (o ir) a /notes — el Alt+N global es contextual a la sección actual.',
  'home.flow.capture.step.1':
    'Vas a /notes (rail lateral). Apretás Alt+N — aparece un sticky nuevo en el muro.',
  'home.flow.capture.step.2':
    'Tipeás lo que tengas en la cabeza. El sticky se va llenando y el autosave guarda cada ~2.5 seg.',
  'home.flow.capture.step.3':
    'Le ponés uno o dos tags desde el selector — el sticky queda asociado y aparece cuando filtrás por ese tag.',
  'home.flow.capture.step.4':
    'Más adelante la encontrás con Ctrl+K (palette global) o con los chips de filtro arriba del muro.',

  'home.flow.project.title': 'Planificar un proyecto chico',
  'home.flow.project.description':
    'Desde "quiero lograr X" hasta tener pasos concretos en el calendario.',
  'home.flow.project.step.1':
    'En /goals colgás un poster tipográfico nuevo en el wallboard: la meta del proyecto en grande.',
  'home.flow.project.step.2':
    'En /writings abrís un escrito desde el shelf de cards — ahí va el plan: contexto, riesgos, decisiones.',
  'home.flow.project.step.3':
    'En /tasks plantás las tareas en los canteros (hoy/semana/backlog). A cada una le ponés el tag del proyecto.',
  'home.flow.project.step.4':
    'Después, en cada sección filtrás por el tag del proyecto para ver sólo lo asociado: las tareas que florecen hoy, el escrito, etc. /calendar te muestra la distribución temporal (mover fechas es editar cada entidad).',

  'home.flow.writing.title': 'Escribir algo largo (libro, artículo, apunte)',
  'home.flow.writing.description':
    'Sesión larga de escritura con red de seguridad: autosave, versionado y recuperación.',
  'home.flow.writing.step.1':
    'En /writings, el shelf de cards tipográficas tiene una card "nuevo escrito". La completás con título y entrás.',
  'home.flow.writing.step.2':
    'Se abre el editor full-bleed centrado: ancho de lectura cómodo, sin paneles laterales, vos y el texto.',
  'home.flow.writing.step.3':
    'Mientras escribís, autosave cada ~2.5 seg y auto-commit periódico capturan snapshots a git local — la red de seguridad corre sola.',
  'home.flow.writing.step.4':
    'Si querés explorar un giro arriesgado, creás una variante en /variants y editás ahí; la original queda intacta como rama paralela.',
  'home.flow.writing.step.5':
    'Si rompiste algo, abrís /history, ves los snapshots con su diff, y restaurás la versión que te sirve.',

  'home.flow.study.title': 'Estudiar profundizando un tema',
  'home.flow.study.description':
    'Mezcla de lectura, notas e imágenes, todo pegado por un tag transversal, sin cortar la lectura para anotar.',
  'home.flow.study.step.1':
    'Subís el libro a /books, estante nombrado con el tema, y le ponés el tag del tema. El lomo queda visible en la estantería.',
  'home.flow.study.step.2':
    'Mientras leés en el reader, Alt+Shift+N abre una nota rápida sin interrumpir la lectura — el sticky aparece en /notes con el tag del tema preseleccionado.',
  'home.flow.study.step.3':
    'Mismo atajo, pegando una imagen en vez de texto, adjunta screenshots/diagramas directamente a una sala de /images del tema, también con el tag pre-asignado.',
  'home.flow.study.step.4':
    'Al final, Ctrl+K → tag:<tema> → "Ver todo lo de #tag" te muestra libro, stickies y cuadros del museo juntos, cada uno con su preview real — esa parte ya existe hoy (ver el flujo "Ver todo lo de un tema").',

  'home.flow.daily.title': 'Tu rutina del día',
  'home.flow.daily.description':
    'Cómo arrancar el día con la app: ver, priorizar, ejecutar, cerrar.',
  'home.flow.daily.step.1':
    'Abrís /calendar para ver el panorama: día/mes con todo lo que tiene fecha.',
  'home.flow.daily.step.2':
    'Pasás por /goals — los posters del wallboard te recuerdan en grande a dónde apunta el día.',
  'home.flow.daily.step.3':
    'Entrás a /tasks: el cantero "floración" tiene lo de hoy. Cosechás (marcás hecha) a medida que avanzás. Las que no terminás siguen floreciendo — trasplantarlas a otro cantero es manual (Shift+←/→ o DnD).',
  'home.flow.daily.step.4':
    'Si /reminders tiene palomas asomadas, las despachás. Al cerrar, /sync te deja pushear los cambios al remoto (si configuraste uno); si no, queda todo en commit local en tu carpeta.',

  'home.flow.tagview.title': 'Ver todo lo de un tema',
  'home.flow.tagview.description':
    'Un tag como hilo conductor que junta entidades de todas las secciones en una sola pantalla, cada una con su preview visual nativo. (Música y recordatorios todavía no son taggeables — quedan afuera por ahora.)',
  'home.flow.tagview.step.1': 'Abrís el buscador global (Ctrl+K) desde cualquier pantalla.',
  'home.flow.tagview.step.2':
    'Escribís tag:<nombre> — aparece arriba de los resultados "Ver todo lo de #tag". Clickearlo te lleva a la vista del tag.',
  'home.flow.tagview.step.3':
    'Ahí ves todo lo asociado al tag: stickies del muro, posters del wallboard, libros de la estantería, cuadros del museo, escritos, tareas — cada uno con su card visual real, no una lista genérica. Click en cualquiera te lleva al lugar donde vive. Lo mismo se alcanza clickeando un tag directo desde /tags.',

  'home.entity.notes.purpose':
    'Muro de stickies en columnas (tipo Pinterest). Cada nota es un sticky de formato libre que ocupa lo que necesita. Chips de filtro arriba para acotar el muro.',
  'home.entity.notes.step.1':
    'Apretás Alt+N o la card "nueva" inline arriba del muro — aparece un sticky nuevo listo para tipear.',
  'home.entity.notes.step.2':
    'Escribís — TipTap te da lo justo (negrita, lista, link). El sticky crece con el contenido.',
  'home.entity.notes.step.3':
    'Le agregás tags desde el selector lateral. El sticky queda etiquetado y los chips de filtro de arriba lo levantan al activarlos.',
  'home.entity.notes.step.4':
    'La encontrás con Ctrl+K (palette global), filtrando por chip de tag, o con Ctrl+P / "/" para acotar el árbol lateral.',

  'home.entity.tasks.purpose':
    'Jardín de tres canteros: hoy = floración, esta semana = brote, backlog = semilla. Trasplantás entre canteros (DnD o Shift+←/→) y cosechás cuando terminás.',
  'home.entity.tasks.step.1':
    'Plantás una tarea en un cantero. Las de "hoy" florecen, las de la semana son brotes, el backlog son semillas.',
  'home.entity.tasks.step.2':
    'Si tiene fecha concreta, se la asignás — aparece automáticamente en el calendario y se ubica en el cantero correcto.',
  'home.entity.tasks.step.3':
    'Mientras trabajás, la trasplantás de cantero con DnD (arrastrar la planta) o desde el teclado con Shift+←/→.',
  'home.entity.tasks.step.4':
    'Cuando la terminás, la cosechás — la flor se cae al canasto y el cambio queda commiteado al historial.',

  'home.entity.goals.purpose':
    'Wallboard tipográfico: posters grandes en grid auto-fit. Cada objetivo grita su meta en letra grande. Hero create arriba + filtros.',
  'home.entity.goals.step.1':
    'Desde el hero create, escribís la meta en una línea y se imprime como poster nuevo en el wallboard.',
  'home.entity.goals.step.2':
    'Queda colgado, en grande, cada vez que abrís /goals — recordatorio constante de a dónde vas.',
  'home.entity.goals.step.3':
    'Editás el poster cuando cambian las condiciones. Cuando lo lográs (o lo descartás), lo bajás del wallboard.',

  'home.entity.lists.purpose':
    'Pizarra-directorio: chalkboard con rail A–Z + tags. Click en una lista abre su pizarra individual con paleta de tizas, goma y capas (ocultar/lock/reordenar).',
  'home.entity.lists.step.1':
    'En el chalkboard armás una lista nueva — su nombre se suma al rail A–Z lateral.',
  'home.entity.lists.step.2':
    'Click en su nombre del rail abre la pizarra individual: el editor con los ítems escritos arriba.',
  'home.entity.lists.step.3':
    'Activás el toggle "modo tiza" en la barra: el cursor agarra la tiza, elegís color, y dibujás capas encima del body.',
  'home.entity.lists.step.4':
    'Las capas se nombran, se ocultan, se bloquean y se reordenan desde el panel lateral de capas. Todo persiste en el JSON de la lista.',

  'home.entity.writings.purpose':
    'Biblioteca de borrador: shelf de cards tipográficas con cada escrito. Click en una card abre el editor full-bleed centrado, sólo vos y el texto.',
  'home.entity.writings.step.1':
    'En el shelf, una card "nuevo escrito" arranca la pieza. Le ponés título y entrás.',
  'home.entity.writings.step.2':
    'Se abre el editor full-bleed: ancho de lectura cómodo, fondo sin distracciones, sin paneles a los costados.',
  'home.entity.writings.step.3':
    'Mientras escribís, autosave cada ~2.5 seg + auto-commit a git local capturan snapshots solos.',
  'home.entity.writings.step.4':
    'Si rompiste el flow, /history te deja ver el diff y restaurar una versión anterior.',

  'home.entity.books.purpose':
    'Estantería de libros con estantes nombrados (Filosofía, Pendientes, etc). El lector tiene page-turn 3D con paper bend real cuando das vuelta la página.',
  'home.entity.books.step.1':
    'Subís un libro arrastrándolo a la estantería. Aparece como lomo + portada en algún estante.',
  'home.entity.books.step.2':
    'Lo mové entre estantes con DnD. Ajustás la densidad del estante para ver más o menos libros por fila.',
  'home.entity.books.step.3':
    "Click en el libro abre el lector con flip 3D real. PageUp/Down pasa página, Alt+←/→ salta de capítulo, Ctrl+. activa focus mode, Ctrl+' abre el índice.",
  'home.entity.books.step.4':
    'Si querés tomar notas mientras leés, hoy hay que volver a /notes (rail lateral) y crear el sticky ahí — el quick-capture cross-section está en próximamente.',

  'home.entity.images.purpose':
    'Museo con planta de varios cuartos. Cada galería es una sala, las imágenes son cuadros colgados en las paredes, un mini-mapa abajo te ubica.',
  'home.entity.images.step.1':
    'Creás una sala nueva — aparece en la planta del museo como un cuarto más.',
  'home.entity.images.step.2':
    'Subís imágenes arrastrándolas a la sala — se cuelgan automáticamente en las paredes; los cuartos se auto-paginan si hay muchas.',
  'home.entity.images.step.3':
    'Navegás entre salas desde el mini-mapa o caminando por la planta. Las imágenes son referenciables desde otras entidades (lo que adjuntás es la referencia, no copia).',

  'home.entity.files.purpose':
    'Pared de lockers numerados. Cada archivo ocupa un locker; el color del frente lo da el primer tag. Apertura inline si hay pocos, overlay si hay muchos.',
  'home.entity.files.step.1':
    'Subís un archivo arrastrándolo a /files — se le asigna un locker numerado.',
  'home.entity.files.step.2':
    'Le ponés tags — el primer tag pinta el frente del locker para que lo identifiques de un vistazo.',
  'home.entity.files.step.3':
    'Click abre el locker: inline si entran (≤6), overlay si son muchos. Descargás o abrís el archivo desde ahí.',

  'home.entity.music.purpose':
    'Membrana resonante: superficie central que vibra en vivo con tu audio (FFT real). Izquierda biblioteca de álbumes ID3, derecha cola, abajo waveform. La UI no miente — todo lo visible deriva de datos reales.',
  'home.entity.music.step.1':
    'Subís MP3s al workspace. La app lee los tags ID3 y arma los álbumes en la biblioteca de la izquierda. Tracks sin ID3 caen en bucket "Sin álbum" (honesto, no inventa).',
  'home.entity.music.step.2':
    'Click en un álbum carga sus tracks en la cola lateral derecha. Las playlists propias viven en una tab alternable.',
  'home.entity.music.step.3':
    'Le das play: la superficie central empieza a vibrar con el audio real (patrón espectral del FFT), el waveform inferior dibuja la forma de onda, la barra de progreso avanza.',
  'home.entity.music.step.4':
    'Si salís de /music, los controles siguen en la mini-barra inferior global. Volvés a la membrana cuando querés.',

  'home.entity.calendar.purpose':
    'Vista temporal unificada del cerebro. v1 actual: grilla mes/año con día expandible. v2 planificado: mesa de luz con acetatos apilables (mes) + agenda de cuero (semana/día) — pendiente.',
  'home.entity.calendar.step.1':
    'Abrís /calendar — vista mensual por default. Cambiás a vista anual desde la toolbar para ver el año en mini-meses.',
  'home.entity.calendar.step.2':
    'Click en un día abre un modal con todo lo que tiene fecha ese día: tareas, recordatorios, eventos. Filtrás por tipo desde la barra.',
  'home.entity.calendar.step.3':
    'Desde el modal del día creás entrada nueva (tarea o recordatorio) que ya nace con esa fecha.',

  'home.entity.reminders.purpose':
    'Palomar de jaulas de madera con palomas mensajeras. Cada recordatorio es una paloma con un papelito enrollado; la puerta de la jaula se abre más conforme se acerca la hora.',
  'home.entity.reminders.step.1':
    'Creás un recordatorio: escribís el papelito, se enrolla y una paloma nueva ocupa una jaula. Anillo de colores = recurrente; transparente = puntual.',
  'home.entity.reminders.step.2':
    'Conforme se acerca la hora, la puerta de la jaula se abre cada vez más. Los vencidos sin atender se acumulan en la repisa, cansados.',
  'home.entity.reminders.step.3':
    'Al sonar, la paloma sale volando (ruta wandering por toda la pantalla), picotea el ícono del rail, y vuelve a la jaula (recurrente) o cae rotando (puntual). Filtros por fecha/nombre arriba para no perderse cuando hay muchas.',

  'home.entity.search.title': 'Búsqueda global',
  'home.entity.search.purpose':
    'Ctrl+K abre el palette que cruza todas las entidades. Índice incremental en IndexedDB. Ctrl+P (o "/") focusea el filtro del árbol lateral.',
  'home.entity.search.step.1': 'Apretás Ctrl+K en cualquier pantalla para el palette global.',
  'home.entity.search.step.2': 'Tipeás texto libre. Los resultados se mezclan por tipo y match.',
  'home.entity.search.step.3':
    'Para filtrar por tag, agregás un token tag:nombre (ej: "ideas tag:libro").',
  'home.entity.search.step.4':
    'Navegás con flechas y abrís con Enter. Para acotar dentro del árbol, usá Ctrl+P o "/".',

  'home.entity.history.purpose':
    'Línea de tiempo de cambios. Cada modificación queda commiteada en git local; podés navegar y restaurar.',
  'home.entity.history.step.1': 'Abrís /history. Ves todos los snapshots ordenados por tiempo.',
  'home.entity.history.step.2': 'Filtrás por entidad, por rango de fecha, o por mensaje.',
  'home.entity.history.step.3': 'Click en un snapshot te muestra el diff contra el actual.',
  'home.entity.history.step.4':
    'Botón "restaurar" trae esa versión al estado actual (sin perder la actual: queda en el historial).',

  'home.entity.variants.purpose':
    'Ramas paralelas del cerebro. Útil para explorar versiones alternativas sin tocar la original.',
  'home.entity.variants.step.1':
    'En /variants creás una variante con nombre (ej: "borrador-libro-v2").',
  'home.entity.variants.step.2': 'La activás — todo lo que edites queda en esa rama.',
  'home.entity.variants.step.3': 'Volvés a la original cuando querés. Las variantes coexisten.',
  'home.entity.variants.step.4':
    'Cuando decidís, mergeás los cambios a la original o descartás la variante.',

  'home.entity.trash.purpose':
    'Grid visual de cards con preview de cada entidad borrada. Filtro por tipo arriba, búsqueda por nombre, retención de 30 días antes de purga automática.',
  'home.entity.trash.step.1':
    'Borrás cualquier entidad — su card aparece en /trash con preview de su contenido. No se elimina del disco.',
  'home.entity.trash.step.2':
    'Filtrás por tipo (notas, tareas, etc) o buscás por nombre. Click en una card abre el modal de detalle con opción de restaurar.',
  'home.entity.trash.step.3':
    'Vaciás manualmente cuando querés. A los 30 días, cada card se purga sola (el countdown se muestra en la card).',

  'home.entity.sync.title': 'Sincronización',
  'home.entity.sync.purpose':
    'Backup off-site opcional a un repo Git privado. Auto-commit local siempre activo; push manual o automático.',
  'home.entity.sync.step.1':
    'En /sync configurás el remoto (URL del repo Git privado + credenciales).',
  'home.entity.sync.step.2':
    'El auto-commit local sigue funcionando como siempre, sin tocar el remoto.',
  'home.entity.sync.step.3':
    'Pusheás manual cuando querés, o activás auto-push con throttle (mínimo X minutos entre pushes).',
  'home.entity.sync.step.4':
    'Si el remoto diverge (otro dispositivo pusheó), un banner te avisa y te lleva al merge.',

  'home.entity.settings.purpose':
    'Tabs verticales sticky en la izquierda + panel de la sección activa a la derecha. Tema, idioma, comportamiento — todo persiste en tu carpeta.',
  'home.entity.settings.step.1': 'Abrís /settings desde el ícono del engranaje en el rail.',
  'home.entity.settings.step.2':
    'Elegís una tab de la izquierda (tema, sync, autosave, etc) — el panel derecho cambia a esa sección.',
  'home.entity.settings.step.3':
    'Ajustás y los cambios se aplican al instante. Persisten al volver a abrir la app (config en disco, temas custom en IndexedDB).',

  'home.entity.shortcuts.title': 'Atajos de teclado',
  'home.entity.shortcuts.purpose':
    'Casi todo es accesible por teclado. Hay un diálogo con la lista completa cubriendo cada sección.',
  'home.entity.shortcuts.step.1': 'Apretás "?" en cualquier pantalla — abre el diálogo de ayuda.',
  'home.entity.shortcuts.step.2': 'Ves todos los combos registrados con su descripción.',
  'home.entity.shortcuts.step.3': 'Cerrás con Escape y volvés a lo tuyo.',

  'dev.title': 'Panel de desarrollo',
  'dev.compaction.title': 'Compactación del historial',
  'dev.compaction.label': 'Forzar una pasada ahora',
  'dev.compaction.hint':
    'Corre CompactionSchedulerService.runOnce({ ignoreThreshold: true }) sobre todas las ramas del workspace, ignorando el umbral configurado. Las demás barreras (in-flight, divergencia remota, remote-gated) siguen aplicando.',
  'dev.compaction.status':
    'Rama más pesada vista hasta ahora: {count} commits · umbral actual: {threshold}',
  'dev.compaction.button': 'Compactar ahora',
  'dev.compaction.button.busy': 'Compactando…',
  'dev.compaction.done': 'Pasada terminada.',
} as const;

export type EsDictionary = typeof es;
export type TranslationKey = keyof EsDictionary;
