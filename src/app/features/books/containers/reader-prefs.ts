const DROP_CAP_KEY = 'mc.books.reader.dropCap';

/** The large first letter of a chapter is on until the person turns it off. */
export const loadDropCap = (): boolean => localStorage.getItem(DROP_CAP_KEY) !== 'off';

export const saveDropCap = (on: boolean): void =>
  localStorage.setItem(DROP_CAP_KEY, on ? 'on' : 'off');
