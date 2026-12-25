import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { plain } from '../services/list-sections';

interface Segment {
  readonly text: string;
  readonly hit: boolean;
}

const split = (text: string, query: string): readonly Segment[] => {
  const needle = plain(query.trim());
  // why: folding accents can change the length of some characters; when it does, the
  //      positions no longer line up, so skip the highlight instead of misplacing it.
  const haystack = plain(text.normalize('NFC'));
  if (!needle || haystack.length !== text.length) return [{ text, hit: false }];
  const out: Segment[] = [];
  let cursor = 0;
  for (let at = haystack.indexOf(needle); at >= 0; at = haystack.indexOf(needle, cursor)) {
    if (at > cursor) out.push({ text: text.slice(cursor, at), hit: false });
    cursor = at + needle.length;
    out.push({ text: text.slice(at, cursor), hit: true });
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor), hit: false });
  return out;
};

@Component({
  selector: 'mc-highlight-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // why: on one line — any space between the pieces would show up in the text.
  // prettier-ignore
  template: `@for (s of segments(); track $index) {@if (s.hit) {<mark>{{ s.text }}</mark>} @else {<span>{{ s.text }}</span>}}`,
  styles: `
    :host {
      white-space: pre-wrap;
    }
    mark {
      border-radius: 2px;
      background: var(--mc-chalk-mark);
      color: var(--mc-chalk-bg);
    }
  `,
})
export class HighlightTextComponent {
  readonly text = input.required<string>();
  readonly query = input('');
  protected readonly segments = computed(() => split(this.text(), this.query()));
}
