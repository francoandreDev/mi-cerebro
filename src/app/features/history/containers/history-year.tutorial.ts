import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the year views keep their own flow, started by hand from "Guía de la
//      página". Its anchors only exist while HistoryYearContainer is mounted.
export const HISTORY_YEAR_TUTORIAL: TutorialDefinition = {
  id: 'history-year',
  pageId: 'history',
  labelKey: 'history.tutorial.flow.year',
  steps: [
    {
      anchorSelector: '[data-tutorial="history-zoom"]',
      titleKey: 'history.tutorial.zoom.title',
      bodyKey: 'history.tutorial.zoom.body',
      placement: 'bottom',
      action: { event: 'keydown', key: '+', icon: 'plus' },
      moreDetail: { bodyKey: 'history.tutorial.zoom.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="history-milestones-filter"]',
      titleKey: 'history.tutorial.milestones.title',
      bodyKey: 'history.tutorial.milestones.body',
      placement: 'bottom',
      skipIfMissing: true,
    },
    {
      // why: moving with "[" and "]" only shows something once there are milestones.
      anchorSelector: '[data-tutorial="history-zoom"]',
      titleKey: 'history.tutorial.nav.title',
      bodyKey: 'history.tutorial.nav.body',
      placement: 'bottom',
      tier: 'avanzado',
      action: { event: 'keydown', key: ']', icon: 'arrow-right' },
    },
    {
      anchorSelector: '[data-tutorial="history-milestone-mark"]',
      titleKey: 'history.tutorial.milestoneMark.title',
      bodyKey: 'history.tutorial.milestoneMark.body',
      placement: 'top',
      tier: 'avanzado',
      skipIfMissing: true,
      action: { event: 'click', icon: 'flag' },
    },
  ],
};
