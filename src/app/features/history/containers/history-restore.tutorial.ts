import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: started by hand only. Taking the whole workspace back is the heaviest action
//      of the page, and the last step has no `action`: waiting for the real submit
//      would make the person restore everything just by following the guide.
//      Its anchors live in the year views.
export const HISTORY_RESTORE_TUTORIAL: TutorialDefinition = {
  id: 'history-restore',
  pageId: 'history',
  labelKey: 'history.tutorial.flow.restore',
  steps: [
    {
      anchorSelector: '[data-tutorial="history-timeline"]',
      titleKey: 'history.tutorial.restore.pick.title',
      bodyKey: 'history.tutorial.restore.pick.body',
      placement: 'right',
      action: { event: 'click', selector: '.timeline .commit', icon: 'clock-counter-clockwise' },
    },
    {
      anchorSelector: '[data-tutorial="history-restore-commit-button"]',
      titleKey: 'history.tutorial.restore.scope.title',
      bodyKey: 'history.tutorial.restore.scope.body',
      placement: 'top',
      // why: el botón no aparece si el commit seleccionado ya es HEAD
      //      (nada que restaurar) — degradar sin bloquear el resto del flujo.
      skipIfMissing: true,
      action: { event: 'click', icon: 'arrow-counter-clockwise' },
      moreDetail: { bodyKey: 'history.tutorial.restore.scope.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="history-restore-confirm"]',
      titleKey: 'history.tutorial.restore.confirm.title',
      bodyKey: 'history.tutorial.restore.confirm.body',
      placement: 'top',
      skipIfMissing: true,
    },
  ],
};
