import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { AutofocusDirective } from '@shared/forms/autofocus.directive';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { CheckButtonComponent } from '@shared/ui/check-button.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import { type GoalStep, newGoalStep } from '../models/goal.types';

/** Applied by the owner to the current steps, so quick edits in a row don't overwrite each other. */
export type StepsEdit = (steps: readonly GoalStep[]) => readonly GoalStep[];

@Component({
  selector: 'mc-goal-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AutofocusDirective, CheckButtonComponent, MenuButtonComponent, TextFieldComponent],
  template: `
    @if (steps().length > 0) {
      <ul>
        @for (step of steps(); track step.id) {
          <li class="step" [class.done]="step.done">
            <mc-check-button
              [checked]="step.done"
              [disabled]="!editable()"
              [label]="
                t(step.done ? 'goals.steps.markPending' : 'goals.steps.markDone', {
                  title: nameOf(step),
                })
              "
              (toggled)="toggle(step.id, $event)"
            />
            @if (renaming() === step.id) {
              <input
                #field
                type="text"
                mcAutofocus
                [value]="step.title"
                [attr.aria-label]="t('goals.steps.titleAria')"
                (keydown.enter)="rename(step.id, field.value)"
                (keydown.escape)="renaming.set(null)"
                (blur)="rename(step.id, field.value)"
              />
            } @else {
              <span class="title" [title]="nameOf(step)">{{ nameOf(step) }}</span>
              @if (step.id === nextId()) {
                <span class="next">{{ t('goals.steps.next') }}</span>
              }
              @if (editable()) {
                <mc-menu-button
                  class="more"
                  variant="quiet"
                  icon="dots-three-vertical"
                  [iconOnly]="true"
                  [label]="t('goals.steps.actions', { title: nameOf(step) })"
                  [options]="actions"
                  (choose)="onAction($event, step.id)"
                />
              }
            }
          </li>
        }
      </ul>
    }
    @if (editable()) {
      <mc-text-field
        icon="plus"
        [clearable]="false"
        [placeholder]="t('goals.steps.add')"
        [(value)]="draft"
        (submitted)="add($event)"
      />
    }
  `,
  styleUrl: './goal-steps.component.css',
})
export class GoalStepsComponent {
  readonly steps = input.required<readonly GoalStep[]>();
  readonly editable = input<boolean>(true);
  readonly edit = output<StepsEdit>();

  private readonly i18n = inject(I18nService);
  protected readonly draft = signal('');
  protected readonly renaming = signal<string | null>(null);
  protected readonly nextId = computed(() => this.steps().find((s) => !s.done)?.id ?? null);
  protected readonly actions: readonly MenuOption[] = [
    { key: 'rename', label: this.t('goals.editor.starRename'), icon: 'pencil-simple' },
    {
      key: 'remove',
      label: this.t('goals.editor.starRemove'),
      icon: 'trash',
      danger: true,
      separator: true,
    },
  ];

  protected t(key: TranslationKey, params?: Record<string, string>): string {
    return this.i18n.t(key, params);
  }
  protected nameOf(step: GoalStep): string {
    return step.title || this.t('goals.steps.placeholder');
  }

  protected add(raw: string): void {
    const title = raw.trim();
    if (!title) return;
    const step = newGoalStep(title);
    this.edit.emit((steps) => [...steps, step]);
    this.draft.set('');
  }
  protected toggle(id: string, done: boolean): void {
    this.edit.emit((steps) => steps.map((s) => (s.id === id ? { ...s, done } : s)));
  }
  protected onAction(key: string, id: string): void {
    if (key === 'rename') this.renaming.set(id);
    else this.edit.emit((steps) => steps.filter((s) => s.id !== id));
  }
  protected rename(id: string, raw: string): void {
    if (this.renaming() !== id) return;
    this.renaming.set(null);
    const title = raw.trim();
    if (title) this.edit.emit((steps) => steps.map((s) => (s.id === id ? { ...s, title } : s)));
  }
}
