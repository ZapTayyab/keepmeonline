import { Star, Power, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import type { CalculationInput } from '@/types/calculator';
import { buildScenarios } from '@/lib/scenarios';
import { getDeviceIcon } from '@/lib/deviceIcons';
import { formatDuration, formatWatts } from '@/lib/formatting';

interface ScenarioComparisonProps {
  input: CalculationInput;
  onDisableDevice: (id: string) => void;
}

export function ScenarioComparison({ input, onDisableDevice }: ScenarioComparisonProps) {
  const scenarios = buildScenarios(input);
  const { current, essentials, essentialCount, suggestions } = scenarios;

  const currentHours = current.runtimeHours;
  const essentialHours = essentials.runtimeHours;
  const extraHours =
    currentHours !== null && essentialHours !== null
      ? essentialHours - currentHours
      : null;

  return (
    <div className="card p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-navy-900">How to last longer</h3>
        <p className="mt-0.5 text-xs text-navy-600">
          Compare all turned-on gear against just your starred must-keep devices.
        </p>
      </div>

      {/* Compact side-by-side comparison */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-navy-900/10 bg-cream-50/70 p-3">
          <p className="text-[11px] font-medium text-navy-600">
            All on
          </p>
          <p className="mt-1 tabular-nums text-lg font-bold text-navy-900">
            {current.status === 'no-load' ? '—' : formatDuration(currentHours ?? 0)}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-navy-600">
            {current.status === 'meets' ? (
              <>
                <CheckCircle2 className="h-3 w-3 text-teal-600" aria-hidden="true" />
                Meets goal
              </>
            ) : current.status === 'no-load' ? (
              'No load'
            ) : (
              <>
                <AlertCircle className="h-3 w-3 text-amber-600" aria-hidden="true" />
                Under goal
              </>
            )}
          </p>
        </div>

        <div className="rounded-xl border border-amber-400/40 bg-amber-50/70 p-3">
          <p className="flex items-center gap-1 text-[11px] font-medium text-amber-700">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
            Must-keep only
          </p>
          <p className="mt-1 tabular-nums text-lg font-bold text-navy-900">
            {essentialCount === 0 || essentials.status === 'no-load'
              ? '—'
              : formatDuration(essentialHours ?? 0)}
          </p>
          <p className="mt-0.5 tabular-nums text-[11px] font-medium text-teal-700">
            {essentialCount === 0
              ? 'Star a device'
              : extraHours !== null && extraHours > 0.01
                ? `+${formatDuration(extraHours)} longer`
                : 'Same runtime'}
          </p>
        </div>
      </div>

      {/* Interactive one-click switch-off tips */}
      {suggestions.length > 0 ? (
        <div className="space-y-2 border-t border-navy-900/10 pt-3.5">
          <p className="text-xs font-semibold text-navy-800">
            {current.status === 'meets'
              ? 'Optional ways to stretch your battery further:'
              : 'Biggest power drains you can turn off:'}
          </p>
          <ul className="space-y-2">
            {suggestions.map((suggestion) => {
              const Icon = getDeviceIcon(suggestion.device.name);
              return (
                <li
                  key={suggestion.device.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-navy-900/10 bg-white px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cream-100 text-navy-600">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy-900">
                        {suggestion.device.name}
                      </p>
                      <p className="flex items-center gap-1 tabular-nums text-[11px] font-medium text-teal-700">
                        <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {suggestion.improvementHours !== null
                          ? `+${formatDuration(suggestion.improvementHours)}`
                          : '—'}{' '}
                        · saves {formatWatts(suggestion.batteryDrawSavedW)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDisableDevice(suggestion.device.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-navy-900/15 bg-cream-50 px-2.5 py-1.5 text-xs font-medium text-navy-700 transition hover:border-teal-600 hover:bg-teal-50 hover:text-teal-800"
                  >
                    <Power className="h-3 w-3" aria-hidden="true" />
                    Turn off
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        current.status !== 'no-load' && (
          <p className="border-t border-navy-900/10 pt-3 text-xs text-navy-600">
            {current.status === 'meets'
              ? 'All turned-on devices are marked must-keep, and you already meet your goal.'
              : 'No optional devices left to turn off. Try a larger battery or a shorter target.'}
          </p>
        )
      )}
    </div>
  );
}
