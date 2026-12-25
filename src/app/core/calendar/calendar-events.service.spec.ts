import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';

import { GoalsService } from '@features/goals/services/goals.service';
import { NotesService } from '@features/notes/services/notes.service';
import { RemindersService } from '@features/reminders/services/reminders.service';
import { TasksService } from '@features/tasks/services/tasks.service';

import { CalendarEventsService } from './calendar-events.service';

describe('CalendarEventsService', () => {
  let svc: CalendarEventsService;
  const reminders = signal<readonly unknown[]>([]);

  beforeEach(() => {
    reminders.set([]);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: TasksService,
          useValue: { summaries: signal([]) },
        },
        {
          provide: GoalsService,
          useValue: { summaries: signal([]) },
        },
        {
          provide: RemindersService,
          useValue: { summaries: reminders },
        },
        {
          provide: NotesService,
          useValue: {
            summaries: signal([
              {
                id: 'n1',
                title: 'Con fecha',
                updatedAt: '2026-08-01T00:00:00.000Z',
                tags: ['t1'],
                folder: '',
                position: '0',
                preview: '',
                scheduledFor: '2026-08-01',
              },
              {
                id: 'n2',
                title: 'Sin fecha',
                updatedAt: '2026-08-01T00:00:00.000Z',
                tags: [],
                folder: '',
                position: '1',
                preview: '',
                scheduledFor: null,
              },
            ]),
          },
        },
      ],
    });
    svc = TestBed.inject(CalendarEventsService);
  });

  it('projects only notes with scheduledFor into events', () => {
    const events = svc.events();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      kind: 'note',
      entityId: 'n1',
      title: 'Con fecha',
      date: '2026-08-01',
      tags: ['t1'],
      done: false,
    });
  });

  it('filters by kind, tag and text at once', () => {
    const all = { kinds: new Set(['note'] as const), tagIds: new Set<string>(), query: '' };
    expect(svc.filter(svc.events(), all)).toHaveLength(1);
    expect(svc.filter(svc.events(), { ...all, kinds: new Set() })).toHaveLength(0);
    expect(svc.filter(svc.events(), { ...all, tagIds: new Set(['t2']) })).toHaveLength(0);
    expect(svc.filter(svc.events(), { ...all, query: ' con FECHA ' })).toHaveLength(1);
    expect(svc.filter(svc.events(), { ...all, query: 'otra' })).toHaveLength(0);
  });

  it('keeps the hour and the tags of a reminder and sorts the day by hour', () => {
    const base = { done: false, paused: false, tags: ['t9'] };
    reminders.set([
      { ...base, id: 'late', title: 'A', dueAt: '2026-08-02T18:00' },
      { ...base, id: 'early', title: 'B', dueAt: '2026-08-02T09:30' },
    ]);
    const day = svc.events().filter((e) => e.date === '2026-08-02');
    expect(day.map((e) => [e.entityId, e.time, e.tags])).toEqual([
      ['early', '09:30', ['t9']],
      ['late', '18:00', ['t9']],
    ]);
  });
});
