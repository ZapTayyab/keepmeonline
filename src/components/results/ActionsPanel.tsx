import { useState } from 'react';
import { ChevronDown, Copy, Printer, Share2 } from 'lucide-react';
import type { CalculationResult, CalculationInput, FormState } from '@/types/calculator';
import { buildShareUrl } from '@/lib/sharing';
import { copyText } from '@/lib/clipboard';
import { buildResultSummary } from '@/lib/summary';
import { buildScenarios } from '@/lib/scenarios';
import { formatDuration, formatWatts, formatWh, formatPercent } from '@/lib/formatting';

interface ActionsPanelProps {
  form: FormState;
  input: CalculationInput;
  result: CalculationResult;
}

export function ActionsPanel({ form, input, result }: ActionsPanelProps) {
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [showCalc, setShowCalc] = useState(false);

  const handleShareLink = async () => {
    const url = buildShareUrl(form);
    const ok = await copyText(url);
    setShareFeedback(
      ok
        ? 'Share link copied to clipboard.'
        : 'Could not copy automatically. Copy the link from your address bar.'
    );
    setTimeout(() => setShareFeedback(null), 4000);
  };

  const handleCopySummary = async () => {
    const scenarios = buildScenarios(input);
    const summary = buildResultSummary(scenarios);
    const ok = await copyText(summary);
    setShareFeedback(ok ? 'Summary copied.' : 'Could not copy automatically.');
    setTimeout(() => setShareFeedback(null), 4000);
  };

  return (
    <div className="no-print space-y-2.5">
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleShareLink}
          className="btn-secondary !px-3 !py-2 text-xs font-medium justify-center"
        >
          <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Share
        </button>
        <button
          type="button"
          onClick={handleCopySummary}
          className="btn-secondary !px-3 !py-2 text-xs font-medium justify-center"
        >
          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Copy
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-secondary !px-3 !py-2 text-xs font-medium justify-center"
        >
          <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Print
        </button>
      </div>

      {shareFeedback && (
        <p className="text-xs font-medium text-teal-700 animate-fade-in" role="status">
          {shareFeedback}
        </p>
      )}

      <button
        type="button"
        onClick={() => setShowCalc((v) => !v)}
        className="btn-ghost w-full justify-between rounded-xl border border-navy-900/10 bg-white/60 px-3.5 py-2 text-xs font-medium"
        aria-expanded={showCalc}
      >
        <span>See the math behind this estimate</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${showCalc ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {showCalc && <CalculationBreakdown input={input} result={result} />}
    </div>
  );
}

function CalculationBreakdown({
  input,
  result,
}: {
  input: CalculationInput;
  result: CalculationResult;
}) {
  const rows: Array<{ label: string; value: string }> = [
    { label: 'Total battery rating', value: formatWh(input.nominalWh) },
    {
      label: 'Usable share',
      value: input.energyIsUsable ? 'Already usable' : formatPercent(input.usableFraction),
    },
    { label: 'Safety buffer kept back', value: formatPercent(input.reserveFraction) },
    { label: 'Wall outlet (AC) device load', value: formatWatts(result.acLoadW) },
    { label: 'Direct battery (DC) load', value: formatWatts(result.dcLoadW) },
    { label: 'AC conversion efficiency', value: formatPercent(input.acEfficiencyFraction) },
    { label: 'DC conversion efficiency', value: formatPercent(input.dcEfficiencyFraction) },
    {
      label: 'Inverter standby draw',
      value: result.idleW > 0 ? formatWatts(result.idleW) : '0 W',
    },
    { label: 'Total pulled from battery', value: formatWatts(result.batteryDrawW) },
    { label: 'Energy usable for this outage', value: formatWh(result.planningWh) },
  ];

  return (
    <div className="rounded-xl border border-navy-900/10 bg-cream-50 p-4 animate-slide-up">
      <dl className="space-y-1.5 text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-navy-600">{row.label}</dt>
            <dd className="font-mono tabular-nums font-medium text-navy-900">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 border-t border-navy-900/10 pt-3">
        <p className="font-mono text-[11px] text-navy-600">
          runtime = usable energy ÷ total pulled from battery
        </p>
        <p className="mt-1 font-mono text-xs font-medium text-navy-900">
          {result.runtimeHours !== null
            ? `${formatWh(result.planningWh)} ÷ ${formatWatts(result.batteryDrawW)} = ${formatDuration(result.runtimeHours)}`
            : 'No device turned on yet.'}
        </p>
      </div>
    </div>
  );
}
