export type FileView = 'list' | 'cork';

const KEY = 'mc.files.view';

// why: a display preference, not content — it stays in the browser like the theme.
export const readFileView = (): FileView => {
  try {
    return localStorage.getItem(KEY) === 'cork' ? 'cork' : 'list';
  } catch {
    return 'list';
  }
};

export const writeFileView = (view: FileView): void => {
  try {
    localStorage.setItem(KEY, view);
  } catch {
    // why: with storage blocked the choice simply lasts until the page is left.
  }
};
