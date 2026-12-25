export type TaskViewMode = 'garden' | 'list';

const NIGHT_KEY = 'mc.tasks.garden.night';
const VIEW_KEY = 'mc.tasks.garden.viewMode';

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // why: a full or blocked storage only costs remembering the preference.
  }
};

export const readNight = (): boolean => read(NIGHT_KEY) === '1';
export const saveNight = (on: boolean): void => write(NIGHT_KEY, on ? '1' : '0');
export const readView = (): TaskViewMode => (read(VIEW_KEY) === 'list' ? 'list' : 'garden');
export const saveView = (mode: TaskViewMode): void => write(VIEW_KEY, mode);
