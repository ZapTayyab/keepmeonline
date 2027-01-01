import { BatteryCharging } from 'lucide-react';
import type { FormState, CapacityMode, FormErrors } from '@/types/calculator';
import { CAPACITY_PRESETS, DEEP_CYCLE_BATTERY_TYPES } from '@/data/devicePresets';
import { parseNumber } from '@/lib/validation';
import { energyFromVoltageAh } from '@/lib/calculations';
import { formatWh } from '@/lib/formatting';

interface BatteryInputProps {
  form: FormState;
  errors: FormErrors;
  updateForm: (updater: (prev: FormState) => FormState) => void;
}

export function BatteryInput({ form, errors, updateForm }: BatteryInputProps) {
  const setMode = (mode: CapacityMode) =>
    updateForm((prev) => ({ ...prev, capacityMode: mode }));

  const applyPreset = (wh?: number, voltage?: number, ah?: number, mode?: CapacityMode) =>
    updateForm((prev) => ({
      ...prev,
      capacityMode: mode ?? prev.capacityMode,
      whText: wh !== undefined ? String(wh) : prev.whText,
      voltageText: voltage !== undefined ? String(voltage) : prev.voltageText,
      ahText: ah !== undefined ? String(ah) : prev.ahText,
    }));

  const selectDeepCycleType = (usablePercent: string) =>
    updateForm((prev) => ({
      ...prev,
      capacityMode: 'voltAmpHour',
      voltageText: '12',
      ahText: '100',
      usageMode: 'percent',
      usablePercentText: usablePercent,
    }));

  const isPresetActive = (preset: (typeof CAPACITY_PRESETS)[number]) => {
    if (preset.mode !== form.capacityMode) return false;
    if (preset.mode === 'wh') return form.whText.trim() === String(preset.wh);
    return (
      form.voltageText.trim() === String(preset.voltage) &&
      form.ahText.trim() === String(preset.ah)
    );
  };

  const is12v100ahActive =
    form.capacityMode === 'voltAmpHour' &&
    form.voltageText.trim() === '12' &&
    form.ahText.trim() === '100';

  const parsedV = parseNumber(form.voltageText);
  const parsedAh = parseNumber(form.ahText);
  const computedVahWh =
    parsedV !== null && parsedAh !== null && parsedV > 0 && parsedAh > 0
      ? energyFromVoltageAh(parsedV, parsedAh)
      : null;

  return (
    <fieldset className="card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70">
          <BatteryCharging className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <legend className="text-base font-semibold text-navy-900">
            1. What backup battery do you have?
          </legend>
          <p className="mt-0.5 text-sm text-navy-600">
            Pick a common size or type the rating printed on the battery label.
          </p>
        </div>
      </div>

      {/* Quick size picks */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CAPACITY_PRESETS.map((preset) => {
          const active = isPresetActive(preset);
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.wh, preset.voltage, preset.ah, preset.mode)}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600/20'
                  : 'border-navy-900/10 bg-cream-50/60 text-navy-800 hover:border-teal-400 hover:bg-white'
              }`}
              aria-pressed={active}
            >
              <span className="block text-sm font-semibold">{preset.label}</span>
              <span className="block text-[11px] text-navy-600">{preset.hint}</span>
            </button>
          );
        })}
      </div>

      {/* Explicit battery type prompt for 12 V × 100 Ah preset */}
      {is12v100ahActive && (
        <div
          className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-4"
          role="group"
          aria-labelledby="battery-type-heading"
        >
          <p id="battery-type-heading" className="text-sm font-semibold text-navy-900">
            Which battery type is your 12 V × 100 Ah battery?
          </p>
          <p className="mt-0.5 text-xs text-navy-600">
            This sets the default usable battery percentage. You can edit it anytime here or in optional settings.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEEP_CYCLE_BATTERY_TYPES.map((type) => {
              const selected =
                form.usageMode === 'percent' &&
                form.usablePercentText.trim() === type.usablePercent;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => selectDeepCycleType(type.usablePercent)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                    selected
                      ? 'border-teal-600 bg-white text-teal-900 ring-1 ring-teal-600/25 shadow-sm'
                      : 'border-navy-900/10 bg-white/75 text-navy-800 hover:border-teal-400 hover:bg-white'
                  }`}
                >
                  <span className="block text-sm font-semibold">{type.label}</span>
                  <span className="block text-xs text-navy-600">{type.note}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-teal-200/70 pt-3">
            <label htmlFor="preset-usable-percent" className="text-xs font-medium text-navy-700">
              Usable battery share:
            </label>
            <input
              id="preset-usable-percent"
              type="text"
              inputMode="decimal"
              className="input-field w-20 !py-1 !text-sm text-right tabular-nums font-medium"
              value={form.usablePercentText}
              disabled={form.usageMode === 'alreadyUsable'}
              onChange={(e) =>
                updateForm((prev) => ({
                  ...prev,
                  usageMode: 'percent',
                  usablePercentText: e.target.value,
                }))
              }
              aria-invalid={!!errors.usable}
            />
            <span className="text-xs font-medium text-navy-600">%</span>
            {form.usageMode === 'alreadyUsable' && (
              <span className="text-xs text-navy-600">
                (Skipped — &ldquo;already usable&rdquo; is enabled in optional settings.)
              </span>
            )}
            {errors.usable && <p className="error-text w-full">{errors.usable}</p>}
          </div>
        </div>
      )}

      {/* Wh vs V×Ah segmented switch */}
      <div className="mt-4 flex rounded-xl bg-cream-100 p-1">
        <button
          type="button"
          onClick={() => setMode('wh')}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
            form.capacityMode === 'wh'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-navy-600 hover:text-navy-900'
          }`}
          aria-pressed={form.capacityMode === 'wh'}
        >
          Listed in Wh
        </button>
        <button
          type="button"
          onClick={() => setMode('voltAmpHour')}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
            form.capacityMode === 'voltAmpHour'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-navy-600 hover:text-navy-900'
          }`}
          aria-pressed={form.capacityMode === 'voltAmpHour'}
        >
          Listed in V &amp; Ah
        </button>
      </div>

      {form.capacityMode === 'wh' ? (
        <div className="mt-3">
          <label htmlFor="wh" className="label-text">
            Battery size (watt-hours)
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              id="wh"
              type="text"
              inputMode="decimal"
              className="input-field max-w-[200px] text-base font-medium"
              value={form.whText}
              onChange={(e) => updateForm((prev) => ({ ...prev, whText: e.target.value }))}
              aria-invalid={!!errors.capacity}
              aria-describedby={errors.capacity ? 'wh-error' : 'wh-help'}
            />
            <span className="text-sm font-medium text-navy-600">Wh</span>
          </div>
          {errors.capacity ? (
            <p id="wh-error" className="error-text">{errors.capacity}</p>
          ) : (
            <p id="wh-help" className="help-text">
              Portable power stations almost always show Wh on the box or front panel.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
            <div>
              <label htmlFor="voltage" className="label-text">Voltage</label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="voltage"
                  type="text"
                  inputMode="decimal"
                  className="input-field text-base font-medium"
                  value={form.voltageText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, voltageText: e.target.value }))}
                  aria-invalid={!!errors.capacity}
                />
                <span className="text-sm font-medium text-navy-600">V</span>
              </div>
            </div>
            <div>
              <label htmlFor="ah" className="label-text">Capacity</label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="ah"
                  type="text"
                  inputMode="decimal"
                  className="input-field text-base font-medium"
                  value={form.ahText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, ahText: e.target.value }))}
                  aria-invalid={!!errors.capacity}
                />
                <span className="text-sm font-medium text-navy-600">Ah</span>
              </div>
            </div>
          </div>
          {errors.capacity ? (
            <p className="error-text" id="va-error">{errors.capacity}</p>
          ) : computedVahWh !== null ? (
            <p className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 tabular-nums text-xs font-medium text-teal-800">
              {parsedV} V × {parsedAh} Ah = {formatWh(computedVahWh)} total battery energy
            </p>
          ) : null}
          <p className="help-text">
            Use the battery&rsquo;s own voltage (like 12 V or 24 V)&mdash;not your wall outlet voltage (120 V / 230 V).
          </p>
        </div>
      )}
    </fieldset>
  );
}
