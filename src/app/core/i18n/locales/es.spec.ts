import { backupEs } from './es/backup';
import { booksEs } from './es/books';
import { editorEs } from './es/editor';
import { mediaEs } from './es/media';
import { musicEs } from './es/music';
import { shellEs } from './es/shell';
import { tasksEs } from './es/tasks';
import { todayEs } from './es/today';
import { writingEs } from './es/writing';
import { es } from './es';

describe('es dictionary', () => {
  // why: the area files are spread over the base dictionary, so a repeated key
  //      would silently replace someone else's text instead of failing to compile.
  it('keeps every area key unique', () => {
    const areas = [
      shellEs,
      editorEs,
      todayEs,
      tasksEs,
      writingEs,
      booksEs,
      musicEs,
      mediaEs,
      backupEs,
    ];
    const keys = areas.flatMap((area) => Object.keys(area));
    const repeated = keys.filter((key, i) => keys.indexOf(key) !== i);
    expect(repeated).toEqual([]);
  });

  it('never ships an empty string', () => {
    const empty = Object.entries(es).filter(([, text]) => String(text).trim() === '');
    expect(empty).toEqual([]);
  });
});
