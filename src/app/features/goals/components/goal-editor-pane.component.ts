import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { FocusModeService } from '@core/focus-mode/focus-mode.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { LEAD_PRESETS } from '@core/reminders/goal-cadence.utils';
import type { Tag } from '@core/tags/tag.types';
import { ConnectionsPanelContainer } from '@shared/connections/connections-panel.container';
import { EditorComponent } from '@shared/editor/editor.component';
import { MenuItemComponent } from '@shared/editor/menu-item.component';
import { entityCrumbs } from '@shared/entity-editor/entity-crumbs';
import { EntityDateComponent } from '@shared/entity-editor/entity-date.component';
import {
  EntityEditorComponent,
  type EntitySaveStatus,
} from '@shared/entity-editor/entity-editor.component';
import { EntityFieldComponent } from '@shared/entity-editor/entity-field.component';
import { EntityVersionsComponent } from '@shared/entity-editor/entity-versions.component';
import { IconComponent } from '@shared/icon/icon.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';
import { CheckButtonComponent } from '@shared/ui/check-button.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';

import { GOAL_KIND, GOAL_PRIORITIES, type Goal, type GoalPriority } from '../models/goal.types';
import type { GoalView } from '../models/goal-view';
import { GoalConstellationEditorComponent } from './goal-constellation-editor.component';
import { GoalStepsComponent, type StepsEdit } from './goal-steps.component';

export type SaveStatus = EntitySaveStatus;

@Component({
  selector: 'mc-goal-editor-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CheckButtonComponent,
    ConnectionsPanelContainer,
    EditorComponent,
    EntityDateComponent,
    EntityEditorComponent,
    EntityFieldComponent,
    EntityVersionsComponent,
    GoalConstellationEditorComponent,
    GoalStepsComponent,
    IconComponent,
    MenuItemComponent,
    SegmentedComponent,
    TagPickerComponent,
  ],
  templateUrl: './goal-editor-pane.component.html',
  styleUrl: './goal-editor-pane.component.css',
})
export class GoalEditorPaneComponent {
  protected readonly entityKind = GOAL_KIND;
  readonly goal = input.required<Goal>();
  /** How the goal stands today, in words. */
  readonly tone = input.required<GoalView['tone']>();
  readonly left = input.required<string>();
  readonly folder = input<string>('');
  readonly status = input<SaveStatus>('saved');
  readonly availableTags = input.required<readonly Tag[]>();
  readonly editable = input<boolean>(true);
  readonly dormant = input<boolean>(false);
  // why: the container passes the general setting so "Como en Ajustes (…)" can say
  //      what it falls back to.
  readonly globalLeadMinutes = input.required<number>();
  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly completedChange = output<boolean>();
  readonly deadlineChange = output<string | null>();
  readonly deadlineTimeChange = output<string | null>();
  readonly removeGoal = output<void>();
  readonly moveToFolder = output<void>();
  readonly addTag = output<string>();
  readonly removeTag = output<string>();
  readonly priorityChange = output<GoalPriority>();
  readonly reminderEnabledChange = output<boolean>();
  readonly notifyOnDormantChange = output<boolean>();
  readonly reminderLeadMinutesChange = output<number | null>();
  readonly stepsEdit = output<StepsEdit>();

  private readonly i18n = inject(I18nService);
  protected readonly focusMode = inject(FocusModeService);
  protected readonly leadPresets = LEAD_PRESETS;
  protected readonly priorities = GOAL_PRIORITIES.map((value) => ({
    value,
    label: this.t(`goals.priority.${value}`),
  }));
  protected readonly crumbs = computed(() =>
    entityCrumbs(this.t('goals.title'), '/goals', this.folder()),
  );
  protected readonly checkLabel = computed(() =>
    this.i18n.t(this.goal().completed ? 'goals.editor.markPending' : 'goals.editor.markDone', {
      title: this.goal().title || this.t('goals.untitledTitle'),
    }),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
  protected asKey(key: string): TranslationKey {
    return key as TranslationKey;
  }
  protected onPriority(value: string): void {
    this.priorityChange.emit(value as GoalPriority);
  }
  protected onTime(event: Event): void {
    this.deadlineTimeChange.emit((event.target as HTMLInputElement).value || null);
  }
  protected onReminderToggle(event: Event): void {
    this.reminderEnabledChange.emit((event.target as HTMLInputElement).checked);
  }
  protected onNotifyOnDormantToggle(event: Event): void {
    this.notifyOnDormantChange.emit((event.target as HTMLInputElement).checked);
  }
  protected onLeadMinutesSelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.reminderLeadMinutesChange.emit(value === '' ? null : Number(value));
  }
  protected globalLeadLabel(): string {
    const minutes = this.globalLeadMinutes();
    const preset = this.leadPresets.find((p) => p.minutes === minutes);
    return preset ? this.t(this.asKey(preset.labelKey)) : `${minutes} min`;
  }
}
