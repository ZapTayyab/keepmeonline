import { AlertTriangle, RotateCcw, ArrowDown } from 'lucide-react';
import type { CalculatorState } from '@/lib/useCalculatorState';
import { calculateRuntime } from '@/lib/calculations';
import { BatteryInput } from './BatteryInput';
import { PowerInput } from './PowerInput';
import { TargetInput } from './TargetInput';
import { DeviceBuilder } from './DeviceBuilder';
import { ResultCard } from '@/components/results/ResultCard';
import { ScenarioComparison } from '@/components/results/ScenarioComparison';
import { ActionsPanel } from '@/components/results/ActionsPanel';

interface CalculatorPanelProps {
  state: CalculatorState;
  resultsRef: React.RefObject<HTMLDivElement>;
}

export function CalculatorPanel({ state, resultsRef }: CalculatorPanelProps) {
  const {
    form,
    validation,
    input,
    shareResult,
    storageError,
    updateForm,
    resetForm,
    clearSaved,
  } = state;

  const errors = validation.ok ? {} : validation.errors;
  const result = input ? calculateRuntime(input) : null;

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDisableDevice = (id: string) => {
    updateForm((prev) => ({
      ...prev,
      devices: prev.devices.map((d) => (d.id === id ? { ...d, enabled: false } : d)),
    }));
  };

  return (
    <div>
      {shareResult?.kind === 'error' && (
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-50 p-3 text-sm text-amber-600">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {shareResult.message}
          </div>
        </div>
      )}

      {shareResult?.kind === 'ok' && (
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
            Loaded a shared setup. Any edits you make will update it in your browser.
          </div>
        </div>
      )}

      {storageError && (
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-50 p-3 text-sm text-amber-600">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Could not save settings to this browser. The calculator still works for this session.
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-navy-900 sm:text-2xl">
              Estimate your backup time in 3 simple steps
            </h2>
            <p className="mt-1 text-sm text-navy-600">
              Updates instantly as you change values. Nothing is uploaded anywhere.
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)]">
          {/* Guided 3-step input column + optional advanced drawer */}
          <div className="space-y-4">
            <BatteryInput form={form} errors={errors} updateForm={updateForm} />
            <TargetInput form={form} errors={errors} updateForm={updateForm} />
            <DeviceBuilder form={form} errors={errors} updateForm={updateForm} />
            <PowerInput form={form} errors={errors} updateForm={updateForm} />

            <div className="flex flex-wrap items-center gap-2 pt-1 no-print">
              <button type="button" onClick={resetForm} className="btn-secondary text-xs">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset to defaults
              </button>
              <button type="button" onClick={clearSaved} className="btn-ghost text-xs">
                Clear saved settings
              </button>
            </div>

            <button
              type="button"
              onClick={scrollToResults}
              className="btn-primary w-full lg:hidden no-print"
            >
              Jump to my estimate
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Calm sticky results column */}
          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start" ref={resultsRef}>
            {result ? (
              <>
                <ResultCard result={result} />
                <ActionsPanel form={form} input={input!} result={result} />
                <ScenarioComparison
                  input={input!}
                  onDisableDevice={handleDisableDevice}
                />
              </>
            ) : (
              <div className="card p-5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      Almost ready
                    </p>
                    <p className="mt-1 text-sm text-navy-600">
                      Fix the highlighted field on the left to update your backup estimate.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
