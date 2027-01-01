import { useState } from 'react';
import { ChevronDown, SlidersHorizontal, Zap } from 'lucide-react';
import type { FormState, FormErrors, UsageMode } from '@/types/calculator';
import { CHEMISTRY_PRESETS } from '@/data/devicePresets';
import { Tooltip } from './Tooltip';

interface PowerInputProps {
  form: FormState;
  errors: FormErrors;
  updateForm: (updater: (prev: FormState) => FormState) => void;
}

export function PowerInput({ form, errors, updateForm }: PowerInputProps) {
  const hasAnyError = Boolean(
    errors.usable ||
      errors.reserve ||
      errors.acEfficiency ||
      errors.dcEfficiency ||
      errors.inverterIdle ||
      errors.outputLimit
  );
  const [open, setOpen] = useState(false);
  const isExpanded = open || hasAnyError;

  const setUsageMode = (mode: UsageMode) =>
    updateForm((prev) => ({ ...prev, usageMode: mode }));

  const usableSummary =
    form.usageMode === 'alreadyUsable'
      ? 'Already usable Wh'
      : `${form.usablePercentText || '—'}% usable`;

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-cream-50/70 sm:px-6"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-700">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-sm font-semibold text-navy-900">
              Fine-tune battery &amp; inverter settings{' '}
              <span className="font-normal text-navy-500">(optional)</span>
            </span>
            <span className="mt-0.5 block text-xs text-navy-600">
              Using defaults: {usableSummary} · {form.reservePercentText || '0'}% safety buffer ·{' '}
              {form.acEfficiencyText || '—'}% AC eff · {form.inverterIdleText || '0'} W standby
            </span>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-navy-600 transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isExpanded && (
        <div className="space-y-5 border-t border-navy-900/10 bg-cream-50/40 px-5 py-5 sm:px-6">
          {/* Plain-English battery type shortcuts */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-600">
              Battery type shortcut
            </p>
            <p className="help-text mt-0.5">
              Most batteries shouldn&rsquo;t be drained to 0%. Pick your type to set a typical usable percentage.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {CHEMISTRY_PRESETS.map((preset) => {
                const active =
                  form.usageMode === 'percent' &&
                  form.usablePercentText.trim() === preset.usablePercent;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateForm((prev) => ({
                        ...prev,
                        usageMode: 'percent',
                        usablePercentText: preset.usablePercent,
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-navy-900/10 bg-white text-navy-700 hover:border-teal-400'
                    }`}
                  >
                    {preset.label} ({preset.usablePercent}%)
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="usable" className="label-text">Usable battery %</label>
                <Tooltip
                  label="About usable battery share"
                  content="Not all stored energy can safely be used. Check your battery manufacturer's recommended limit."
                />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="usable"
                  type="text"
                  inputMode="decimal"
                  className="input-field !py-1.5 !text-sm"
                  value={form.usablePercentText}
                  disabled={form.usageMode === 'alreadyUsable'}
                  onChange={(e) => updateForm((prev) => ({ ...prev, usablePercentText: e.target.value }))}
                  aria-invalid={!!errors.usable}
                />
                <span className="text-sm text-navy-600">%</span>
              </div>
              {errors.usable && <p id="usable-error" className="error-text">{errors.usable}</p>}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="reserve" className="label-text">Safety buffer</label>
                <Tooltip
                  label="About safety buffer"
                  content="Extra energy kept back so you don't cut it too close. Default 10%."
                />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="reserve"
                  type="text"
                  inputMode="decimal"
                  className="input-field !py-1.5 !text-sm"
                  value={form.reservePercentText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, reservePercentText: e.target.value }))}
                  aria-invalid={!!errors.reserve}
                />
                <span className="text-sm text-navy-600">%</span>
              </div>
              {errors.reserve && <p id="reserve-error" className="error-text">{errors.reserve}</p>}
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-navy-700 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-navy-900/30 text-teal-600"
              checked={form.usageMode === 'alreadyUsable'}
              onChange={(e) => setUsageMode(e.target.checked ? 'alreadyUsable' : 'percent')}
            />
            <span>
              My Wh number already lists <strong>usable</strong> battery energy (skip usable % above).
            </span>
          </label>

          <div className="grid gap-4 border-t border-navy-900/10 pt-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="acEff" className="label-text">Wall outlet (AC) efficiency</label>
                <Tooltip
                  label="About AC efficiency"
                  content="Some energy is lost as heat turning battery power into wall-outlet power. 85% is a typical example."
                />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="acEff"
                  type="text"
                  inputMode="decimal"
                  className="input-field !py-1.5 !text-sm"
                  value={form.acEfficiencyText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, acEfficiencyText: e.target.value }))}
                  aria-invalid={!!errors.acEfficiency}
                />
                <span className="text-sm text-navy-600">%</span>
              </div>
              {errors.acEfficiency && <p className="error-text">{errors.acEfficiency}</p>}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="dcEff" className="label-text">Direct battery (DC) efficiency</label>
                <Tooltip
                  label="About DC efficiency"
                  content="DC ports avoid the inverter so less power is lost. 95% is a typical example."
                />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="dcEff"
                  type="text"
                  inputMode="decimal"
                  className="input-field !py-1.5 !text-sm"
                  value={form.dcEfficiencyText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, dcEfficiencyText: e.target.value }))}
                  aria-invalid={!!errors.dcEfficiency}
                />
                <span className="text-sm text-navy-600">%</span>
              </div>
              {errors.dcEfficiency && <p className="error-text">{errors.dcEfficiency}</p>}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="idle" className="label-text">Inverter standby draw</label>
                <Tooltip
                  label="About inverter standby draw"
                  content="Watts the inverter burns just by staying switched on. Only counted if at least one AC device is turned on."
                />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="idle"
                  type="text"
                  inputMode="decimal"
                  className="input-field !py-1.5 !text-sm"
                  value={form.inverterIdleText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, inverterIdleText: e.target.value }))}
                  aria-invalid={!!errors.inverterIdle}
                />
                <span className="text-sm text-navy-600">W</span>
              </div>
              {errors.inverterIdle && <p className="error-text">{errors.inverterIdle}</p>}
              <p className="help-text">
                <Zap className="inline h-3 w-3" aria-hidden="true" /> Leave at 0 W if you don&rsquo;t know it.
              </p>
            </div>

            <div>
              <label htmlFor="maxAc" className="label-text">
                Max AC output limit <span className="font-normal text-navy-500">(optional)</span>
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="maxAc"
                  type="text"
                  inputMode="decimal"
                  className="input-field !py-1.5 !text-sm"
                  placeholder="e.g. 300"
                  value={form.maxAcOutputText}
                  onChange={(e) => updateForm((prev) => ({ ...prev, maxAcOutputText: e.target.value }))}
                  aria-invalid={!!errors.outputLimit}
                />
                <span className="text-sm text-navy-600">W</span>
              </div>
              {errors.outputLimit && <p className="error-text">{errors.outputLimit}</p>}
              <p className="help-text">
                Warns if your turned-on AC devices exceed this watt rating.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
