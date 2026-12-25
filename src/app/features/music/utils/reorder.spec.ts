import { moveItem } from './reorder';

describe('moveItem', () => {
  it('moves in both directions', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  });

  it('ignores moves that change nothing or leave the list', () => {
    expect(moveItem(['a', 'b'], 1, 1)).toBeNull();
    expect(moveItem(['a', 'b'], 1, 2)).toBeNull();
    expect(moveItem(['a', 'b'], -1, 0)).toBeNull();
  });
});
