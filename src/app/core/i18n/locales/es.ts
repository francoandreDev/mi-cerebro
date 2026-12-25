// Flat dictionary. Keys are dot-paths grouped by domain.
// New strings always land here first; never inline a literal in a template.

import { backupEs } from './es/backup';
import { booksEs } from './es/books';
import { editorEs } from './es/editor';
import { mediaEs } from './es/media';
import { musicEs } from './es/music';
import { shellEs } from './es/shell';
import { tasksEs } from './es/tasks';
import { todayEs } from './es/today';
import { writingEs } from './es/writing';

export const es = {
  'app.name': 'mi cerebro',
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

  'onboarding.unsupported.title': 'Navegador no compatible',
  'onboarding.unsupported.message':
    'mi-cerebro usa una API que sólo está en Chrome, Edge, Vivaldi o Brave. Abrila desde uno de esos.',
  'onboarding.foreign.title': 'Esta carpeta tiene contenido',
  'onboarding.foreign.message':
    'Encontré archivos que no son de mi-cerebro. Puedo inicializar acá sin tocarlos, o elegir otra carpeta.',
  'onboarding.foreign.initHere': 'Inicializar acá',
  'onboarding.initializing': 'Preparando tu carpeta...',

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

  'versioning.status.none': 'Todavía no se guardó ninguna versión',
  'versioning.status.committing': 'Guardando versión…',
  'versioning.status.lastCommit': 'Última versión guardada: {when}',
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
  'versioning.history.loading': 'Cargando historial…',
  'versioning.history.empty': 'Todavía no hay versiones guardadas.',
  'versioning.history.selectACommit': 'Elegí una versión a la izquierda.',
  'versioning.history.diffLoading': 'Cargando cambios…',
  'versioning.history.diffEmpty': 'Sin cambios respecto a la versión anterior.',
  'versioning.history.summary.totalOne': '1 entidad',
  'versioning.history.summary.totalMany': '{n} entidades',
  'versioning.history.summary.groupByType': 'Agrupar por tipo',
  'versioning.history.summary.group.notes': 'Notas',
  'versioning.history.summary.group.tasks': 'Tareas',
  'versioning.history.summary.group.books': 'Libros',
  'versioning.history.summary.group.drafts': 'Borradores',
  'versioning.history.summary.group.comments': 'Comentarios',
  'versioning.history.summary.group.meta': 'Sistema',
  'versioning.history.summary.group.other': 'Otros',
  'versioning.history.search.placeholder.panorama': 'Buscar una cumbre',
  'versioning.history.search.placeholder.strata': 'Buscar veta en el yacimiento…',
  'versioning.history.search.placeholder.detail': 'Buscar polaroid en el cordel…',
  'versioning.history.search.clear': 'Limpiar búsqueda',
  'versioning.history.search.noMatches': 'Sin coincidencias para "{q}".',
  'versioning.history.field.title': 'Título',
  'versioning.history.field.body': 'Cuerpo',
  'versioning.history.field.tags': 'Etiquetas',
  'versioning.history.field.userFields': 'Campos',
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
  'versioning.history.autoGroup.chip': '{n} guardados automáticos',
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
  'versioning.history.restoreCommit': 'Restaurar todo a esta versión',
  'versioning.history.restoreCommitPrompt':
    'Vas a restaurar TODO el workspace a la versión del commit {shortOid}.\n\nVoy a guardar un autocommit «before-restore» como red de seguridad antes de tocar nada — siempre podés volver atrás eligiendo ese punto.\n\nEscribí «{shortOid}» para confirmar:',
  'versioning.history.restoreCommitMismatch': 'Texto incorrecto, no se restauró nada.',
  'versioning.history.restoringCommit': 'Restaurando versión…',

  'versioning.history.milestone.mark': 'Marcar este punto',
  'versioning.history.milestone.rename': 'Renombrar hito',
  'versioning.history.milestone.delete': 'Eliminar hito',
  'versioning.history.milestone.namePrompt': 'Nombre del milestone (ej. "antes de refactor X"):',
  'versioning.history.milestone.descriptionPrompt': 'Descripción opcional (Enter para saltar):',
  'versioning.history.milestone.deleteConfirm':
    '¿Eliminar el milestone "{name}"? El commit sigue ahí, sólo se quita la marca.',
  'versioning.history.milestone.confirm.delete.title': 'Eliminar hito',
  'versioning.history.milestone.confirm.delete.confirm': 'Sí, eliminar',
  'versioning.history.milestone.confirm.cancel': 'Cancelar',
  'versioning.history.milestone.confirm.mark.confirm': 'Marcar',
  'versioning.history.milestone.collisionTitle': 'Ya existe un milestone llamado "{name}"',
  'versioning.history.milestone.collisionBody': 'Apunta al commit {shortOid}. ¿Qué hacemos?',
  'versioning.history.milestone.collisionUseOther': 'Usar otro nombre',
  'versioning.history.milestone.collisionMoveHere': 'Mover el milestone existente a este commit',
  'versioning.history.milestone.collisionCancel': 'Cancelar',
  'versioning.history.milestone.onlyMilestones': 'Solo hitos',
  'versioning.history.facet.label': 'Facetas',
  'versioning.history.facet.main': 'Principal',
  'versioning.history.facet.comments': 'Comentarios',
  'versioning.history.facet.draft': 'Borrador',
  'versioning.history.milestone.bandLabel': 'Hito',
  'versioning.history.stratum.countTitle': '{n} versiones en total',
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
  'versioning.history.merge.chip': 'merge',
  'versioning.history.merge.leader': 'Merge: {n} entradas desde "{from}" hacia "{into}"',
  'versioning.history.merge.leaderUnknown': 'Merge: {n} entradas',
  'versioning.history.zoom.label': 'Zoom',
  'versioning.history.zoom.panorama': 'Cordillera',
  'versioning.history.zoom.strata': 'Estratos',
  'versioning.history.zoom.detail': 'Cordel',
  'versioning.history.zoom.panoramaTitle': 'Panorámica: un año en un vistazo',
  'versioning.history.zoom.backTo.panorama': 'Subir a la cordillera',
  'versioning.history.zoom.backTo.strata': 'Volver al yacimiento',
  'versioning.history.zoom.shortcutIn': 'Zoom in en /historial',
  'versioning.history.zoom.shortcutOut': 'Zoom out en /historial',
  'versioning.history.zoom.shortcutUp': 'Salir del zoom actual (subir)',
  'versioning.history.constellation.toggle': 'Ver constelación',
  'versioning.history.constellation.title': 'Constelación',
  'versioning.history.constellation.subtitle':
    'Vista secundaria: ritmo de trabajo en vez de versiones sueltas. Cada estrella es un día: el tamaño es cuántas versiones tuvo, la posición horizontal es cuándo. No es navegable: para ver una versión puntual, volvé a cordillera, estratos o cordel.',
  'versioning.history.constellation.close': 'Cerrar constelación',
  'versioning.history.constellation.loading': 'Cargando constelación…',
  'versioning.history.constellation.empty':
    'Todavía no hay versiones para dibujar una constelación.',
  'versioning.history.constellation.statDays': '{n} días con actividad',
  'versioning.history.constellation.statCommits': '{n} versiones en total',
  'versioning.history.constellation.statPeak': 'Pico: {n} versiones el {date}',
  'versioning.history.zoom.legend.aria': 'Referencia de niveles de zoom',
  'versioning.history.zoom.legend.panorama': 'todo el año, un pico por día',
  'versioning.history.zoom.legend.strata': 'las versiones agrupadas por fecha',
  'versioning.history.zoom.legend.detail': 'una foto por cada versión',
  'versioning.history.nav.shortcutPrev': 'Hito o versión anterior en el año completo',
  'versioning.history.nav.shortcutNext': 'Hito o versión siguiente en el año completo',
  'versioning.history.panorama.loading': 'Levantando el paisaje…',
  'versioning.history.panorama.empty':
    'Todavía no hay cumbres que dibujar. Trabajá un rato y volvé.',
  'versioning.history.panorama.columnTitle': '{date} · {n} hallazgos',
  'versioning.history.panorama.zoomIntoDayHint':
    'Doble clic en una cumbre para bajar al corte de ese día.',
  'versioning.history.panorama.perDayScale': '{n}/día',
  'versioning.history.panorama.headMarker': 'Estás acá',
  'versioning.history.panorama.explorer':
    'Estás mirando desde acá. Tocá otra cumbre para que el naturalista camine hasta allá.',
  'versioning.history.panorama.rangeTotalOne': '1 hallazgo en esta cumbre',
  'versioning.history.panorama.rangeTotalMany': '{n} hallazgos en esta cumbre',
  'versioning.history.panorama.noSelection': 'Tocá una cumbre para leer sus notas de campo.',
  'versioning.history.panorama.zoomToStrata': 'Bajar al corte',
  'versioning.history.panorama.fossilsInRangeOne': '1 fósil hallado en el rango',
  'versioning.history.panorama.fossilsInRangeMany': '{n} fósiles hallados en el rango',
  'versioning.history.panorama.facetShare': '{facet}: {n} ({pct}%)',
  'versioning.history.detail.zoomHint':
    'Doble clic en una foto para examinar sus cambios en la mesa.',
  'versioning.history.detail.revealing': 'Revelando {n} de {m}',
  'versioning.history.detail.polaroidFossil': '⚑ {name}',
  'versioning.history.detail.empty': 'No hay versiones para tender en el cordel.',

  'variants.switching.title': 'Cambiando a {name}…',
  'variants.switching.detail': 'Se guarda lo de "{from}" y se abre "{to}".',
  'variants.stale.banner':
    'Otra pestaña cambió a la variante "{name}". Esta pestaña quedó desactualizada.',
  'variants.stale.reload': 'Recargar',

  'variants.page.title': 'Variantes',
  'variants.action.manage': 'Gestionar variantes…',

  'errors.ver.010.title': 'No se pudo aplicar el merge',
  'errors.ver.010.message':
    'Un commit del merge falló. Los commits previos quedaron aplicados; el snapshot pre-merge sigue disponible para revertir desde /history.',
  'errors.ver.011.title': 'Entidad cambió externamente',
  'errors.ver.011.message':
    'Una entidad cambió en el destino entre la preview y el commit. Refrescá la página de merge para volver a calcular las diferencias.',
  'errors.ver.012.title': 'Merge-Group inconsistente',
  'errors.ver.012.message':
    'Detecté commits con el mismo Merge-Group pero datos contradictorios en su trailer. Reportalo — no es esperable.',

  'notes.title': 'Notas',
  'notes.new': 'Nueva nota',
  'notes.untitledTitle': 'Sin título',
  'notes.empty': 'Todavía no hay notas',
  'notes.placeholderTitle': 'Título...',
  'notes.placeholderBody': 'Escribí algo...',
  'notes.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'notes.delete': 'Eliminar',
  'notes.confirm.delete.title': 'Mover nota a la papelera',
  'notes.confirm.delete.confirm': 'Sí, mover',
  'notes.confirm.cancel': 'Cancelar',
  'notes.scheduledFor': 'Fecha (aparece en el calendario)',
  'notes.selectOne': 'Elegí una nota o creá una nueva.',
  'notes.wall.searchPlaceholder': 'Buscar en notas...',
  'notes.wall.searchAria': 'Buscar notas',
  'notes.wall.filtersClear': 'Quitar filtros',
  'notes.wall.tagsLabel': 'Filtrar por etiquetas',
  'notes.wall.noMatch': 'Ninguna nota coincide con el filtro.',
  'notes.wall.newPlaceholder': 'Escribí algo y Enter',
  'notes.wall.newAria': 'Crear nueva nota',
  'notes.wall.density.toCompact': 'Vista compacta',
  'notes.wall.showMore': 'Mostrar más notas',
  'notes.wall.deleteAria': 'Eliminar nota {title}',

  'notes.tutorial.compose.title': 'Escribí y apretá Enter: así nace una nota',
  'notes.tutorial.compose.body':
    'Lo que escribas acá pasa a ser el título de una nota nueva, arriba de la lista. No hace falta elegir carpeta ni etiquetas.',
  'notes.tutorial.format.title': 'La nota elegida se lee y se edita acá mismo',
  'notes.tutorial.format.body':
    'Hacé clic en cualquier nota de la lista para verla al costado. En pantallas angostas se abre completa. El formato aparece al seleccionar texto.',
  'notes.tutorial.tags.title': 'Las etiquetas filtran la lista',
  'notes.tutorial.tags.body':
    'Este botón muestra las etiquetas que ya usaste: tocá una o más para ver solo esas notas. Para etiquetar una nota, abrila y usá la columna de datos.',
  'notes.tutorial.search.title': 'Buscar filtra las notas de esta carpeta',
  'notes.tutorial.search.body':
    'Busca por título y contenido mientras escribís. Para buscar en toda la app usá Ctrl+K (o Cmd+K) desde cualquier pantalla.',

  'notes.tutorial.flow.essentials': 'Notas: lo esencial',
  'notes.tutorial.flow.folders': 'Organizar en carpetas',
  'notes.tutorial.flow.editorAdvanced': 'Editor: formato avanzado',
  'notes.tutorial.flow.drafts': 'Comentarios y borradores',

  'notes.tutorial.folders.create.title': 'Creá una carpeta',
  'notes.tutorial.folders.create.body':
    'Agrupá notas por tema o proyecto. Cuando haya al menos una carpeta, arriba de la lista vas a ver dónde estás parado.',
  'notes.tutorial.folders.open.title': 'Entrá a una carpeta con click',
  'notes.tutorial.folders.open.body':
    'La lista muestra solo las notas que viven dentro de esa carpeta.',
  'notes.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'notes.tutorial.folders.manage.body':
    'Abrí este menú sobre cualquier subcarpeta para renombrarla, moverla dentro de otra, o eliminarla.',
  'notes.tutorial.folders.manage.moreDetail':
    'Las notas nuevas se guardan en la carpeta que tengas abierta.',
  'notes.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'notes.tutorial.folders.navigate.body':
    'Click en "Raíz" o en cualquier carpeta intermedia del breadcrumb salta directo a ese nivel, sin ir carpeta por carpeta.',
  'notes.tutorial.folders.schedule.title': 'Esta fecha programa la nota',
  'notes.tutorial.folders.schedule.body':
    'Elegí una fecha para que la nota aparezca en el calendario ese día — misma idea que organizarla en carpetas, pero en el tiempo en vez de en el espacio.',

  'notes.tutorial.editorAdvanced.format.title': 'Seleccioná texto y aparece el formato',
  'notes.tutorial.editorAdvanced.format.body':
    'Negrita, cursiva, título, lista, resaltado y vínculo salen al lado de lo que marcaste.',
  'notes.tutorial.editorAdvanced.format.moreDetail':
    'Los tres puntos de ese menú suman subtítulos, cita, lista numerada, comentar y proponer un cambio. Con el teclado, Alt+F10 te lleva al menú.',
  'notes.tutorial.editorAdvanced.structure.title': 'El separador de escena corta el texto',
  'notes.tutorial.editorAdvanced.structure.body':
    'Marca un corte visual dentro de la nota, sin crear una nota nueva.',
  'notes.tutorial.editorAdvanced.structure.moreDetail':
    'Más abajo, el modo foco (Alt+Shift+F) oculta todo salvo el texto, y el modo máquina de escribir atenúa lo que no estás escribiendo.',
  'notes.tutorial.editorAdvanced.image.title': 'Insertar imagen usa tus galerías',
  'notes.tutorial.editorAdvanced.image.body':
    'Abre el selector de imágenes ya subidas a tu galería para insertarlas en el texto.',

  'notes.tutorial.drafts.comment.title': 'Alt+C comenta la selección',
  'notes.tutorial.drafts.comment.body':
    'Seleccioná texto y probá Alt+C — deja un comentario anclado a esa selección, sin modificar el texto.',
  'notes.tutorial.drafts.propose.title': 'Alt+P propone un cambio',
  'notes.tutorial.drafts.propose.body':
    'Seleccioná texto y probá Alt+P — abre un borrador de reemplazo que podés aceptar o descartar después, a diferencia del comentario que no toca el texto.',
  'notes.tutorial.drafts.combinedView.title':
    'Mostrar comentarios y cambios los dibuja sobre el texto',
  'notes.tutorial.drafts.combinedView.body':
    'Con esta opción prendida ves las nubes de comentarios y las marcas de borrador; apagala para leer el texto limpio.',
  'notes.tutorial.drafts.index.title': 'Comentarios abre la lista completa',
  'notes.tutorial.drafts.index.body':
    'Abre un panel con todos los comentarios de la nota, activos y huérfanos, para saltar directo a cualquiera.',
  'notes.tutorial.drafts.index.moreDetail':
    '«Borradores pendientes» hace lo mismo con los cambios que falta aceptar o descartar.',
  'notes.tutorial.drafts.lock.title': 'Otra pestaña puede estar editando esta misma nota',
  'notes.tutorial.drafts.lock.body':
    'Si abrís la misma nota en dos pestañas, la segunda ve este aviso: puede quedarse en modo lectura o tomar control (lo que cierra la primera pestaña).',

  'tags.placeholder': 'Agregar etiqueta...',
  'tags.createPrefix': 'Crear',
  'tags.empty':
    'Se crean al etiquetar una nota, una tarea, una meta o cualquier otra cosa, y aparecen acá solas.',

  'tags.page.title': 'Etiquetas',
  'tags.tutorial.flow.essentials': 'Etiquetas: lo esencial',
  'tags.tutorial.flow.organize': 'Organizar etiquetas',
  'tags.tutorial.origin.body':
    'Las etiquetas se crean desde cualquier entidad (notas, tareas, metas, etc), no desde acá. Esta pantalla es el listado centralizado de todas las que ya existen en tu workspace.',
  'tags.tutorial.filter.title': 'Filtrar etiquetas',
  'tags.tutorial.filter.body': 'Escribí acá para encontrar una etiqueta por nombre en la lista.',
  'tags.tutorial.filter.moreDetail':
    'El filtro ignora mayúsculas y acentos, y coincide con cualquier parte del nombre — no hace falta escribirlo completo ni exacto.',
  'tags.tutorial.detail.title': 'Ver dónde se usa una etiqueta',
  'tags.tutorial.detail.body':
    'Elegí una etiqueta y al lado aparece todo lo que la usa, agrupado por tipo. La barra compara cuánto se usa cada una.',
  'tags.tutorial.organize.recolor.title': 'Recolorear una etiqueta',
  'tags.tutorial.organize.recolor.body':
    'El punto de color abre una paleta — el nuevo color se aplica a la etiqueta en todas las entidades que la usan.',
  'tags.tutorial.organize.rename.title': 'Renombrar una etiqueta',
  'tags.tutorial.organize.rename.body':
    '"Renombrar" vuelve editable el nombre. Enter confirma, Escape cancela.',
  'tags.tutorial.organize.merge.title': 'Combinar dos etiquetas',
  'tags.tutorial.organize.merge.body':
    '"Combinar" abre un selector de destino: la etiqueta abierta desaparece y todo lo que la usaba pasa a usar la que elijas. Es irreversible — la app te pide confirmación antes de aplicarlo.',
  'tags.tutorial.organize.delete.title': 'Eliminar una etiqueta',
  'tags.tutorial.organize.delete.body':
    'Eliminar la quita de todas las entidades que la usan (el número de la fila te dice cuántas). También pide confirmación antes de aplicarse.',
  'tags.page.filterPlaceholder': 'Filtrar etiquetas',
  'tags.page.noMatch': 'Ninguna etiqueta coincide con el filtro.',
  'tags.page.merge': 'Combinar',
  'tags.page.delete': 'Eliminar',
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

  'tags.detail.back': 'Todas las etiquetas',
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

  'tasks.title': 'Tareas',
  'tasks.new': 'Nueva tarea',
  'tasks.untitledTitle': 'Sin título',
  'tasks.placeholderTitle': 'Título...',
  'tasks.placeholderBody': 'Notas, contexto, sub-pasos...',
  'tasks.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'tasks.delete': 'Eliminar',
  'tasks.confirm.delete.title': 'Mover tarea a la papelera',
  'tasks.confirm.delete.confirm': 'Sí, mover',
  'tasks.confirm.cancel': 'Cancelar',
  'tasks.selectOne': 'Elegí una tarea o creá una nueva.',
  'tasks.due.label': 'Fechas',
  'tasks.due.add': 'Agregar fecha',
  'tasks.reminder.toggleLabel': 'Recordarme esta tarea',
  'tasks.reminder.toggleHint':
    'Crea un recordatorio automático que se acerca a vos a medida que se acerca la fecha.',
  'tasks.lock.foreign.title': 'Esta tarea está abierta en otra pestaña',
  'tasks.lock.foreign.message':
    'Para evitar pisar cambios, esta tarea está en modo lectura. Podés tomar control para empezar a editar acá.',
  'tasks.lock.foreign.readonly': 'Abrir solo lectura',
  'tasks.lock.foreign.takeover': 'Tomar control',
  'tasks.lock.evicted.title': 'Otra ventana tomó el control',
  'tasks.lock.evicted.message':
    'Otra pestaña empezó a editar esta tarea. Tu vista quedó en modo lectura.',
  'tasks.lock.evicted.dismiss': 'Entendido',

  'tasks.board.noMatch': 'Sin coincidencias.',
  'tasks.board.bucket.today.title': 'Hoy',
  'tasks.board.bucket.week.title': 'Esta semana',
  'tasks.board.bucket.backlog.title': 'Después',

  'tasks.garden.empty.today': 'Nada para hoy.',
  'tasks.garden.empty.week': 'Nada para esta semana.',
  'tasks.garden.empty.backlog': 'Nada para más adelante.',
  'tasks.garden.aria.transplanted': '{title} pasó a {stage}',
  'tasks.garden.aria.harvested': '{title} marcada como hecha',
  'tasks.garden.aria.watered': '{title} subió un puesto',
  'tasks.garden.openPatio': 'Ver patio',
  'tasks.garden.legend.aria': 'Qué significan las plantas',
  'tasks.garden.legend.bloom': 'Tarea de hoy, con el color de su etiqueta',
  'tasks.garden.legend.tree': 'En el patio: vivió 14 días o más',

  'tasks.tutorial.compose.title': 'Escribí una tarea y apretá Enter',
  'tasks.tutorial.compose.body': 'Se guarda al instante. Sin fecha queda en «Después».',
  'tasks.tutorial.date.title': 'La fecha puede ir en el mismo texto',
  'tasks.tutorial.date.body':
    'Terminá con «hoy», «mañana», «el viernes», «en 3 días» o «30/12» y la tarea cae sola en su columna.',
  'tasks.tutorial.date.moreDetail':
    'Al abrir una tarea podés cambiarle la fecha o sumarle otras. También aparece en el Calendario.',
  'tasks.tutorial.transplant.title': 'Shift + flecha la cambia de columna',
  'tasks.tutorial.transplant.body':
    'Con una tarea enfocada, Shift + → la pasa a la columna siguiente y Shift + ← a la anterior. Su fecha cambia con ella.',
  'tasks.tutorial.transplantDrag.title': 'También podés arrastrarla',
  'tasks.tutorial.transplantDrag.body':
    'Tomá una tarea y soltala en otra columna. Es lo mismo que Shift + flecha.',
  'tasks.tutorial.harvest.title': 'El círculo la marca como hecha',
  'tasks.tutorial.harvest.body': 'La tarea baja a la tierra y suma a las cosechadas de hoy.',
  'tasks.tutorial.water.title': 'El menú de cada tarea',
  'tasks.tutorial.water.body':
    'Desde acá la movés, la borrás o la regás. Regar la sube un puesto entre las que tienen la misma fecha.',
  'tasks.tutorial.viewToggle.title': 'Jardín o lista',
  'tasks.tutorial.viewToggle.body':
    'La lista muestra lo mismo en filas. En las dos vistas J y K mueven el cursor, Espacio marca como hecha, E abre y Supr borra.',

  'tasks.tutorial.flow.essentials': 'Tareas: lo esencial',
  'tasks.tutorial.flow.folders': 'Organizar en carpetas',
  'tasks.tutorial.folders.create.title': 'Creá una carpeta',
  'tasks.tutorial.folders.create.body':
    'Agrupá tareas por tema o proyecto. El breadcrumb te muestra dónde estás parado dentro del árbol.',
  'tasks.tutorial.folders.open.title': 'Entrá a una carpeta con un clic',
  'tasks.tutorial.folders.open.body': 'El jardín pasa a mostrar solo las tareas de esa carpeta.',
  'tasks.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'tasks.tutorial.folders.manage.body':
    'Abrí este menú sobre cualquier subcarpeta para renombrarla, moverla dentro de otra, o eliminarla.',
  'tasks.tutorial.folders.manage.moreDetail':
    'Tareas no tiene arrastrar-y-soltar hacia una carpeta — mover una tarea se hace desde este mismo menú.',
  'tasks.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'tasks.tutorial.folders.navigate.body':
    'Click en "Raíz" o en cualquier carpeta intermedia del breadcrumb salta directo a ese nivel, sin ir carpeta por carpeta.',
  'tasks.tutorial.flow.patio': 'Patio: archivo de cosechas',
  'tasks.tutorial.patio.intro.title': 'Acá queda lo que ya hiciste',
  'tasks.tutorial.patio.intro.body': 'Cada tarea hecha, agrupada por mes.',
  'tasks.tutorial.patio.shape.title': 'Flor o árbol, según cuánto vivió',
  'tasks.tutorial.patio.shape.body':
    'Las que pasaron 14 días o más en Hoy antes de hacerse quedan como árbol.',
  'tasks.tutorial.patio.open.title': 'Un clic la vuelve a abrir',
  'tasks.tutorial.patio.open.body':
    'Desde su página podés leerla o marcarla de nuevo como pendiente.',
  'tasks.tutorial.patio.back.title': 'Volver al jardín',
  'tasks.tutorial.patio.back.body': 'Te lleva de vuelta a Tareas.',

  'tasks.tutorial.flow.editor': 'Editor de tarea completo',
  'tasks.tutorial.editor.reminder.title': 'Aviso para la fecha',
  'tasks.tutorial.editor.reminder.body':
    'Con una fecha puesta, activá «Recordarme esta tarea». Suena cerca de la fecha, con la app abierta.',
  'tasks.tutorial.editor.tags.title': 'Etiquetá la tarea',
  'tasks.tutorial.editor.tags.body':
    'Buscá una etiqueta o creá una nueva. La primera le da color a la flor de la tarea en el jardín.',
  'tasks.tutorial.editor.focus.title': 'Alt+Shift+F: modo foco',
  'tasks.tutorial.editor.focus.body':
    'Esconde los datos y deja solo el texto. El mismo atajo los vuelve a mostrar.',
  'tasks.tutorial.editor.delete.title': 'Borrar manda a la papelera',
  'tasks.tutorial.editor.delete.body':
    'No es definitivo: la tarea va a la papelera y se puede restaurar durante 30 días.',
  'tasks.garden.legend.wilted': 'Más de 3 días en Hoy',

  'tasks.shortcuts.next': 'Fila siguiente',
  'tasks.shortcuts.prev': 'Fila anterior',
  'tasks.shortcuts.open': 'Abrir fila enfocada',
  'tasks.shortcuts.harvest': 'Cosechar fila enfocada',
  'tasks.shortcuts.delete': 'Borrar fila enfocada',

  'tasks.patio.title': 'Patio',
  'tasks.patio.backToGarden': 'Volver al jardín',
  'tasks.patio.empty': 'Las tareas que marques como hechas van a aparecer acá.',
  'tasks.patio.treeLabel': 'Vivió {days} días en Hoy',
  'tasks.patio.openAria': 'Abrir tarea cosechada {title}',
  'tasks.patio.month.format': '{month} {year}',

  'goals.title': 'Metas',
  'goals.new': 'Nueva meta',
  'goals.untitledTitle': 'Sin título',
  'goals.placeholderTitle': 'Título...',
  'goals.placeholderBody': '¿Por qué importa?',
  'goals.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'goals.delete': 'Eliminar',
  'goals.confirm.delete.title': 'Mover meta a la papelera',
  'goals.confirm.delete.confirm': 'Sí, mover',
  'goals.confirm.cancel': 'Cancelar',
  'goals.selectOne': 'Elegí una meta o creá una nueva.',
  'goals.completed.label': 'Completada',
  'goals.deadline.label': 'Plazo',
  'goals.priority.label': 'Prioridad',
  'goals.priority.low': 'Baja',
  'goals.priority.med': 'Media',
  'goals.priority.high': 'Alta',
  'goals.progress.label': 'Progreso',
  'goals.steps.label': 'Pasos',
  'goals.steps.add': 'Agregar un paso',
  'goals.steps.placeholder': 'Paso sin nombre',
  'goals.steps.titleAria': 'Título del paso',
  'goals.editor.canvasHint': 'Tocá cualquier punto del cielo para agregar un paso a esta meta',
  'goals.editor.canvasAria': 'Agregar un paso en el cielo de la meta',
  'goals.editor.newStepPlaceholder': 'Nombre del paso…',
  'goals.editor.newStepAria': 'Nombre del paso nuevo',
  'goals.editor.starMenuAria': 'Acciones del paso',
  'goals.editor.starRename': 'Renombrar',
  'goals.editor.starRemove': 'Quitar',
  'goals.editor.starOpenHint':
    'Clic en una estrella la marca. Clic derecho abre su menú y Shift + clic selecciona varias.',

  'goals.tutorial.flow.essentials': 'Metas: lo esencial',
  'goals.tutorial.flow.constellation': 'Una meta por dentro',
  'goals.tutorial.flow.folders': 'Organizar en carpetas',

  'goals.tutorial.openDetail.title': 'La meta completa',
  'goals.tutorial.openDetail.body':
    'Abrila para escribir por qué importa y ordenar sus estrellas. En el cielo, Shift + clic hace lo mismo.',
  'goals.tutorial.filters.title': 'Buscar, filtrar y ordenar en carpetas',
  'goals.tutorial.filters.body':
    'Este botón muestra la búsqueda, las etiquetas, las carpetas y «Ocultar logradas». En el cielo, lo que no coincide se atenúa.',
  'goals.tutorial.move.title': 'Arrastrá una meta por el cielo',
  'goals.tutorial.move.body': 'Se mueve la constelación entera y su lugar queda guardado.',
  'goals.tutorial.viewToggle.title': 'Cielo o lista',
  'goals.tutorial.viewToggle.body':
    'En las dos vistas J y K mueven el cursor, Espacio marca la meta como lograda, E la abre y Supr la borra.',

  'goals.tutorial.constellation.create.title': 'Un clic en el cielo agrega un paso',
  'goals.tutorial.constellation.create.body':
    'Escribí el nombre ahí mismo y confirmá con Enter. Escape cancela.',
  'goals.tutorial.constellation.drag.title': 'Arrastrá una estrella para ubicarla',
  'goals.tutorial.constellation.drag.body':
    'Su lugar queda guardado y las líneas se acomodan solas.',
  'goals.tutorial.constellation.toggleDone.title': 'Un clic en la estrella marca el paso',
  'goals.tutorial.constellation.toggleDone.body':
    'Hecho queda dorado. Otro clic lo vuelve a pendiente.',
  'goals.tutorial.constellation.rename.title': 'El clic derecho abre su menú',
  'goals.tutorial.constellation.rename.body':
    'Desde ahí podés renombrar el paso, marcarlo o quitarlo.',
  'goals.tutorial.constellation.delete.title': 'Quitá un paso desde su menú',
  'goals.tutorial.constellation.delete.body': '«Quitar» lo borra de la meta.',
  'goals.tutorial.constellation.multiSelect.title': 'Shift + clic selecciona varias',
  'goals.tutorial.constellation.multiSelect.body':
    'También podés arrastrar sobre el cielo vacío para encerrarlas. Un clic afuera cancela la selección.',
  'goals.tutorial.constellation.batchToolbar.title': 'Todos los seleccionados a la vez',
  'goals.tutorial.constellation.batchToolbar.body':
    'Marcá o eliminá los pasos elegidos de una sola vez.',
  'goals.tutorial.constellation.batchToolbar.moreDetail':
    'La cruz cancela la selección sin tocar los pasos.',
  'goals.tutorial.constellation.deadline.title': 'El plazo de la meta',
  'goals.tutorial.constellation.deadline.body': 'Elegí un día y, si hace falta, una hora.',
  'goals.tutorial.constellation.deadline.moreDetail': 'Sin hora, vence a las 23:59 de ese día.',
  'goals.tutorial.constellation.priority.title': 'Qué tan importante es',
  'goals.tutorial.constellation.priority.body':
    'Elegí baja, media o alta. Se ve en el panel de Metas.',
  'goals.tutorial.constellation.reminderEnabled.title': 'Activá el recordatorio de la meta',
  'goals.tutorial.constellation.reminderEnabled.body':
    'Con un plazo puesto, activá «Recordarme esta meta».',
  'goals.tutorial.constellation.reminderLead.title': 'Elegí cuándo empezar a avisar',
  'goals.tutorial.constellation.reminderLead.body':
    'Reemplaza, solo para esta meta, la anticipación general de Ajustes.',
  'goals.tutorial.constellation.reminderDormant.title': 'Avisos si la meta se duerme',
  'goals.tutorial.constellation.reminderDormant.body':
    'Te avisa si pasa mucho tiempo sin avances. Cuánto es mucho se elige en Ajustes.',

  'goals.tutorial.folders.create.title': 'Creá una carpeta',
  'goals.tutorial.folders.create.body':
    'El ícono de carpeta con "+" crea una subcarpeta dentro de donde estés parado — le ponés nombre y confirmás.',
  'goals.tutorial.folders.open.title': 'Entrá a una carpeta con un clic',
  'goals.tutorial.folders.open.body': 'Pasan a verse solo las metas de esa carpeta.',
  'goals.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'goals.tutorial.folders.manage.body':
    'Los tres puntos junto a cada carpeta abren renombrar, mover o borrar.',
  'goals.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'goals.tutorial.folders.navigate.body':
    'El primer ícono del breadcrumb siempre vuelve a la carpeta raíz, sin importar cuán hondo estés.',
  'goals.editor.selectionToolbarAria': 'Acciones por lote sobre pasos seleccionados',
  'goals.editor.selectionCount': 'Seleccionados: {n}',
  'goals.editor.selectionToggleDone': 'Marcar/desmarcar',
  'goals.editor.selectionDelete': 'Eliminar',
  'goals.editor.selectionDeleteConfirm': '¿Eliminar los pasos seleccionados?',
  'goals.editor.selectionClear': 'Cancelar selección',
  'goals.editor.deadlineAria': 'Plazo de la meta',
  'goals.editor.deadlineTimeAria': 'Hora del plazo (por defecto 23:59)',
  'goals.editor.deadlineTimeHint': 'Hora del plazo. Sin definir, se toma como 23:59.',
  'goals.deadline.remove': 'Quitar plazo',
  'goals.deadline.none': 'Sin plazo',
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
  'goals.reminder.requiresDeadline': 'Definí un plazo para activar el recordatorio.',
  'goals.reminder.notifyOnDormantLabel': 'Avisarme si esta meta se duerme',
  'goals.reminder.notifyOnDormantHint':
    'Crea un recordatorio puntual apenas la meta cruce el umbral de dormancia. Se borra solo si retomás el progreso.',
  'goals.reminder.leadLabel': 'Empezar a avisar',
  'goals.reminder.leadUseGlobal': 'Como en Ajustes ({minutes})',
  'goals.wall.noMatch': 'Ninguna meta coincide.',
  'goals.wall.emptyHint': 'Escribí arriba qué querés lograr y apretá Enter.',
  'goals.wall.openAria': 'Abrir meta {title}',
  'goals.wall.toggleStepDone': 'Marcar paso "{step}" de la meta "{goal}" como hecho',
  'goals.wall.toggleStepUndone': 'Marcar paso "{step}" de la meta "{goal}" como pendiente',
  'goals.wall.completedBadge': 'Lograda',
  'goals.wall.dormantBadge': 'Sin avances hace tiempo',
  'goals.wall.peekTitleAria': 'Editar nombre de la meta',

  'goals.shortcuts.next': 'Fila siguiente',
  'goals.shortcuts.prev': 'Fila anterior',
  'goals.shortcuts.open': 'Abrir fila enfocada',
  'goals.shortcuts.toggleCompleted': 'Marcar/desmarcar lograda',
  'goals.shortcuts.delete': 'Borrar fila enfocada',

  'lists.title': 'Listas',
  'lists.new': 'Nueva lista',
  'lists.untitledTitle': 'Sin título',
  'lists.placeholderTitle': 'Título...',
  'lists.placeholderBody': 'Ítems, ideas, lo que sea...',
  'lists.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'lists.delete': 'Eliminar',
  'lists.confirm.delete.title': 'Mover lista a la papelera',
  'lists.confirm.delete.confirm': 'Sí, mover',
  'lists.confirm.cancel': 'Cancelar',
  'lists.selectOne': 'Elegí una lista o creá una nueva.',
  'lists.createNew': 'Crear lista nueva',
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
    'Escribí un nombre acá y apretá Enter: se abre la lista nueva, lista para cargarle ítems.',
  'lists.tutorial.rail.title': 'El abecedario salta directo a una lista',
  'lists.tutorial.rail.body':
    'Aparece cuando pasás de 20 listas. Tocá una letra para ir a esa sección sin desplazarte.',
  'lists.board.searchPlaceholder': 'Buscar',
  'lists.board.searchAria': 'Buscar listas',
  'lists.board.noMatch': 'Ninguna lista coincide con la búsqueda.',
  'lists.board.newPlaceholder': 'Nueva lista',
  'lists.board.newAria': 'Crear nueva lista',
  'lists.board.emptyHeadline': 'Tu pizarra está limpia',
  'lists.board.emptyHint': 'Escribí el título en «Nueva lista» y apretá Enter.',
  'lists.board.openAria': 'Abrir lista {title}',
  'lists.board.deleteAria': 'Eliminar lista {title}',
  'lists.board.moreItems': '+{count} más',
  'lists.board.axisAlpha': 'A–Z',
  'lists.board.axisTag': 'Etiquetas',
  'lists.board.axisToggleAria': 'Agrupar listas',
  'lists.board.untagged': 'Sin etiqueta',
  'lists.board.railAria': 'Índice lateral',
  'lists.board.jumpTo': 'Saltar a {label}',

  'lists.tutorial.toggle.title': 'El modo tiza dibuja sobre la lista',
  'lists.tutorial.toggle.body':
    'Activalo para hacer trazos libres encima del texto. Apagado, los clics vuelven a ser del editor.',
  'lists.tutorial.tools.title': 'Con la tiza activa aparece esta barra',
  'lists.tutorial.tools.body':
    'Cinco colores, tres grosores, deshacer y rehacer, capas con nombre y exportación a PNG o SVG.',
  'lists.boardStyle.toggle': 'Vista pizarra completa',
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
    'Busca en los títulos y en los ítems que se ven, y resalta las coincidencias.',
  'lists.tutorial.axis.title': 'Agrupá por letra o por etiqueta',
  'lists.tutorial.axis.body':
    'Las listas sin etiqueta quedan al final. En el menú de los tres puntos podés volver al orden por uso reciente.',
  'lists.tutorial.deleteEntry.title': 'Borrá una lista desde la pizarra',
  'lists.tutorial.deleteEntry.body':
    'El tacho aparece al pasar el mouse sobre una lista y la manda a la papelera. En el celular, abrila y usá «Más».',
  'lists.tutorial.deleteEntry.moreDetail':
    'Pide confirmación antes de moverla — nunca borra directo sin ese paso.',

  'lists.tutorial.chalkIntro.title': 'El tablero de tiza tiene su propia caja de herramientas',
  'lists.tutorial.chalkIntro.body':
    'El resto de este recorrido vive en esta barra. Si no la ves, activá «Modo tiza» en el menú «Más».',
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
    'Este botón crea una carpeta dentro de la que tengas abierta. Le ponés nombre y confirmás.',
  'lists.tutorial.folders.open.title': 'Entrá a una carpeta con click',
  'lists.tutorial.folders.open.body':
    'Tocá una carpeta para ver solo las listas que viven adentro.',
  'lists.tutorial.folders.manage.title': 'Renombrá, moví o borrá una carpeta',
  'lists.tutorial.folders.manage.body':
    'Los tres puntos junto a cada carpeta abren renombrar, mover o borrar.',
  'lists.tutorial.folders.navigate.title': 'Volvé a la raíz con un click',
  'lists.tutorial.folders.navigate.body':
    'El primer ícono del breadcrumb siempre vuelve a la carpeta raíz, sin importar cuán hondo estés.',

  'writings.title': 'Escritos',
  'writings.tutorial.flow.essentials': 'Escritos: lo esencial',
  'writings.tutorial.flow.library': 'Explorar la biblioteca',
  'writings.tutorial.create.title': 'Escribí un título y Enter: nace el escrito',
  'writings.tutorial.create.body':
    'Al apretar Enter entrás directo al editor. El título se puede cambiar después.',
  'writings.tutorial.editor.title': 'Una hoja para escribir largo',
  'writings.tutorial.editor.body':
    'El texto va al centro. Al costado están el plazo, las etiquetas, las conexiones, el aviso y las versiones.',
  'writings.tutorial.deadline.title': 'Plazo opcional, con recordatorio',
  'writings.tutorial.deadline.body':
    'Tocá «Sin fecha» si este escrito tiene fecha de entrega. Se quita cuando quieras con la X.',
  'writings.tutorial.deadline.moreDetail':
    'Con plazo puesto aparece debajo la opción de recordarte el escrito cuando se acerca.',
  'writings.tutorial.tags.title': 'Etiquetá el escrito para encontrarlo por tema',
  'writings.tutorial.tags.body':
    'Las etiquetas son comunes a toda la app: la misma agrupa notas, tareas y escritos relacionados.',
  'writings.tutorial.autosave.title': 'Se guarda solo mientras escribís',
  'writings.tutorial.autosave.body':
    'Arriba a la derecha vas a ver «Guardado» cuando termina. Nunca hace falta guardar a mano.',
  'writings.tutorial.focus.title': 'Alt+Shift+F oculta todo lo demás',
  'writings.tutorial.focus.body':
    'El modo foco esconde el menú y la columna de datos, y deja solo el texto. Funciona en cualquier editor de la app.',
  'writings.tutorial.typewriter.title': 'Modo máquina de escribir',
  'writings.tutorial.typewriter.body':
    'Mantiene la línea que estás escribiendo en el centro de la pantalla. También está en notas y libros.',
  'writings.tutorial.delete.title': 'Borrar manda a la papelera, no destruye',
  'writings.tutorial.delete.body':
    'Pide confirmación y el escrito queda recuperable 30 días en la papelera antes de borrarse en serio.',
  'writings.tutorial.library.search.title': 'Buscá por título o contenido',
  'writings.tutorial.library.search.body':
    'Este botón abre la búsqueda y las etiquetas. Los resultados se filtran mientras escribís.',
  'writings.tutorial.library.view.title': 'Tres vistas: tarjetas, estantería o lista',
  'writings.tutorial.library.view.body':
    'Elegí en este menú la que te resulte más cómoda. La app recuerda tu elección.',
  'writings.tutorial.library.group.title': 'Agrupá por carpeta y ordená como quieras',
  'writings.tutorial.library.group.body':
    'Desde el mismo menú agrupás por carpeta, creás carpetas y cambiás el orden.',
  'writings.tutorial.library.group.moreDetail':
    'Podés ordenar por última edición, por título o por cantidad de palabras.',
  'writings.new': 'Nuevo escrito',
  'writings.untitledTitle': 'Sin título',
  'writings.placeholderTitle': 'Título...',
  'writings.placeholderBody': 'Escribí lo que tengas en mente...',
  'writings.deadline.label': 'Plazo',
  'writings.reminder.toggleLabel': 'Recordarme este escrito',
  'writings.reminder.toggleHint':
    'Crea un recordatorio automático que se acerca a vos a medida que se acerca el plazo.',
  'writings.deleteConfirm': '¿Mover "{title}" a la papelera?',
  'writings.delete': 'Eliminar',
  'writings.confirm.delete.title': 'Mover escrito a la papelera',
  'writings.confirm.delete.confirm': 'Sí, mover',
  'writings.confirm.cancel': 'Cancelar',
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
  'writings.shelf.filtersClear': 'Quitar filtros',
  'writings.shelf.tagsLabel': 'Filtrar por etiquetas',
  'writings.shelf.noMatch': 'Ningún escrito coincide con el filtro.',
  'writings.shelf.newPlaceholder': 'Título del nuevo escrito',
  'writings.shelf.newAria': 'Crear nuevo escrito',
  'writings.shelf.emptyHeadline': 'Todavía no hay escritos',
  'writings.shelf.emptyHint': 'Escribí el título en el campo de arriba y apretá Enter.',
  'writings.shelf.openAria': 'Abrir escrito {title}',
  'writings.shelf.deleteAria': 'Eliminar escrito {title}',
  'writings.shelf.cardEmpty': 'Sin contenido todavía. Abrilo para empezar.',
  'writings.shelf.sort.updated': 'Editado recientemente',
  'writings.shelf.sort.title': 'Título',
  'writings.shelf.sort.wordCount': 'Cantidad de palabras',
  'writings.shelf.words': '{n} palabras',
  'writings.shelf.wordsOne': '1 palabra',
  'writings.shelf.wordsZero': 'Sin palabras',
  'writings.shelf.continue.cta': 'Seguir escribiendo',
  'writings.shelf.view.shelf': 'Estantería',
  'writings.shelf.view.table': 'Tarjetas',
  'writings.shelf.view.list': 'Lista',
  'writings.shelf.group.toggle': 'Agrupar por carpeta',
  'writings.shelf.group.untitled': 'Sin carpeta',

  'books.title': 'Libros',
  'books.new': 'Nuevo libro',
  'books.untitledTitle': 'Sin título',
  'books.shelf.filter': 'Buscar libro o capítulo',
  'books.shelf.empty': 'La estantería está vacía',
  'books.shelf.emptyCta': 'Crear el primer libro',
  'books.shelf.filterNoMatch': 'Ningún libro ni capítulo coincide',
  'books.shelf.unshelved': 'Sin estante',
  'books.shelf.emptyShelfHint': 'Arrastrá un libro acá.',
  'books.shelf.densityCompact': 'Vista compacta',
  'books.catalog.title': 'Catálogo de la biblioteca',
  'books.catalog.filter': 'Buscar en el catálogo...',
  'books.catalog.close': 'Cerrar catálogo',
  'books.catalog.shelves': 'Estantes',
  'books.catalog.books': 'Libros',
  'books.catalog.allShelves': 'Todos los estantes',
  'books.catalog.empty': 'No hay libros para mostrar.',
  'books.catalog.bookCount': '{count} libros',
  'books.catalog.pin': 'Anclar estante al tope',
  'books.catalog.unpin': 'Desanclar estante',
  'books.reader.indexClose': 'Cerrar índice',
  'books.reader.indexTitle': 'Índice del libro',
  'books.reader.notFound': 'Capítulo no encontrado.',
  'books.reader.backToDesk': 'Volver al libro',
  'books.reader.progressTitle': 'Progreso',
  'books.reader.progressLabel': 'Capítulo {current} de {total}',
  'books.shortcuts.prevChapter': 'Libros · Capítulo anterior',
  'books.shortcuts.nextChapter': 'Libros · Capítulo siguiente',
  'books.shortcuts.toggleIndex': 'Libros · Mostrar/ocultar índice de capítulos',
  'books.shortcuts.prevPage': 'Libros · Página anterior',
  'books.shortcuts.nextPage': 'Libros · Página siguiente',
  'books.placeholderTitle': 'Título del libro...',
  'books.deleteConfirm': '¿Mover "{title}" y todos sus capítulos a la papelera?',
  'books.delete': 'Eliminar libro',
  'books.chapters.new': 'Nuevo capítulo',
  'books.chapters.untitled': 'Sin título',
  'books.chapters.placeholderTitle': 'Título del capítulo...',
  'books.chapters.placeholderBody': 'Escribí el capítulo...',
  'books.chapters.moveUp': 'Subir',
  'books.chapters.moveDown': 'Bajar',
  'books.chapters.delete': 'Eliminar',
  'books.chapters.deleteConfirm':
    '¿Eliminar el capítulo "{title}"? Esta acción no va a la papelera y es irreversible.',
  'books.chapters.imagePick': 'Subir imagen del capítulo',
  'books.chapters.imageRemove': 'Quitar imagen del capítulo',
  'books.chapters.countOne': '1 capítulo',
  'books.chapters.countMany': '{count} capítulos',
  'books.menu.delete': 'Mover a papelera',
  'books.menu.duplicate': 'Duplicar libro',
  'books.menu.exportMd': 'Exportar a Markdown',
  'books.reader.exportChapter': 'Exportar capítulo a Markdown',
  'books.editor.exitFocus': 'Salir de modo foco',
  'books.editor.focusLabel': 'Foco',
  'books.editor.footerReading': '{n} min de lectura',
  'books.editor.pageTurnPrev': 'Página anterior',
  'books.editor.pageTurnNext': 'Página siguiente',
  'books.index.title': 'Índice',
  'books.index.empty': 'Este libro todavía no tiene capítulos.',
  'books.index.pageOf': 'Página {page} de {total}',
  'books.open.subtitlePlaceholder': 'Subtítulo (opcional)…',
  'books.open.synopsisLabel': 'Sinopsis',
  'books.open.synopsisPlaceholder': 'Escribí una sinopsis…',
  'books.open.authorLabel': 'Autor',
  'books.open.authorEmptyHint': 'Agregá tu biografía de autor en Ajustes',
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
  'images.breadcrumb.root': 'Todas las galerías',
  'images.new': 'Nueva galería',
  'images.untitledTitle': 'Sin título',
  'images.placeholderTitle': 'Nombre de la galería...',
  'images.deleteConfirm': '¿Mover "{title}" y todas sus imágenes a la papelera?',
  'images.delete': 'Eliminar galería',
  'images.confirm.deleteGallery.title': 'Mover galería a la papelera',
  'images.confirm.deleteGallery.confirm': 'Sí, mover',
  'images.confirm.cancel': 'Cancelar',
  'images.status.saving': 'Guardando...',
  'images.status.unsaved': 'Sin guardar',
  'images.images.add': 'Agregar imágenes',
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
  'images.index.search': 'Buscar galería',
  'images.index.sort.recent': 'Recientes',
  'images.index.sort.title': 'Por nombre',
  'images.index.tagFilter.all': 'Todas las etiquetas',
  'images.index.noMatch': 'Ninguna galería coincide con la búsqueda.',
  'images.index.coverCount.one': '1 foto',
  'images.index.coverCount.many': '{count} fotos',
  'images.index.coverCount.empty': 'vacía',
  'images.tutorial.create.title': '"Nueva galería" abre una página vacía',
  'images.tutorial.create.body':
    'Le ponés nombre y le agregás fotos. Cada galería es una fila en esta pantalla.',
  'images.tutorial.create.moreDetail':
    '"Ordenar y filtrar" ordena por fecha o por nombre, deja solo las de una etiqueta y crea carpetas.',
  'images.tutorial.upload.title': 'Adentro, arrastrás o pegás las imágenes',
  'images.tutorial.upload.body':
    'Soltá archivos en la página o pegá con Ctrl+V. También podés elegirlos con "Agregar imágenes".',
  'images.tutorial.upload.moreDetail':
    'El arrastre funciona en toda la página, no en un punto: soltá varias fotos juntas y se agregan todas.',
  'images.tutorial.open.title': 'Tocá una foto para verla en grande',
  'images.tutorial.open.body':
    'El visor la muestra completa, con su nombre y sus dimensiones. Escape, o un clic afuera, lo cierra.',
  'images.tutorial.deleteImage.title': 'El tacho borra una sola foto',
  'images.tutorial.deleteImage.body':
    'Aparece al señalarla. Pide confirmación y no se puede deshacer.',
  'images.tutorial.navigate.title': 'Las fotos, a la vista',
  'images.tutorial.navigate.body':
    'Acá están las primeras fotos de cada galería. Tocá el nombre para abrirla entera.',
  'images.tutorial.minimap.title': 'El mini-mapa salta entre cuartos',
  'images.tutorial.minimap.body':
    'Cuando la sala tiene varios cuartos (uno cada 25 fotos), este mapa te lleva directo a cualquiera.',
  'images.tutorial.minimap.moreDetail':
    '"← Cuarto anterior" y "Cuarto siguiente →" hacen lo mismo, de a un cuarto por vez.',
  'images.museum.planLabel': 'Cuartos de la sala',
  'images.museum.cuarto': 'Cuarto {n} de {total}',
  'images.museum.nextCuarto': 'Cuarto siguiente →',
  'images.museum.prevCuarto': '← Cuarto anterior',
  'images.museum.enter3d': 'Arrastrá para mirar alrededor · WASD o flechas para caminar',
  'images.museum.deleteHint': ' · Supr borra',

  'files.title': 'Archivos',
  'files.new': 'Nueva colección',
  'files.untitledTitle': 'Sin título',
  'files.placeholderTitle': 'Nombre de la colección...',
  'files.deleteConfirm': '¿Mover "{title}" y todos sus archivos a la papelera?',
  'files.delete': 'Eliminar colección',
  'files.confirm.deleteCollection.title': 'Mover colección a la papelera',
  'files.confirm.deleteCollection.confirm': 'Sí, mover',
  'files.confirm.cancel': 'Cancelar',
  'files.status.saving': 'Guardando...',
  'files.status.unsaved': 'Sin guardar',
  'files.backToIndex': 'Todas las colecciones',
  'files.wall.newCollection': 'Nueva colección',
  'files.items.add': 'Agregar archivos',
  'files.items.deleteConfirm': '¿Eliminar el archivo "{name}"? No se manda a papelera.',
  'files.items.freeModeOn': 'Fijar en el corcho',
  'files.items.freeModeOff': 'Volver a la grilla',
  'files.confirm.deleteItem.title': 'Eliminar archivo',
  'files.confirm.deleteItem.confirm': 'Sí, eliminar',
  'files.tutorial.upload.title': '"Nueva colección" crea una carpeta de papeles',
  'files.tutorial.upload.body':
    'Le ponés nombre y queda en la lista. Después le agregás los archivos sueltos que quieras.',
  'files.tutorial.open.title': 'Agregá archivos',
  'files.tutorial.open.body':
    'Van a la colección abierta. También podés soltarlos en cualquier parte de su columna.',
  'files.tutorial.flow.essentials': 'Archivos: lo esencial',
  'files.tutorial.flow.folders': 'Organizar en subcarpetas',
  'files.tutorial.tags.title': 'La primera etiqueta pinta la carpeta',
  'files.tutorial.tags.body':
    'En "Más", "Etiquetas y conexiones" abre los datos de la colección. El color de la primera etiqueta es el de la carpeta en la lista.',
  'files.tutorial.reorder.title': 'Arrastrá para ordenar',
  'files.tutorial.reorder.body':
    'Soltá un archivo sobre otro y queda antes que él. En el corcho funciona igual.',
  'files.tutorial.renameItem.title': 'Cada archivo tiene su menú',
  'files.tutorial.renameItem.body':
    'Aparece al señalarlo: renombrar, subir, bajar o eliminar. El nombre nuevo no cambia el archivo original.',
  'files.tutorial.editTitle.title': 'El nombre de la colección se edita directo',
  'files.tutorial.editTitle.body':
    'Hacé clic en el título y escribí el nombre nuevo: se guarda solo.',
  'files.tutorial.deleteCollection.title': '"Más" también borra la colección',
  'files.tutorial.deleteCollection.body':
    '"Eliminar colección" manda todo a la papelera, con confirmación antes.',
  'files.tutorial.download.title': 'Cada archivo se descarga por separado',
  'files.tutorial.download.body':
    '"Descargar" baja ese archivo con su nombre. No hace falta bajar la colección entera.',
  'files.tutorial.folders.create.title': 'Creá una subcarpeta',
  'files.tutorial.folders.create.body':
    'El ícono de carpeta con "+" crea una carpeta dentro de donde estés: le ponés nombre y confirmás.',
  'files.tutorial.folders.open.title': 'Entrá a una subcarpeta con click',
  'files.tutorial.folders.open.body':
    'Un clic en la carpeta muestra sus colecciones. También podés arrastrar una colección hasta ahí para moverla.',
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
  'files.lock.foreign.title': 'Esta colección está abierta en otra pestaña',
  'files.lock.foreign.message':
    'Para evitar pisar cambios, esta colección está en modo lectura. Podés tomar control para empezar a editar acá.',
  'files.lock.foreign.readonly': 'Abrir solo lectura',
  'files.lock.foreign.takeover': 'Tomar control',
  'files.lock.evicted.title': 'Otra ventana tomó el control',
  'files.lock.evicted.message':
    'Otra pestaña empezó a editar esta colección. Tu vista quedó en modo lectura.',
  'files.lock.evicted.dismiss': 'Entendido',

  'folders.createPrompt': 'Nombre de la carpeta:',
  'folders.actionPrompt': '¿Qué querés hacer con esta carpeta?',
  'folders.rename': 'Renombrar',
  'folders.move': 'Mover',
  'folders.delete': 'Eliminar',
  'folders.renamePrompt': 'Nuevo nombre:',
  'folders.movePrompt': 'Nueva carpeta padre (ruta relativa; vacío = raíz):',
  'folders.deleteConfirm': '¿Eliminar la carpeta "{path}" y mover todo su contenido a la papelera?',
  'folders.root': 'Raíz',
  'folders.addSubfolder': 'Nueva subcarpeta',
  'folders.breadcrumbLabel': 'Ruta de carpetas',
  'folders.actions': 'Acciones de carpeta',

  'trash.title': 'Papelera',
  'trash.empty': 'Vaciar papelera',
  'trash.restore': 'Restaurar',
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
  'trash.empty.title': 'Nada que recuperar',
  'trash.view': 'Ver',
  'trash.viewClose': 'Cerrar',
  'trash.details.deletedAt': 'Eliminado',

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
  'editor.bubble.propose': 'Proponer cambio',
  'editor.bubble.comment': 'Comentar',
  'editor.bubble.link': 'Vincular a…',
  'editor.linkPicker.placeholder': 'Buscar una entidad para vincular...',
  'editor.linkPicker.empty': 'No se encontró nada.',
  'editor.session.active': 'Capturando propuesta… Esc para terminar',
  'editor.session.saving': 'Guardando…',
  'editor.session.saved': 'Guardado',
  'editor.cloud.aria': 'Ver comentario',
  'editor.draftInsert.aria': 'Ver bloque propuesto (inserción) en los borradores pendientes',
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

  'stats.record': 'Récord',
  'stats.today': 'Hoy',
  'stats.average': 'Promedio',
  'stats.scope.chapter': 'Capítulo',
  'stats.scope.book': 'Libro',
  'stats.scope.global': 'Global',

  'calendar.title': 'Calendario',
  'calendar.view.month': 'Mes',
  'calendar.view.year': 'Año',
  'calendar.nav.prev': 'Anterior',
  'calendar.nav.next': 'Siguiente',
  'calendar.nav.today': 'Hoy',
  'calendar.kind.task': 'Tareas',
  'calendar.kind.goal': 'Metas',
  'calendar.day.empty': 'Sin entradas en este día.',
  'calendar.day.untitled': 'Sin título',
  'calendar.day.dragToReschedule': 'Arrastrá a otro día para reagendar',
  'calendar.day.newTask': 'Nueva tarea',
  'calendar.day.newGoal': 'Nueva meta',
  'calendar.day.newReminder': 'Nuevo recordatorio',
  'calendar.kind.note': 'Notas',
  'calendar.day.newNote': 'Nueva nota',
  'calendar.view.week': 'Semana',
  'calendar.tutorial.views.title': 'Semana, mes o año',
  'calendar.tutorial.views.body':
    'Probalo: cambiá de vista desde acá. El mes muestra qué hay cada día, la semana se abre como una agenda y el año muestra los doce meses juntos.',
  'calendar.tutorial.views.moreDetail':
    '"Hoy" vuelve a la fecha actual, y en el año podés tocar un mes o un día para abrirlo.',
  'calendar.tutorial.day.title': 'Un clic en un día muestra lo que tiene',
  'calendar.tutorial.day.body':
    'Probalo: elegí un día. Sus tareas, avisos, metas y notas aparecen al lado, y desde ahí marcás una tarea como hecha.',
  'calendar.tutorial.create.title': 'Agregá algo con esa fecha',
  'calendar.tutorial.create.body':
    'El botón crea una tarea, un recordatorio, una meta o una nota con la fecha del día elegido ya puesta.',
  'calendar.tutorial.dragReschedule.title': 'Arrastrá una tarea a otro día',
  'calendar.tutorial.dragReschedule.body':
    'Soltarla sobre otra celda le cambia la fecha, sin abrir nada.',
  'calendar.tutorial.filter.title': 'Filtrá lo que ves',
  'calendar.tutorial.filter.body':
    'Probalo: abrí los filtros. Buscás por nombre, elegís qué tipos y etiquetas mostrar, o saltás a una fecha.',
  'calendar.day.openBook': 'Ver en la agenda',
  'calendar.book.close': 'Cerrar libro',
  'calendar.book.emptyDay': 'Página en blanco.',
  'calendar.book.weekHeading': 'Semana del {date}',
  'calendar.tutorial.flow.essentials': 'Calendario: lo esencial',
  'calendar.tutorial.flow.week': 'Agenda semanal',
  'calendar.tutorial.week.enter.title': 'La semana se abre como una agenda',
  'calendar.tutorial.week.enter.body':
    'Es una zona propia, separada del mes y el año: cada semana ocupa una doble página.',
  'calendar.tutorial.week.enter.moreDetail':
    'También llegás desde el día elegido en el mes, con "Ver en la agenda".',
  'calendar.tutorial.week.nav.title': 'Las flechas de la página izquierda cambian de semana',
  'calendar.tutorial.week.nav.body':
    'Igual que Anterior/Siguiente arriba, pero sin salir del libro.',
  'calendar.tutorial.week.pickDay.title':
    'Click en un día de la lista lo abre en la página derecha',
  'calendar.tutorial.week.pickDay.body':
    'Ahí ves todo lo que tiene ese día, agrupado por tipo, con los recordatorios como post-its.',
  'calendar.tutorial.week.create.title': 'Cuatro plumas, una por tipo',
  'calendar.tutorial.week.create.body':
    'Tarea, meta, recordatorio y nota. Cada botón abre un campo ahí mismo y lo que escribís queda con la fecha del día abierto.',
  'calendar.tutorial.week.close.title': 'La cruz cierra el libro',
  'calendar.tutorial.week.close.body': 'Volvés a la vista mes donde estabas antes de abrirlo.',
  'tree.type.calendar': 'Calendario',
  'tree.type.reminders': 'Recordatorios',

  'common.delete': 'Borrar',

  'reminders.title': 'Recordatorios',
  'reminders.new': 'Nuevo recordatorio',
  'reminders.done': 'Hechos',
  'reminders.untitled': 'Sin título',
  'reminders.noteLabel': 'Nota',
  'reminders.notePlaceholder': 'Agregá una nota (opcional)…',
  'reminders.toast.goalTitle': 'Recordatorio de meta',
  'reminders.toast.goalDormantTitle': 'Meta dormida',
  'reminders.toast.taskTitle': 'Recordatorio de tarea',
  'reminders.toast.writingTitle': 'Recordatorio de escrito',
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
  'reminders.deletedToast': 'Borrado: "{title}"',
  'reminders.undo': 'Deshacer',
  'reminders.duplicate': 'Duplicar',
  'reminders.shortcuts.search': 'Buscar',
  'reminders.shortcuts.next': 'Fila siguiente',
  'reminders.shortcuts.prev': 'Fila anterior',
  'reminders.shortcuts.open': 'Abrir fila enfocada',
  'reminders.shortcuts.toggleDone': 'Marcar/desmarcar hecho',
  'reminders.shortcuts.delete': 'Borrar fila enfocada',
  'reminders.dateFrom': 'Desde',
  'reminders.dateTo': 'Hasta',
  'reminders.dateClear': 'Limpiar fechas',
  'reminders.category.untagged': 'Sin categoría',
  'reminders.category.toggle': 'Agrupar por categoría',
  'reminders.category.tagsLabel': 'Categorías',
  'reminders.tutorial.compose.title': 'Escribí qué y cuándo',
  'reminders.tutorial.compose.body':
    'Escribí el recordatorio con su día y su hora, por ejemplo "Llamar a mamá mañana a las 9", y apretá Enter. Sin fecha, queda para dentro de una hora.',
  'reminders.tutorial.open.title': 'El nombre abre el detalle',
  'reminders.tutorial.open.body':
    'Ahí cambiás el texto y la fecha, le agregás una nota o categorías, hacés que se repita, lo duplicás o lo borrás.',
  'reminders.tutorial.states.title': 'Ordenados por día',
  'reminders.tutorial.states.body':
    'Cada fila dice cuánto falta o cuándo empieza a avisar. Los que sonaron y siguen sin respuesta quedan resaltados. "Hecho" los cierra; si se repiten, pasan a la próxima fecha.',
  'reminders.tutorial.flow.essentials': 'Recordatorios: lo esencial',
  'reminders.tutorial.flow.shortcuts': 'Atajos de teclado',
  'reminders.tutorial.flow.snooze': 'Posponer y gestionar un recordatorio',
  'reminders.tutorial.recurrence.title': 'Repetición automática',
  'reminders.tutorial.recurrence.body':
    'Elegí cada cuántos días, semanas, meses o años se repite. Al cumplirse pasa solo a la próxima fecha, y su paloma lleva un anillo de color.',
  'reminders.tutorial.pause.title': 'Pausar sin borrar',
  'reminders.tutorial.pause.body':
    'Probalo: marcá "En pausa". El recordatorio sigue en la lista pero no avisa hasta que lo desmarques.',
  'reminders.tutorial.search.title': 'Buscá y filtrá',
  'reminders.tutorial.search.body':
    'Probalo: abrí la búsqueda. Podés filtrar por texto o por fechas, y agrupar por categoría en vez de por día.',
  'reminders.tutorial.existence.title': 'Lo que no se ve queda registrado',
  'reminders.tutorial.existence.body':
    'Los que marcás como hechos quedan en "Entregados", desde donde podés reabrirlos. Y al borrar uno aparece un aviso con "Deshacer" por unos segundos.',
  'reminders.tutorial.shortcuts.next.title': 'J — fila siguiente',
  'reminders.tutorial.shortcuts.next.body':
    'Probalo: apretá J. El foco baja al próximo recordatorio de la lista.',
  'reminders.tutorial.shortcuts.prev.title': 'K — fila anterior',
  'reminders.tutorial.shortcuts.prev.body':
    'Probalo: apretá K. El foco sube al recordatorio anterior.',
  'reminders.tutorial.shortcuts.open.title': 'E — abrir el recordatorio enfocado',
  'reminders.tutorial.shortcuts.open.body':
    'Probalo: apretá E. Abre el detalle del recordatorio que tiene el foco, sin usar el mouse.',
  'reminders.tutorial.shortcuts.toggleDone.title': 'Espacio — marcar/desmarcar hecho',
  'reminders.tutorial.shortcuts.toggleDone.body':
    'Probalo: apretá Espacio sobre la fila enfocada. Alterna entre pendiente y hecho, igual que el botón de la fila.',
  'reminders.tutorial.shortcuts.delete.title': 'Supr — borrar el recordatorio enfocado',
  'reminders.tutorial.shortcuts.delete.body':
    'Probalo: apretá Supr. Borra el recordatorio enfocado sin abrir el detalle, con el mismo aviso de "Deshacer" de siempre.',
  'reminders.tutorial.shortcuts.new.title': 'N — nuevo recordatorio',
  'reminders.tutorial.shortcuts.new.body':
    'Probalo: apretá N desde cualquier lado de la página. El cursor salta directo al campo de "nuevo recordatorio".',
  'reminders.tutorial.snooze.openDetail.title': 'Abrí el detalle para lo demás',
  'reminders.tutorial.snooze.openDetail.body':
    'Probalo: hacé clic en el nombre de un recordatorio.',
  'reminders.tutorial.snooze.openOverflow.title': 'Abrí "Posponer"',
  'reminders.tutorial.snooze.openOverflow.body':
    'Probalo: el botón está en cada fila y despliega las opciones.',
  'reminders.tutorial.snooze.options.title': 'Posponer sin cambiar la fecha a mano',
  'reminders.tutorial.snooze.options.body':
    '"Una hora", "Un día", "Hasta el lunes" o "Hasta el fin de semana". Si el recordatorio ya sonó, se cuenta desde ahora. Los que vienen de una meta, una tarea o un escrito solo pueden saltar el próximo aviso.',
  'reminders.tutorial.snooze.duplicate.title': 'Duplicar',
  'reminders.tutorial.snooze.duplicate.body':
    'Crea una copia con el mismo título, fecha y repetición.',
  'reminders.tutorial.snooze.delete.title': 'Eliminar',
  'reminders.tutorial.snooze.delete.body':
    'Borra el recordatorio, con unos segundos para deshacer. Si viene de una meta, una tarea o un escrito, desactiva el aviso en su origen.',
  'reminders.recurrence.day': 'Cada día',
  'reminders.recurrence.week': 'Cada semana',
  'reminders.recurrence.month': 'Cada mes',
  'reminders.recurrence.year': 'Cada año',
  'common.save': 'Guardar',

  'calendar.kind.reminder': 'Recordatorios',
  'calendar.search.placeholder': 'Buscar evento…',
  'calendar.search.empty': 'Sin coincidencias',
  'calendar.toolbar.goto': 'Ir al día',
  'trash.kind.reminder': 'Recordatorio',

  'common.on': 'Activado',
  'common.off': 'Desactivado',

  'settings.title': 'Configuración',
  'settings.tutorial.open.title': 'Configuración está al pie de la barra lateral',
  'settings.tutorial.open.body':
    'Desde cualquier pantalla, "Configuración" al pie de la barra lateral te trae acá. En el celular está dentro de "Más".',

  'settings.timezone.invalid':
    'Zona horaria inválida. Usá formato Continent/City (ej. America/Lima).',
  'settings.reminders.lead.preset.1w': '1 semana antes',
  'settings.reminders.lead.preset.1d': '1 día antes',
  'settings.reminders.lead.preset.6h': '6 horas antes',
  'settings.reminders.lead.preset.1h': '1 hora antes',
  'settings.reminders.lead.preset.10m': '10 minutos antes',
  'settings.theme.option.auto': 'Automático',
  'settings.theme.option.light': 'Claro',
  'settings.theme.option.dark': 'Oscuro',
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
  'music.emptyPlaylist': 'Esta playlist todavía está vacía. Usá «Agregar canciones» para empezar.',
  'music.playAll': 'Reproducir',
  'music.addTracks': 'Agregar canciones',
  'music.searchTracks': 'Buscar en la biblioteca',
  'music.allTracksAdded': 'Todas las canciones de la biblioteca ya están en esta playlist.',
  'music.noTracksMatch': 'Ninguna canción coincide con la búsqueda.',
  'music.done': 'Listo',
  'music.favorite': 'Favorita',
  'music.deleteTrackConfirm':
    '¿Borrar "{name}" de la biblioteca? Se quitará también de todas las playlists.',
  'music.confirm.deleteTrack.title': 'Borrar canción',
  'music.confirm.deleteTrack.confirm': 'Sí, borrar',
  'music.confirm.cancel': 'Cancelar',
  'music.deletePlaylistConfirm': '¿Borrar la playlist "{title}"?',
  'music.confirm.deletePlaylist.title': 'Borrar playlist',
  'music.confirm.deletePlaylist.confirm': 'Sí, borrar',
  'music.duration.unknown': '—',
  'music.dropZone.dragging': 'Soltá para subir',
  'music.bulk.selectedCount': '{n} seleccionadas',
  'music.bulk.delete': 'Borrar',
  'music.bulk.clear': 'Limpiar selección',
  'music.bulk.confirmDelete': '¿Borrar las {n} canciones seleccionadas?',
  'music.confirm.bulkDelete.title': 'Borrar canciones',
  'music.bulk.selectRow': 'Seleccionar',
  'music.queue.title': 'Cola',
  'music.queue.clear': 'Vaciar',
  'music.queue.remove': 'Quitar de la cola',
  'music.queue.empty': 'La cola está vacía. Elegí una canción para empezar.',
  'music.surface.aria': 'Portada rodeada por la superficie resonante',
  'music.surface.volumeNote':
    'La superficie sigue la dinámica del track, no el volumen del sistema (el navegador no lo expone).',
  'music.album.noAlbum': 'Sin álbum',
  'music.album.unknownArtist': 'Sin artista',
  'music.album.tracksCount': '{n} canciones',
  'music.album.tracksCountOne': '1 canción',
  'music.tabs.aria': 'Vista de la biblioteca',
  'music.tabs.albums': 'Álbumes',
  'music.tabs.playlists': 'Playlists',
  'music.modal.playlists.empty': 'Todavía no tenés playlists.',
  'music.waveform.aria': 'Posición en el tema',
  'music.lyrics.searchOnline': 'Buscar letra online',
  'music.lyrics.externalBadge': 'Letra no verificada · vía lyrics.ovh',
  'music.lyrics.filenameHint': 'Archivo',
  'music.lyrics.artistPlaceholder': 'Artista',
  'music.lyrics.titlePlaceholder': 'Título',
  'music.lyrics.searching': 'Buscando…',
  'music.lyrics.searchError': 'No se pudo conectar con lyrics.ovh. Probá de nuevo.',
  'music.lyrics.searchEmpty': 'No se encontró letra para ese artista/título. Probá ajustarlos.',
  'music.tutorial.upload.title': 'Agregá música desde acá',
  'music.tutorial.upload.body':
    'Subí tus MP3 o pegá un link de YouTube. También podés soltar archivos en cualquier parte de la página. Se ordenan por álbum según los datos del archivo; los que no los traen van a "Sin álbum".',
  'music.tutorial.album.title': 'Un clic en una canción la reproduce',
  'music.tutorial.album.body':
    'Las demás quedan en la cola, en el mismo orden que ves acá. El título del álbum lo pliega o lo despliega.',
  'music.tutorial.play.title': 'Espacio reproduce o pausa',
  'music.tutorial.play.body':
    'Probalo. Las líneas alrededor de la portada se mueven con el sonido real de la canción.',
  'music.tutorial.search.title': '"/" enfoca la búsqueda de la biblioteca',
  'music.tutorial.search.body': 'Probalo: la tecla "/" te deja escribiendo en el buscador.',
  'music.tutorial.miniplayer.title': 'Los controles te siguen a todas las secciones',
  'music.tutorial.miniplayer.body':
    'Si abrís una playlist o te vas a otra sección, estos mismos controles pasan a la barra de abajo. En "Más" tenés los saltos de 10 segundos y Detener.',
  'music.tutorial.flow.essentials': 'Música: lo esencial',
  'music.tutorial.album.moreDetail':
    'Arrastrá cualquier canción hasta "Playlists" para sumarla a una sin abrirla. En la cola podés saltar a otra canción, quitarla o vaciar todo.',
  'music.tutorial.seek.title': 'Tocá o arrastrá la onda para saltar',
  'music.tutorial.seek.body': 'Lleva la canción a ese punto. Con el teclado, usá las flechas.',
  'music.tutorial.bulkSelect.title': 'Seleccioná varias canciones a la vez',
  'music.tutorial.bulkSelect.body':
    'La casilla de cada fila aparece al pasar el mouse. Shift y clic selecciona todo lo que hay entre la última marca y esta.',
  'music.tutorial.bulkDelete.title': 'Borrá toda la selección de una',
  'music.tutorial.bulkDelete.body':
    'Con una o más canciones marcadas aparece esta barra. "Borrar" las manda juntas a la papelera.',
  'music.tutorial.bulkAddToPlaylist.title': 'Sumá la selección a una playlist',
  'music.tutorial.bulkAddToPlaylist.body': 'Elegí una playlist del menú y se agregan todas juntas.',
  'music.tutorial.bulkClear.title': 'Deshacé la selección',
  'music.tutorial.bulkClear.body': 'Quita las marcas sin tocar ninguna canción.',
  'music.tutorial.flow.playlists': 'Armar y curar playlists',
  'music.tutorial.tabPlaylists.title': 'Tus playlists están acá',
  'music.tutorial.tabPlaylists.body':
    'Cambiá entre "Álbumes" y "Playlists" sin salir de la página.',
  'music.tutorial.playlistCreate.title': 'Creá una playlist nueva',
  'music.tutorial.playlistCreate.body': 'Empieza vacía y con el nombre listo para escribir.',
  'music.tutorial.playlistOpen.title': 'Un clic en una playlist la abre',
  'music.tutorial.playlistOpen.body':
    'Se ve al lado, con sus canciones. Lo que suena sigue en la barra de abajo.',
  'music.tutorial.playlistPlay.title': 'Reproducí la playlist completa en orden',
  'music.tutorial.playlistPlay.body': 'Arranca desde la primera canción de la lista.',
  'music.tutorial.playlistShuffle.title': 'O en orden aleatorio',
  'music.tutorial.playlistShuffle.body': 'Reproduce la misma playlist, mezclando el orden.',
  'music.tutorial.playlistReorder.title': 'Arrastrá una canción para cambiar el orden',
  'music.tutorial.playlistReorder.body':
    'Tomá cualquier fila y soltala donde quieras. Con el teclado, usá las flechas sobre los puntos.',
  'music.tutorial.playlistAddTracks.title': 'Agregá canciones con el buscador',
  'music.tutorial.playlistAddTracks.body':
    'Buscá por título, artista o álbum. Solo muestra las que todavía no están en esta playlist.',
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
  'music.shuffle': 'Aleatorio',
  'music.stop': 'Detener',
  'music.repeat.off': 'Repetir: desactivado',
  'music.repeat.one': 'Repetir esta canción',
  'music.skipBack10': 'Retroceder 10 segundos',
  'music.skipForward10': 'Avanzar 10 segundos',
  'music.youtube.placeholder': 'Pegá un link de YouTube',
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

  'settings.export.button.busy': 'Exportando…',
  'settings.export.progress.walking': 'Leyendo archivos ({count})…',
  'settings.export.progress.compressing': 'Comprimiendo {count} archivos…',
  'settings.export.progress.done': 'Listo. Descarga lanzada.',

  'remote.divergence.banner':
    'Hay cambios remotos divergentes en {count} rama(s). Abrí merge para resolver.',
  'remote.divergence.openMerge': 'Abrir merge',

  'remote.status.synced': 'Sincronizado con remoto',
  'remote.status.pending': 'Cambios sin pushear',
  'remote.status.divergent': 'Divergente con remoto',
  'remote.status.notConfigured': 'Sin remoto configurado',

  'home.intro':
    'Todo lo que guardás vive en una carpeta tuya, repartido en secciones. Acá abajo ves para qué sirve cada una y cómo combinarlas.',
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
  'home.workflows.subtitle': 'Recorridos que cruzan varias secciones. Son sugerencias, no recetas.',
  'home.workflows.future.title': 'Próximamente',
  'home.workflows.future.subtitle':
    'Flujos que la metáfora prometería pero que todavía no están cableados. Los pasos describen cómo se sentirán cuando lleguen — los listamos para que la app no mienta sobre lo que sabe hacer.',
  'home.workflows.future.badge': 'próximamente',
  'home.group.entities': 'Qué podés guardar',
  'home.group.transversal': 'Herramientas para todo',
  'home.group.help': 'Configuración y ayuda',

  'home.flow.capture.title': 'Capturar una idea suelta',
  'home.flow.capture.description': 'Para cuando se te ocurre algo y no querés perderlo.',
  'home.flow.capture.step.1':
    'Vas a Notas y escribís en el campo de arriba, o apretás Alt+Shift+N desde cualquier pantalla.',
  'home.flow.capture.step.2': 'La primera línea es el título. Lo que escribís se guarda solo.',
  'home.flow.capture.step.3':
    'Le ponés una o dos etiquetas para encontrarla después junto con lo del mismo tema.',
  'home.flow.capture.step.4':
    'Más adelante la encontrás con Ctrl+K o filtrando por etiqueta en Notas.',

  'home.flow.project.title': 'Planificar un proyecto chico',
  'home.flow.project.description': 'De "quiero lograr esto" a pasos concretos en el calendario.',
  'home.flow.project.step.1': 'En Metas creás la meta del proyecto, con su plazo y sus pasos.',
  'home.flow.project.step.2': 'En Escritos abrís uno para el plan: contexto, riesgos y decisiones.',
  'home.flow.project.step.3':
    'En Tareas cargás lo que hay que hacer, con fecha y con la etiqueta del proyecto.',
  'home.flow.project.step.4':
    'El Calendario te muestra cómo quedó repartido en el tiempo todo lo que tiene fecha.',

  'home.flow.writing.title': 'Escribir algo largo (libro, artículo, apunte)',
  'home.flow.writing.description': 'Una sesión larga de escritura, con todo guardándose solo.',
  'home.flow.writing.step.1': 'En Escritos ponés el título del nuevo escrito y entrás.',
  'home.flow.writing.step.2':
    'El texto ocupa la pantalla. El formato aparece cuando seleccionás algo.',
  'home.flow.writing.step.3':
    'Mientras escribís se guarda solo, y cada tanto queda una versión en el historial.',
  'home.flow.writing.step.4':
    'Si querés probar un giro arriesgado, creás una variante en Respaldo y editás ahí. La original queda intacta.',
  'home.flow.writing.step.5':
    'Si rompiste algo, en Respaldo, Historial, ves qué cambió y restaurás la versión que te sirve.',

  'home.flow.study.title': 'Estudiar profundizando un tema',
  'home.flow.study.description':
    'Lectura, notas e imágenes unidas por una etiqueta, sin cortar la lectura para anotar.',
  'home.flow.study.step.1': 'En Libros creás el libro y le ponés la etiqueta del tema.',
  'home.flow.study.step.2':
    'Mientras leés, Alt+Shift+N abre una nota rápida con la etiqueta del tema ya puesta.',
  'home.flow.study.step.3':
    'Con el mismo atajo, si pegás una imagen en vez de texto, se guarda en una galería del tema.',
  'home.flow.study.step.4':
    'Al final, en Etiquetas elegís el tema y ves el libro, las notas y las imágenes juntas.',

  'home.flow.daily.title': 'Tu rutina del día',
  'home.flow.daily.description': 'Cómo arrancar el día: ver, priorizar, hacer y cerrar.',
  'home.flow.daily.step.1': 'En el Calendario ves el panorama: el mes con todo lo que tiene fecha.',
  'home.flow.daily.step.2': 'En Metas ves hacia dónde apuntás y qué paso sigue en cada una.',
  'home.flow.daily.step.3':
    'En Tareas está lo de hoy, con lo vencido primero. Lo marcás como hecho a medida que avanzás.',
  'home.flow.daily.step.4': 'En Recordatorios ves qué avisos quedan para hoy y qué viene después.',

  'home.flow.tagview.title': 'Ver todo lo de un tema',
  'home.flow.tagview.description':
    'Una etiqueta junta contenido de todas las secciones en una sola pantalla. Música y recordatorios todavía no llevan etiquetas.',
  'home.flow.tagview.step.1': 'Abrís el buscador con Ctrl+K desde cualquier pantalla.',
  'home.flow.tagview.step.2':
    'Escribís tag: y el nombre. Arriba de los resultados aparece un acceso para ver todo lo de esa etiqueta.',
  'home.flow.tagview.step.3':
    'En Etiquetas elegís una y ves todo lo que la lleva. Cada cosa se abre en su sección.',

  'home.entity.notes.purpose': 'Textos cortos de formato libre, para lo que no querés perder.',
  'home.entity.notes.step.1': 'Escribís en el campo de arriba, o apretás Alt+N dentro de Notas.',
  'home.entity.notes.step.2': 'Completás el contenido. Se guarda solo.',
  'home.entity.notes.step.3': 'Le agregás etiquetas para agruparla con lo del mismo tema.',
  'home.entity.notes.step.4': 'La encontrás con Ctrl+K o filtrando por etiqueta.',

  'home.entity.tasks.purpose':
    'Lo que hay que hacer, repartido en hoy, esta semana y después. Cada tarea es una flor en su cantero.',
  'home.entity.tasks.step.1': 'Escribís la tarea en el campo de arriba.',
  'home.entity.tasks.step.2':
    'Si le ponés fecha, aparece también en el Calendario y en el cantero que corresponde.',
  'home.entity.tasks.step.3': 'La arrastrás a otro cantero para cambiar cuándo la hacés.',
  'home.entity.tasks.step.4': 'Cuando la marcás como hecha, queda entre las cosechadas del día.',

  'home.entity.goals.purpose':
    'Hacia dónde vas, con plazo y pasos. Cada meta es una constelación en el cielo.',
  'home.entity.goals.step.1': 'Escribís qué querés lograr y se crea la meta.',
  'home.entity.goals.step.2':
    'Le agregás pasos: cada uno es una estrella que se enciende al completarlo.',
  'home.entity.goals.step.3': 'Ajustás plazo y prioridad cuando cambian las condiciones.',

  'home.entity.lists.purpose':
    'Listas sin fecha ni estado: películas, valija, regalos. Viven en una pizarra.',
  'home.entity.lists.step.1': 'Escribís el nombre de la lista en el campo de arriba.',
  'home.entity.lists.step.2': 'La abrís y cargás los ítems.',
  'home.entity.lists.step.3': 'Con el modo tiza dibujás encima, eligiendo color.',
  'home.entity.lists.step.4':
    'Los dibujos van en capas que podés nombrar, ocultar, bloquear y reordenar.',

  'home.entity.writings.purpose':
    'Textos largos: artículos, ensayos y apuntes. Sólo vos y el texto.',
  'home.entity.writings.step.1': 'Ponés el título del nuevo escrito y entrás.',
  'home.entity.writings.step.2':
    'Escribís a un ancho cómodo de lectura, sin paneles que distraigan.',
  'home.entity.writings.step.3': 'Se guarda solo, y cada tanto queda una versión en el historial.',
  'home.entity.writings.step.4': 'Si te arrepentís, en Respaldo recuperás una versión anterior.',

  'home.entity.books.purpose': 'Libros con capítulos, ordenados en estantes con nombre.',
  'home.entity.books.step.1': 'Creás un libro y aparece su lomo en la estantería.',
  'home.entity.books.step.2': 'Lo arrastrás de un estante a otro para ordenarlo.',
  'home.entity.books.step.3':
    "Al abrir un capítulo, PageUp y PageDown pasan de página, Alt+← y Alt+→ cambian de capítulo y Ctrl+' abre el índice.",
  'home.entity.books.step.4': 'Para anotar sin dejar de leer, Alt+Shift+N abre una nota rápida.',

  'home.entity.images.purpose': 'Tus fotos y referencias, agrupadas en galerías.',
  'home.entity.images.step.1': 'Creás una galería nueva.',
  'home.entity.images.step.2': 'Subís imágenes arrastrándolas o eligiéndolas de tu equipo.',
  'home.entity.images.step.3':
    'Las usás en notas y escritos: se inserta una referencia, no una copia.',

  'home.entity.files.purpose':
    'Cualquier archivo suelto que quieras tener ordenado, en colecciones.',
  'home.entity.files.step.1': 'Creás una colección y subís los archivos.',
  'home.entity.files.step.2': 'Le ponés etiquetas para reconocerla.',
  'home.entity.files.step.3': 'Desde la colección abrís o descargás cada archivo.',

  'home.entity.music.purpose':
    'Tus MP3, con álbumes, playlists y cola. La onda del centro se mueve con lo que suena.',
  'home.entity.music.step.1':
    'Agregás los MP3. Los datos del archivo arman los álbumes; lo que no los trae queda sin álbum.',
  'home.entity.music.step.2': 'Elegís un álbum o una playlist y pasa a la cola.',
  'home.entity.music.step.3': 'Le das reproducir y seguís la canción sobre la forma de onda.',
  'home.entity.music.step.4': 'Si vas a otra sección, los controles siguen abajo.',

  'home.entity.calendar.purpose': 'Todo lo que tiene fecha, en un solo lugar.',
  'home.entity.calendar.step.1': 'Elegís la vista: semana, mes o año.',
  'home.entity.calendar.step.2': 'Al elegir un día ves sus tareas, avisos y metas.',
  'home.entity.calendar.step.3': 'Desde ese día creás una entrada nueva, ya con la fecha puesta.',

  'home.entity.reminders.purpose':
    'Avisos con hora que suenan mientras la app está abierta. Los lleva una paloma mensajera.',
  'home.entity.reminders.step.1': 'Escribís el recordatorio con su fecha y hora.',
  'home.entity.reminders.step.2': 'Puede repetirse; también podés pausarlo o posponerlo.',
  'home.entity.reminders.step.3':
    'Cuando suena aparece un aviso en pantalla, estés en la sección que estés.',

  'home.entity.search.title': 'Búsqueda global',
  'home.entity.search.purpose':
    'Encuentra cualquier cosa de cualquier sección, desde cualquier pantalla.',
  'home.entity.search.step.1': 'Apretás Ctrl+K, o "Buscar" en la barra lateral.',
  'home.entity.search.step.2': 'Escribís lo que recordás: título o contenido.',
  'home.entity.search.step.3':
    'Para filtrar por etiqueta agregás tag: y el nombre, por ejemplo "ideas tag:lectura".',
  'home.entity.search.step.4': 'Te movés con las flechas y abrís con Enter.',

  'home.entity.history.purpose':
    'Cada tanto se guarda una versión de lo que cambiaste. Podés volver a cualquiera.',
  'home.entity.history.step.1': 'Abrís Respaldo: Historial es la primera pestaña.',
  'home.entity.history.step.2': 'Buscás el cambio por nombre o por fecha.',
  'home.entity.history.step.3': 'Al elegirlo ves cómo estaba antes y cómo quedó.',
  'home.entity.history.step.4':
    'Lo restaurás sin perder la versión actual, que queda en el historial.',

  'home.entity.variants.purpose': 'Una copia paralela para probar cambios sin tocar la original.',
  'home.entity.variants.step.1': 'En Respaldo, Variantes, creás una con nombre.',
  'home.entity.variants.step.2': 'La activás: lo que edites queda sólo ahí.',
  'home.entity.variants.step.3': 'Volvés a la original cuando querés. Las dos conviven.',
  'home.entity.variants.step.4':
    'Cuando decidís, sumás los cambios a la original o descartás la variante.',

  'home.entity.trash.purpose': 'Lo que borrás queda 30 días por si te arrepentís.',
  'home.entity.trash.step.1': 'Al borrar algo, pasa a Respaldo, Papelera.',
  'home.entity.trash.step.2': 'Ahí lo buscás, lo mirás y lo restaurás.',
  'home.entity.trash.step.3':
    'Podés vaciarla cuando quieras. A los 30 días cada cosa se borra sola.',

  'home.entity.sync.title': 'Copia en GitHub',
  'home.entity.sync.purpose':
    'Una copia fuera de tu equipo, en un repositorio privado tuyo. Es opcional.',
  'home.entity.sync.step.1': 'En Respaldo, GitHub, conectás el repositorio.',
  'home.entity.sync.step.2': 'Las versiones se siguen guardando en tu carpeta como siempre.',
  'home.entity.sync.step.3': 'Subís los cambios cuando querés, o dejás que se suban solos.',
  'home.entity.sync.step.4': 'Si hubo cambios desde otro equipo, un aviso te lleva a unirlos.',

  'home.entity.settings.purpose': 'Tema, avisos, respaldo y espacio de trabajo.',
  'home.entity.settings.step.1': 'Abrís Configuración al pie de la barra lateral.',
  'home.entity.settings.step.2': 'Elegís un grupo de ajustes.',
  'home.entity.settings.step.3': 'Los cambios se aplican al instante y se guardan.',

  'home.entity.shortcuts.title': 'Atajos de teclado',
  'home.entity.shortcuts.purpose': 'Casi todo se puede hacer con el teclado.',
  'home.entity.shortcuts.step.1':
    'Apretás "?" en cualquier pantalla, o abrís la ayuda al lado de "mi cerebro".',
  'home.entity.shortcuts.step.2': 'Ves los atajos de la página y los que sirven en todos lados.',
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
  ...shellEs,
  ...editorEs,
  ...todayEs,
  ...tasksEs,
  ...writingEs,
  ...booksEs,
  ...musicEs,
  ...mediaEs,
  ...backupEs,
} as const;

export type EsDictionary = typeof es;
export type TranslationKey = keyof EsDictionary;
