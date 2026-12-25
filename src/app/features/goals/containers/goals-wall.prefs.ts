export type GoalViewMode = 'sky' | 'list';

const VIEW_KEY = 'mc.goals.wall.viewMode';
const PHONE = '(max-width: 640px)';

export const isPhone = (): boolean => window.matchMedia?.(PHONE).matches ?? false;

// why: on a phone the list always comes first; the sky is one tap away but isn't
//      remembered there.
export const readView = (): GoalViewMode => {
  try {
    if (isPhone()) return 'list';
    return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'sky';
  } catch {
    return 'sky';
  }
};

export const saveView = (mode: GoalViewMode): void => {
  try {
    if (isPhone()) return;
    localStorage.setItem(VIEW_KEY, mode === 'list' ? 'list' : 'wall');
  } catch {
    // why: a full or blocked storage only costs remembering the preference.
  }
};
