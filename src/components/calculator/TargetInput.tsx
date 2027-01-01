import { Clock } from 'lucide-react';
import type { FormState, FormErrors } from '@/types/calculator';
import { TARGET_SHORTCUTS } from '@/data/devicePresets';

interface TargetInputProps {
  form: FormState;
  errors: FormErrors;
  updateForm: (updater: (prev: FormState) => FormState) => void;
}

export function TargetInput({ form, errors, updateForm }: TargetInputProps) {
  const setShortcut = (hours: number) =>
    updateForm((prev) => ({ ...prev, targetHoursText: String(hours), targetMinutesText: '0' }));

  const isShortcutActive = (hours: number) =>
    form.targetHoursText.trim() === String(hours) &&
    (form.targetMinutesText.trim() === '0' || form.targetMinutesText.trim() === '');

  return (
    <fieldset className="card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70">
          <Clock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <legend className="text-base font-semibold text-navy-900">
            2. How long do you need power?
          </legend>
          <p className="mt-0.5 text-sm text-navy-600">
            Set your target outage length so we can tell you if your battery will last.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TARGET_SHORTCUTS.map((hours) => {
          const active = isShortcutActive(hours);
          return (
            <button
              key={hours}
              type="button"
              onClick={() => setShortcut(hours)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                active
                  ? 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600/20'
                  : 'border-navy-900/10 bg-cream-50/60 text-navy-700 hover:border-teal-400 hover:bg-white'
              }`}
              aria-pressed={active}
            >
              {hours} hr{hours > 1 ? 's' : ''}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-28">
          <label htmlFor="targetH" className="label-text">Hours</label>
          <input
            id="targetH"
            type="text"
            inputMode="numeric"
            className="input-field mt-1.5 text-base font-medium"
            value={form.targetHoursText}
            onChange={(e) => updateForm((prev) => ({ ...prev, targetHoursText: e.target.value }))}
            aria-invalid={!!errors.target}
          />
        </div>
        <div className="w-28">
          <label htmlFor="targetM" className="label-text">Minutes</label>
          <input
            id="targetM"
            type="text"
            inputMode="numeric"
            className="input-field mt-1.5 text-base font-medium"
            value={form.targetMinutesText}
            onChange={(e) => updateForm((prev) => ({ ...prev, targetMinutesText: e.target.value }))}
            aria-invalid={!!errors.target}
          />
        </div>
      </div>
      {errors.target && (
        <p className="error-text" id="target-error">{errors.target}</p>
      )}
    </fieldset>
  );
}
