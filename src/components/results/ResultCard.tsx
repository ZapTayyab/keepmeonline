import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Clock,
  Gauge,
  Zap,
} from 'lucide-react';
import type { CalculationResult } from '@/types/calculator';
import { describeRuntime } from '@/lib/summary';
import { formatDuration, formatSignedDuration, formatWatts, formatWh } from '@/lib/formatting';

interface ResultCardProps {
  result: CalculationResult;
}

const STATUS_META = {
  meets: {
    icon: CheckCircle2,
    headline: 'Covers your goal',
    color: 'text-teal-700',
    badgeBg: 'bg-teal-100/90 text-teal-800',
    bg: 'bg-gradient-to-br from-white via-teal-50/75 to-cream-100/80',
    border: 'border-teal-200',
    bar: 'bg-gradient-to-r from-teal-600 to-teal-400',
  },
  close: {
    icon: Clock,
    headline: 'Close to your goal',
    color: 'text-amber-600',
    badgeBg: 'bg-amber-100 text-amber-600',
    bg: 'bg-amber-50/80',
    border: 'border-amber-100',
    bar: 'bg-amber-500',
  },
  shortfall: {
    icon: AlertTriangle,
    headline: 'Short of your goal',
    color: 'text-error-600',
    badgeBg: 'bg-error-500/10 text-error-600',
    bg: 'bg-error-500/5',
    border: 'border-error-500/20',
    bar: 'bg-error-500',
  },
  'no-load': {
    icon: Gauge,
    headline: 'Turn on a device',
    color: 'text-navy-600',
    badgeBg: 'bg-cream-100 text-navy-700',
    bg: 'bg-cream-50',
    border: 'border-navy-900/10',
    bar: 'bg-navy-500',
  },
  invalid: {
    icon: AlertTriangle,
    headline: 'Check your inputs',
    color: 'text-error-600',
    badgeBg: 'bg-error-500/10 text-error-600',
    bg: 'bg-error-500/5',
    border: 'border-error-500/20',
    bar: 'bg-error-500',
  },
} as const;

export function ResultCard({ result }: ResultCardProps) {
  const meta = STATUS_META[result.status];
  const Icon = meta.icon;

  const progressPercent =
    result.runtimeHours !== null && result.input.targetHours > 0
      ? Math.min(100, Math.round((result.runtimeHours / result.input.targetHours) * 100))
      : 0;

  return (
    <div className={`rounded-2xl border ${meta.border} ${meta.bg} p-5 shadow-card`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.color}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
          {meta.headline}
        </span>
        <span className="tabular-nums text-xs font-medium text-navy-600">
          Goal: {formatDuration(result.input.targetHours)}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-navy-600">
          Estimated runtime
        </p>
        <p className="mt-1 tabular-nums text-4xl font-bold tracking-tight text-navy-900">
          {result.status === 'no-load' ? '—' : describeRuntime(result)}
        </p>
      </div>

      {result.status === 'no-load' && (
        <p className="mt-2 text-sm text-navy-600">
          Switch on at least one device in Step 3 to see how long your battery will last.
        </p>
      )}

      {result.runtimeHours !== null && result.status !== 'no-load' && (
        <div className="mt-4">
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-white/90 ring-1 ring-navy-900/10"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Estimated runtime compared to target outage duration"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${meta.bar}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {result.differenceHours !== null && (
            <p className="mt-2 text-sm text-navy-700">
              {result.differenceHours >= 0 ? (
                <>
                  <span className="font-semibold text-teal-700">
                    +{formatSignedDuration(result.differenceHours)}
                  </span>{' '}
                  extra cushion past your goal
                </>
              ) : (
                <>
                  <span className="font-semibold text-error-600">
                    {formatSignedDuration(result.differenceHours)}
                  </span>{' '}
                  short of your goal
                </>
              )}
            </p>
          )}
        </div>
      )}

      {result.status === 'close' && (
        <p className="mt-1.5 text-xs text-amber-600">
          Very close, but slight real-world losses could push you below your goal.
        </p>
      )}

      {result.outputLimitExceeded && (
        <div className="mt-3 rounded-xl border border-amber-400/50 bg-amber-50 p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <p className="text-xs text-amber-600">
              Your turned-on AC devices add up to <strong>{formatWatts(result.acNameplateW)}</strong>, which exceeds your inverter&rsquo;s max AC output limit.
            </p>
          </div>
        </div>
      )}

      <dl className="mt-5 space-y-2.5 border-t border-navy-900/10 pt-4 text-sm">
        <Metric
          icon={Zap}
          label="Power pulled from battery"
          value={formatWatts(result.batteryDrawW)}
        />
        <Metric
          icon={BatteryCharging}
          label="Energy available for this outage"
          value={formatWh(result.planningWh)}
        />
        {result.requiredNominalWh !== null && result.status !== 'no-load' && (
          <Metric
            icon={Clock}
            label="Battery size for your goal"
            value={formatWh(result.requiredNominalWh)}
          />
        )}
        {result.requiredNominalWh === null &&
          result.requiredUsableWh !== null &&
          result.status !== 'no-load' && (
            <Metric
              icon={Clock}
              label="Usable battery for your goal"
              value={formatWh(result.requiredUsableWh)}
            />
          )}
      </dl>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="flex items-center gap-2 text-navy-600">
        <Icon className="h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
        <span>{label}</span>
      </dt>
      <dd className="shrink-0 tabular-nums font-semibold text-navy-900">{value}</dd>
    </div>
  );
}
