import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const HISTORY_TUTORIAL: TutorialDefinition = {
  id: 'history',
  pageId: 'history',
  labelKey: 'history.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="history-timeline"]',
      titleKey: 'history.tutorial.timeline.title',
      bodyKey: 'history.tutorial.timeline.body',
      placement: 'right',
      moreDetail: { bodyKey: 'history.tutorial.timeline.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="history-search"]',
      titleKey: 'history.tutorial.search.title',
      bodyKey: 'history.tutorial.search.body',
      placement: 'bottom',
    },
    {
      anchorSelector: '[data-tutorial="history-diff"]',
      titleKey: 'history.tutorial.diff.title',
      bodyKey: 'history.tutorial.diff.body',
      placement: 'left',
      skipIfMissing: true,
    },
    {
      // why: no `action` on purpose. A step that waited for the click would make
      //      the person restore something just by following the guide.
      anchorSelector: '[data-tutorial="history-restore"]',
      titleKey: 'history.tutorial.restore.title',
      bodyKey: 'history.tutorial.restore.body',
      placement: 'bottom',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="history-year"]',
      titleKey: 'history.tutorial.year.title',
      bodyKey: 'history.tutorial.year.body',
      placement: 'top',
    },
  ],
};
