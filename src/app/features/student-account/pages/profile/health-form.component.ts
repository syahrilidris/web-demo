import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProfileValues } from '../../models/student.model';
import { HEALTH_CONDITIONS } from '../../profile-sections';

/** Yes / No for each condition, a note when the answer is Yes, and the attestation. */
@Component({
  selector: 'app-health-form',
  host: { class: 'block' },
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50 p-4 dark:bg-brand-500/10">
      <div>
        <h3 class="text-base font-semibold text-gray-900 dark:text-white">Do you have any of the following diseases or conditions?</h3>
        <p class="text-sm text-gray-600 dark:text-gray-300">Select Yes or No for each. If Yes, please add details.</p>
      </div>
      <div class="flex items-center gap-4 text-sm">
        <span class="font-semibold text-brand-700 dark:text-brand-200">{{ answered() }} of {{ conditions.length }} answered</span>
        <button type="button" class="cursor-pointer font-semibold text-brand-600 underline-offset-2 hover:underline dark:text-brand-300" (click)="setAllNo()">Set all to No</button>
      </div>
    </div>

    <ul class="mt-2 divide-y divide-gray-100 dark:divide-white/5">
      @for (item of conditions; track item[0]) {
        <li class="py-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="text-sm font-medium text-gray-800 dark:text-gray-200">{{ item[1] }}</span>
            <span class="inline-flex rounded-xl bg-gray-100 p-1 dark:bg-white/5" role="radiogroup" [attr.aria-label]="item[1]">
              @for (choice of choices; track choice.value) {
                <button
                  type="button"
                  role="radio"
                  class="min-w-14 cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-medium transition"
                  [class]="values[item[0]] === choice.value ? (choice.value === 'yes' ? 'bg-error-500 text-white' : 'bg-success-500 text-white') : 'text-gray-500 hover:text-gray-800'"
                  [attr.aria-checked]="values[item[0]] === choice.value"
                  (click)="answer(item[0], choice.value)"
                >{{ choice.label }}</button>
              }
            </span>
          </div>
          @if (values[item[0]] === 'yes') {
            <input
              class="ao-input mt-3 w-full"
              [class.!border-error-400]="submitted && !values[item[0] + '_note']?.trim()"
              placeholder="Please add details"
              [attr.aria-label]="item[1] + ' details'"
              [value]="values[item[0] + '_note']"
              (input)="note(item[0], $event)"
            />
          }
        </li>
      }
    </ul>

    <label class="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm" [class]="submitted && values['hd_attestation_confirm'] !== 'yes' ? 'border-error-400' : 'border-gray-200 dark:border-white/10'">
      <input type="checkbox" class="mt-0.5 size-4 accent-brand-500" [checked]="values['hd_attestation_confirm'] === 'yes'" (change)="attest($event)" />
      <span>
        <span class="block text-[11px] font-semibold uppercase tracking-wide text-gray-500">Attestation</span>
        I confirm that the health declaration information above is accurate.
      </span>
    </label>
  `,
})
export class HealthFormComponent {
  @Input({ required: true }) values: ProfileValues = {};
  @Input() submitted = false;
  @Output() valuesChange = new EventEmitter<ProfileValues>();

  readonly conditions = HEALTH_CONDITIONS;
  readonly choices = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ];

  answered(): number {
    return HEALTH_CONDITIONS.filter(([code]) => this.values[code] === 'yes' || this.values[code] === 'no').length;
  }

  setAllNo(): void {
    const next = { ...this.values };
    for (const [code] of HEALTH_CONDITIONS) {
      next[code] = 'no';
      next[`${code}_note`] = '';
    }
    this.valuesChange.emit(next);
  }

  answer(code: string, value: string): void {
    this.valuesChange.emit({ ...this.values, [code]: value, ...(value === 'no' ? { [`${code}_note`]: '' } : {}) });
  }

  note(code: string, event: Event): void {
    this.valuesChange.emit({ ...this.values, [`${code}_note`]: (event.target as HTMLInputElement).value });
  }

  attest(event: Event): void {
    this.valuesChange.emit({ ...this.values, hd_attestation_confirm: (event.target as HTMLInputElement).checked ? 'yes' : 'no' });
  }
}
