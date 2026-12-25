import { MC_INTERNAL_DND_TYPE } from '@shared/utils/dnd';

import type { DayEvent } from '../utils/day-events';

/** Drags a task out of a day; the month grid reads `id::day` on drop. */
export const startTaskDrag = (event: DragEvent, task: DayEvent): void => {
  if (!event.dataTransfer) return;
  event.stopPropagation();
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData(MC_INTERNAL_DND_TYPE, `${task.entityId}::${task.date}`);
};
