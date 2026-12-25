import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ErrorService } from '@core/errors/error.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { RelationsService } from '@core/relations/relations.service';
import { RemindersService } from '@features/reminders/services/reminders.service';

import { EntityReminderService } from './entity-reminder.service';

const NOTE = { kind: 'note', id: 'n1' };

const relation = (id: string, reminderId: string, origin: string) => ({
  id,
  from: NOTE,
  to: { kind: 'reminder', id: reminderId },
  origin,
});

describe('EntityReminderService', () => {
  const reminders = { summaries: vi.fn(), create: vi.fn(), deleteToTrash: vi.fn() };
  const relations = { outgoingFor: vi.fn(), create: vi.fn(), remove: vi.fn() };
  const errors = { report: vi.fn() };
  const workspace = { ensureWritable: vi.fn(), reauthorize: vi.fn() };
  let service: EntityReminderService;

  beforeEach(() => {
    vi.resetAllMocks();
    reminders.summaries.mockReturnValue([]);
    relations.outgoingFor.mockReturnValue([]);
    TestBed.configureTestingModule({
      providers: [
        { provide: RemindersService, useValue: reminders },
        { provide: RelationsService, useValue: relations },
        { provide: ErrorService, useValue: errors },
        { provide: WorkspaceService, useValue: workspace },
      ],
    });
    service = TestBed.inject(EntityReminderService);
  });

  it('lists pending reminders created for the entity, not mentioned or done ones', () => {
    reminders.summaries.mockReturnValue([
      { id: 'own', done: false },
      { id: 'done', done: true },
      { id: 'mentioned', done: false },
    ]);
    relations.outgoingFor.mockReturnValue([
      relation('r1', 'own', 'manual'),
      relation('r2', 'done', 'manual'),
      relation('r3', 'mentioned', 'editor'),
      relation('r4', 'deleted', 'manual'),
    ]);

    expect(service.pendingFor(NOTE).map((r) => r.relationId)).toEqual(['r1']);
  });

  it('creates the reminder and links it to the entity', async () => {
    reminders.create.mockResolvedValue({ id: 'new' });

    expect(await service.add(NOTE, 'Reunión', '2027-01-02T09:00')).toBe(true);
    expect(reminders.create).toHaveBeenCalledWith('Reunión', '2027-01-02T09:00');
    expect(relations.create).toHaveBeenCalledWith({
      from: NOTE,
      to: { kind: 'reminder', id: 'new' },
      origin: 'manual',
    });
  });

  it('reports the failure and links nothing when the reminder cannot be saved', async () => {
    reminders.create.mockRejectedValue(new Error('disk'));

    expect(await service.add(NOTE, 'Reunión', '2027-01-02T09:00')).toBe(false);
    expect(errors.report).toHaveBeenCalledOnce();
    expect(relations.create).not.toHaveBeenCalled();
  });
});
