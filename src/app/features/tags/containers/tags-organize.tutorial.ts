import type { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: a flow of its own, not extra steps of `tags`: these anchors only exist once
//      there is a tag, and `TagsContainer` registers and disposes it to match. On a
//      phone the buttons live in the tag's own screen, hence skipIfMissing.
export const TAGS_ORGANIZE_TUTORIAL: TutorialDefinition = {
  id: 'tags-organize',
  pageId: 'tags',
  labelKey: 'tags.tutorial.flow.organize',
  steps: [
    {
      anchorSelector: '[data-tutorial="tags-row-dot"]',
      titleKey: 'tags.tutorial.organize.recolor.title',
      bodyKey: 'tags.tutorial.organize.recolor.body',
      action: { event: 'click', icon: 'palette' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="tags-rename"]',
      titleKey: 'tags.tutorial.organize.rename.title',
      bodyKey: 'tags.tutorial.organize.rename.body',
      action: { event: 'click', icon: 'pencil-simple' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="tags-merge"]',
      titleKey: 'tags.tutorial.organize.merge.title',
      bodyKey: 'tags.tutorial.organize.merge.body',
      action: { event: 'click' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="tags-delete"]',
      titleKey: 'tags.tutorial.organize.delete.title',
      bodyKey: 'tags.tutorial.organize.delete.body',
      action: { event: 'click', icon: 'trash' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
  ],
};

export function registerTagsOrganizeTutorial(tutorials: TutorialService): () => void {
  return tutorials.register(TAGS_ORGANIZE_TUTORIAL, { autoStartIfUnseen: false });
}
