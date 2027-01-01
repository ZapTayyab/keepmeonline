import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  ChevronDown,
  Clock,
  Copy,
  Gauge,
  Plug,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import type { Route } from '@/lib/router';
import type { Device, DeviceForm, PowerPath } from '@/types/calculator';
import { AppLink } from '@/components/AppLink';
import { Tooltip } from '@/components/calculator/Tooltip';
import { CHEMISTRY_PRESETS, DEVICE_PRESETS, type DevicePreset } from '@/data/devicePresets';
import { WORKED_STATION_EXAMPLES } from '@/data/powerStationExamples';
import { getDeviceIcon } from '@/lib/deviceIcons';
import {
  MAX_DEVICES,
  MAX_NAME_LENGTH,
  createCustomDeviceForm,
  deviceFormFromPreset,
  duplicateDeviceForm,
} from '@/lib/formState';
import { formatDuration, formatPercent, formatWatts, formatWh } from '@/lib/formatting';
import { calculatePowerStationSize } from '@/lib/powerStationSizing';
import { PORTABLE_STATION_FAQS } from '@/lib/seo';
import { parseNumber } from '@/lib/validation';
import { copyText } from '@/lib/clipboard';

interface PortablePowerStationPageProps {
  navigate: (route: Route, blogSlug?: string) => void;
}

const TARGET_HOUR_PRESETS = [2, 4, 6, 8, 12];
const SURGE_PRESETS = [
  { label: '1.0× Steady', value: '1' },
  { label: '1.25× Margin', value: '1.25' },
  { label: '1.5× Light surge', value: '1.5' },
  { label: '2.0× Motor surge', value: '2' },
];

interface SizingFormState {
  targetHoursText: string;
  targetMinutesText: string;
  usablePercentText: string;
  reservePercentText: string;
  acEfficiencyText: string;
  dcEfficiencyText: string;
  inverterIdleText: string;
  acSurgeMultiplierText: string;
  devices: DeviceForm[];
}

function createInitialState(): SizingFormState {
  return {
    targetHoursText: '4',
    targetMinutesText: '0',
    usablePercentText: '80',
    reservePercentText: '10',
    acEfficiencyText: '85',
    dcEfficiencyText: '95',
    inverterIdleText: '0',
    acSurgeMultiplierText: '1',
    devices: DEVICE_PRESETS.map(deviceFormFromPreset),
  };
}

interface ValidatedSizing {
  errors: Record<string, string>;
  input: Parameters<typeof calculatePowerStationSize>[0] | null;
}

function validateSizingForm(form: SizingFormState): ValidatedSizing {
  const errors: Record<string, string> = {};

  const hours = parseNumber(form.targetHoursText);
  const mins = form.targetMinutesText.trim() === '' ? 0 : parseNumber(form.targetMinutesText);
  let targetHours = 0;
  if (hours === null || hours < 0 || mins === null || mins < 0 || mins >= 60) {
    errors.target = 'Enter valid hours (0+) and minutes (0–59).';
  } else {
    targetHours = hours + mins / 60;
    if (targetHours <= 0 || targetHours > 168) {
      errors.target = 'Target duration must be between 1 minute and 168 hours.';
    }
  }

  const usable = parseNumber(form.usablePercentText);
  if (usable === null || usable <= 0 || usable > 100) {
    errors.usable = 'Enter a percentage between 1 and 100.';
  }

  const reserve = parseNumber(form.reservePercentText);
  if (reserve === null || reserve < 0 || reserve >= 100) {
    errors.reserve = 'Enter a percentage from 0 up to 99.';
  }

  const acEff = parseNumber(form.acEfficiencyText);
  if (acEff === null || acEff <= 0 || acEff > 100) {
    errors.acEfficiency = 'Enter an efficiency between 1 and 100.';
  }

  const dcEff = parseNumber(form.dcEfficiencyText);
  if (dcEff === null || dcEff <= 0 || dcEff > 100) {
    errors.dcEfficiency = 'Enter an efficiency between 1 and 100.';
  }

  const idle = form.inverterIdleText.trim() === '' ? 0 : parseNumber(form.inverterIdleText);
  if (idle === null || idle < 0 || idle > 500) {
    errors.inverterIdle = 'Enter standby draw between 0 and 500 W.';
  }

  const surge = parseNumber(form.acSurgeMultiplierText);
  if (surge === null || surge < 1 || surge > 4) {
    errors.surge = 'Enter a multiplier between 1 and 4.';
  }

  const devices: Device[] = [];
  for (const d of form.devices) {
    const w = parseNumber(d.wattsText);
    const q = parseNumber(d.quantityText);
    const duty = parseNumber(d.dutyText);
    if (!d.name.trim()) {
      errors[`device:${d.id}:name`] = 'Give this device a name.';
    }
    if (w === null || w < 0 || w > 50000) {
      errors[`device:${d.id}:watts`] = 'Enter watts between 0 and 50,000.';
    }
    if (q === null || !Number.isInteger(q) || q < 1 || q > 50) {
      errors[`device:${d.id}:quantity`] = 'Whole number from 1 to 50.';
    }
    if (duty === null || duty <= 0 || duty > 100) {
      errors[`device:${d.id}:duty`] = 'Between 1% and 100%.';
    }
    if (w !== null && q !== null && duty !== null && d.name.trim()) {
      devices.push({
        id: d.id,
        name: d.name.trim(),
        watts: w,
        quantity: q,
        dutyPercent: duty,
        path: d.path,
        essential: d.essential,
        enabled: d.enabled,
      });
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors, input: null };
  }

  return {
    errors,
    input: {
      devices,
      targetHours,
      usableFraction: usable! / 100,
      reserveFraction: reserve! / 100,
      acEfficiencyFraction: acEff! / 100,
      dcEfficiencyFraction: dcEff! / 100,
      inverterIdleW: idle!,
      acSurgeMultiplier: surge!,
    },
  };
}

export function PortablePowerStationPage({ navigate }: PortablePowerStationPageProps) {
  const [form, setForm] = useState<SizingFormState>(createInitialState);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { errors, input } = useMemo(() => validateSizingForm(form), [form]);
  const result = useMemo(
    () => (input ? calculatePowerStationSize(input) : null),
    [input]
  );

  const updateDevice = (id: string, patch: Partial<DeviceForm>) => {
    setForm((prev) => ({
      ...prev,
      devices: prev.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const addDevice = (preset?: DevicePreset) => {
    setForm((prev) => {
      if (prev.devices.length >= MAX_DEVICES) return prev;
      const next = preset ? deviceFormFromPreset(preset) : createCustomDeviceForm();
      return { ...prev, devices: [...prev.devices, next] };
    });
  };

  const removeDevice = (id: string) => {
    setForm((prev) => ({
      ...prev,
      devices: prev.devices.filter((d) => d.id !== id),
    }));
  };

  const duplicateDevice = (device: DeviceForm) => {
    setForm((prev) => {
      if (prev.devices.length >= MAX_DEVICES) return prev;
      return { ...prev, devices: [...prev.devices, duplicateDeviceForm(device)] };
    });
  };

  const resetAll = () => {
    setForm(createInitialState());
    setCopyFeedback(null);
  };

  const handleCopySummary = async () => {
    if (!result || result.status !== 'ok') return;
    const lines = [
      'Portable Power Station Size Estimate — Keep Me Online',
      `Target outage duration: ${formatDuration(result.input.targetHours)}`,
      `Minimum station capacity: ${formatWh(result.requiredNominalWh)} nominal`,
      result.suggestedBracketWh !== null
        ? `Next common size bracket: ${formatWh(result.suggestedBracketWh)} (approx. ${formatDuration(result.suggestedBracketRuntimeHours ?? 0)})`
        : 'Next common size bracket: Over 5,000 Wh (multi-battery setup)',
      `Total power pulled from battery: ${formatWatts(result.batteryDrawW)}`,
      `AC inverter rating needed (with ${result.input.acSurgeMultiplier}× headroom): ${formatWatts(result.minimumAcInverterW)}`,
      `Assumptions: ${formatPercent(result.input.usableFraction)} usable, ${formatPercent(result.input.reserveFraction)} buffer, ${formatPercent(result.input.acEfficiencyFraction)} AC eff, ${formatPercent(result.input.dcEfficiencyFraction)} DC eff, ${formatWatts(result.idleW)} standby.`,
      'Planning estimate only.',
    ];
    const ok = await copyText(lines.join('\n'));
    setCopyFeedback(ok ? 'Estimate copied.' : 'Could not copy automatically.');
    setTimeout(() => setCopyFeedback(null), 4000);
  };

  const activeDeviceCount = form.devices.filter((d) => d.enabled).length;

  return (
    <main>
      {/* Glacial-mint page intro */}
      <section className="relative overflow-hidden border-b border-navy-900/10 bg-gradient-to-br from-[#f8fcfb] via-[#eff9f6] to-[#d9f0ea]">
        <svg
          viewBox="0 0 1440 280"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M0 190C340 130 680 250 1060 165C1240 125 1360 95 1440 85V280H0V190Z"
            fill="#c9ebe3"
            fillOpacity="0.4"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-12">
          <AppLink
            to="/"
            navigate={navigate}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to runtime calculator
          </AppLink>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl [text-wrap:balance]">
            Portable Power Station Size Calculator
          </h1>
          <p className="mt-3 max-w-2xl text-base text-navy-600 sm:text-lg leading-relaxed">
            Find the minimum battery capacity (Wh) and AC inverter wattage needed to run your essentials during a power outage—with editable assumptions and the exact formula shown step by step.
          </p>
        </div>
      </section>

      {/* Main calculator workspace */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
          {/* Inputs column */}
          <div className="space-y-5">
            {/* Step 1: Duration */}
            <fieldset className="card p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <legend className="text-base font-semibold text-navy-900">
                    1. How long do you need backup power?
                  </legend>
                  <p className="mt-0.5 text-sm text-navy-600">
                    Choose a typical outage length or enter your exact target time.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {TARGET_HOUR_PRESETS.map((h) => {
                  const active =
                    form.targetHoursText.trim() === String(h) &&
                    (form.targetMinutesText.trim() === '' || form.targetMinutesText.trim() === '0');
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          targetHoursText: String(h),
                          targetMinutesText: '0',
                        }))
                      }
                      aria-pressed={active}
                      className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                        active
                          ? 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600/20'
                          : 'border-navy-900/10 bg-cream-50/70 text-navy-700 hover:border-teal-400 hover:bg-white'
                      }`}
                    >
                      {h} hrs
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid max-w-xs grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pps-hours" className="label-text">Hours</label>
                  <input
                    id="pps-hours"
                    type="text"
                    inputMode="decimal"
                    className="input-field mt-1 tabular-nums font-medium"
                    value={form.targetHoursText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, targetHoursText: e.target.value }))
                    }
                    aria-invalid={!!errors.target}
                  />
                </div>
                <div>
                  <label htmlFor="pps-minutes" className="label-text">Minutes</label>
                  <input
                    id="pps-minutes"
                    type="text"
                    inputMode="numeric"
                    className="input-field mt-1 tabular-nums font-medium"
                    value={form.targetMinutesText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, targetMinutesText: e.target.value }))
                    }
                    aria-invalid={!!errors.target}
                  />
                </div>
              </div>
              {errors.target && <p className="error-text">{errors.target}</p>}
            </fieldset>

            {/* Step 2: Devices */}
            <fieldset className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                    <Plug className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <legend className="text-base font-semibold text-navy-900">
                      2. What do you want to power?
                    </legend>
                    <p className="mt-0.5 text-sm text-navy-600">
                      Turn devices on or off and adjust wattage to match your gear ({activeDeviceCount} on).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      devices: DEVICE_PRESETS.map(deviceFormFromPreset),
                    }))
                  }
                  className="btn-ghost text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset list
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {form.devices.map((device) => (
                  <StationDeviceRow
                    key={device.id}
                    device={device}
                    errors={errors}
                    onUpdate={(patch) => updateDevice(device.id, patch)}
                    onDuplicate={() => duplicateDevice(device)}
                    onRemove={() => removeDevice(device.id)}
                  />
                ))}
              </div>

              <div className="mt-5 border-t border-navy-900/10 pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-navy-600">Quick add a device</p>
                  <span className="tabular-nums text-xs text-navy-500">
                    {form.devices.length}/{MAX_DEVICES}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {DEVICE_PRESETS.map((preset) => {
                    const Icon = getDeviceIcon(preset.name);
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => addDevice(preset)}
                        disabled={form.devices.length >= MAX_DEVICES}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-navy-900/10 bg-cream-50/70 px-2.5 py-1.5 text-xs font-medium text-navy-700 transition hover:border-teal-500 hover:bg-white hover:text-teal-700 disabled:opacity-50"
                      >
                        <Icon className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                        {preset.name}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => addDevice()}
                    disabled={form.devices.length >= MAX_DEVICES}
                    className="inline-flex items-center gap-1 rounded-lg border border-teal-600/30 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Custom device
                  </button>
                </div>
              </div>
            </fieldset>

            {/* Step 3: Editable assumptions (explicitly visible) */}
            <fieldset className="card p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                  <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <legend className="text-base font-semibold text-navy-900">
                    3. Editable assumptions
                  </legend>
                  <p className="mt-0.5 text-sm text-navy-600">
                    These are editable example defaults—not manufacturer specifications. Adjust them to match your unit.
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-navy-600">Battery chemistry shortcut</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CHEMISTRY_PRESETS.map((preset) => {
                    const active = form.usablePercentText.trim() === preset.usablePercent;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            usablePercentText: preset.usablePercent,
                          }))
                        }
                        aria-pressed={active}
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

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="pps-usable" className="label-text">Usable battery %</label>
                    <Tooltip
                      label="About usable battery share"
                      content="Share of rated capacity you plan to discharge. Default 80% is an editable example."
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="pps-usable"
                      type="text"
                      inputMode="decimal"
                      className="input-field !py-1.5 tabular-nums"
                      value={form.usablePercentText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, usablePercentText: e.target.value }))
                      }
                      aria-invalid={!!errors.usable}
                    />
                    <span className="text-sm text-navy-600">%</span>
                  </div>
                  {errors.usable && <p className="error-text">{errors.usable}</p>}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="pps-reserve" className="label-text">Safety buffer %</label>
                    <Tooltip
                      label="About safety buffer"
                      content="Extra capacity held back for margin so you do not run completely empty. Default 10%."
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="pps-reserve"
                      type="text"
                      inputMode="decimal"
                      className="input-field !py-1.5 tabular-nums"
                      value={form.reservePercentText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, reservePercentText: e.target.value }))
                      }
                      aria-invalid={!!errors.reserve}
                    />
                    <span className="text-sm text-navy-600">%</span>
                  </div>
                  {errors.reserve && <p className="error-text">{errors.reserve}</p>}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="pps-ac-eff" className="label-text">AC inverter efficiency %</label>
                    <Tooltip
                      label="About AC inverter efficiency"
                      content="Accounts for heat lost converting battery DC to wall-outlet AC. Default 85%."
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="pps-ac-eff"
                      type="text"
                      inputMode="decimal"
                      className="input-field !py-1.5 tabular-nums"
                      value={form.acEfficiencyText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, acEfficiencyText: e.target.value }))
                      }
                      aria-invalid={!!errors.acEfficiency}
                    />
                    <span className="text-sm text-navy-600">%</span>
                  </div>
                  {errors.acEfficiency && <p className="error-text">{errors.acEfficiency}</p>}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="pps-dc-eff" className="label-text">DC port efficiency %</label>
                    <Tooltip
                      label="About DC port efficiency"
                      content="DC outputs skip the inverter, so losses are usually lower. Default 95%."
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="pps-dc-eff"
                      type="text"
                      inputMode="decimal"
                      className="input-field !py-1.5 tabular-nums"
                      value={form.dcEfficiencyText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, dcEfficiencyText: e.target.value }))
                      }
                      aria-invalid={!!errors.dcEfficiency}
                    />
                    <span className="text-sm text-navy-600">%</span>
                  </div>
                  {errors.dcEfficiency && <p className="error-text">{errors.dcEfficiency}</p>}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="pps-idle" className="label-text">Inverter standby draw</label>
                    <Tooltip
                      label="About inverter standby draw"
                      content="Extra watts burned just by leaving the AC inverter switched on. Only applied if an AC device is turned on."
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="pps-idle"
                      type="text"
                      inputMode="decimal"
                      className="input-field !py-1.5 tabular-nums"
                      value={form.inverterIdleText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, inverterIdleText: e.target.value }))
                      }
                      aria-invalid={!!errors.inverterIdle}
                    />
                    <span className="text-sm text-navy-600">W</span>
                  </div>
                  {errors.inverterIdle && <p className="error-text">{errors.inverterIdle}</p>}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="pps-surge" className="label-text">AC inverter headroom</label>
                    <Tooltip
                      label="About AC inverter headroom"
                      content="Multiplies your running AC watts to give margin for brief startup spikes. Keep at 1.0× for steady electronics."
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="pps-surge"
                      type="text"
                      inputMode="decimal"
                      className="input-field !py-1.5 tabular-nums"
                      value={form.acSurgeMultiplierText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, acSurgeMultiplierText: e.target.value }))
                      }
                      aria-invalid={!!errors.surge}
                    />
                    <span className="text-sm text-navy-600">×</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SURGE_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, acSurgeMultiplierText: preset.value }))
                        }
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                          form.acSurgeMultiplierText.trim() === preset.value
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-cream-100 text-navy-600 hover:bg-teal-50 hover:text-teal-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  {errors.surge && <p className="error-text">{errors.surge}</p>}
                </div>
              </div>
            </fieldset>

            <div className="flex items-center gap-2">
              <button type="button" onClick={resetAll} className="btn-secondary text-xs">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset all defaults
              </button>
            </div>
          </div>

          {/* Sticky results panel */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
            {result && result.status === 'ok' ? (
              <>
                <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-white via-teal-50/75 to-cream-100/80 p-5 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                      <BatteryCharging className="h-4 w-4" aria-hidden="true" />
                      Minimum station size
                    </span>
                    <span className="tabular-nums text-xs font-medium text-navy-600">
                      For {formatDuration(result.input.targetHours)}
                    </span>
                  </div>

                  <p className="mt-3 tabular-nums text-4xl font-bold tracking-tight text-navy-900">
                    {formatWh(result.requiredNominalWh)}
                  </p>
                  <p className="mt-1 text-xs text-navy-600">
                    Nominal battery capacity required before rounding up.
                  </p>

                  <div className="mt-4 rounded-xl border border-teal-200/80 bg-white/90 p-3.5">
                    <p className="text-xs font-medium text-navy-600">
                      Next common size bracket
                    </p>
                    {result.suggestedBracketWh !== null ? (
                      <>
                        <p className="mt-0.5 tabular-nums text-xl font-bold text-teal-700">
                          {formatWh(result.suggestedBracketWh)} class
                        </p>
                        {result.suggestedBracketRuntimeHours !== null && (
                          <p className="mt-0.5 tabular-nums text-xs text-navy-600">
                            Estimated runtime at these settings:{' '}
                            <strong className="text-navy-900">
                              {formatDuration(result.suggestedBracketRuntimeHours)}
                            </strong>
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-0.5 text-base font-bold text-amber-700">
                        Over 5,000 Wh (multi-battery setup)
                      </p>
                    )}
                  </div>

                  <dl className="mt-5 space-y-2.5 border-t border-navy-900/10 pt-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-navy-600">
                        <Zap className="h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
                        <span>Power pulled from battery</span>
                      </dt>
                      <dd className="tabular-nums font-semibold text-navy-900">
                        {formatWatts(result.batteryDrawW)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-navy-600">
                        <Clock className="h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
                        <span>Energy for outage</span>
                      </dt>
                      <dd className="tabular-nums font-semibold text-navy-900">
                        {formatWh(result.energyForTargetWh)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-navy-600">
                        <BatteryCharging className="h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
                        <span>Usable Wh (with buffer)</span>
                      </dt>
                      <dd className="tabular-nums font-semibold text-navy-900">
                        {formatWh(result.requiredUsableWh)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-navy-600">
                        <Gauge className="h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
                        <span>Min AC inverter rating</span>
                      </dt>
                      <dd className="tabular-nums font-semibold text-navy-900">
                        {result.acNameplateW > 0
                          ? formatWatts(result.minimumAcInverterW)
                          : '0 W (DC only)'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="btn-secondary w-full justify-center text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy sizing summary
                  </button>
                  {copyFeedback && (
                    <p className="text-center text-xs font-medium text-teal-700" role="status">
                      {copyFeedback}
                    </p>
                  )}
                  <AppLink
                    to="/"
                    navigate={navigate}
                    className="btn-ghost w-full justify-center border border-navy-900/10 bg-white py-2 text-xs"
                  >
                    Check exact runtime on the main calculator
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </AppLink>
                </div>
              </>
            ) : result && result.status === 'no-load' ? (
              <div className="card p-5">
                <p className="text-sm font-semibold text-navy-900">Turn on a device</p>
                <p className="mt-1 text-sm text-navy-600">
                  Switch on at least one device in Step 2 to calculate the station size you need.
                </p>
              </div>
            ) : (
              <div className="card p-5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Check highlighted fields</p>
                    <p className="mt-1 text-sm text-navy-600">
                      Fix the input error on the left to update your station size estimate.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="text-xs text-navy-600/80 leading-relaxed">
              Planning estimate only. Actual capacity needs vary with battery age, temperature, inverter curves, and device startup behavior. Not for medical equipment.
            </p>
          </aside>
        </div>
      </section>

      {/* Formula section (always visible in prerendered HTML) */}
      <section id="formula" className="border-t border-navy-900/10 bg-white/70">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <h2 className="section-heading">The sizing formula</h2>
          <p className="mt-2 text-navy-600">
            This calculator uses the exact same core formula as our runtime calculator, solved backwards for battery capacity.
          </p>

          <div className="mt-6 rounded-2xl border border-navy-900/10 bg-cream-50/80 p-5 sm:p-6">
            <ol className="space-y-4 text-sm text-navy-800">
              <li>
                <span className="font-semibold text-navy-900">1. Battery-side power draw (W)</span>
                <p className="mt-1 font-mono tabular-nums text-xs text-navy-700 sm:text-sm">
                  Battery draw = (AC load ÷ AC efficiency) + (DC load ÷ DC efficiency) + standby draw
                </p>
                {result && result.status === 'ok' && (
                  <p className="mt-1 font-mono tabular-nums text-xs text-teal-800">
                    Current:{' '}
                    ({formatWatts(result.acLoadW)} ÷ {result.input.acEfficiencyFraction.toFixed(2)}) + (
                    {formatWatts(result.dcLoadW)} ÷ {result.input.dcEfficiencyFraction.toFixed(2)}) +{' '}
                    {formatWatts(result.idleW)} = <strong>{formatWatts(result.batteryDrawW)}</strong>
                  </p>
                )}
              </li>
              <li className="border-t border-navy-900/10 pt-4">
                <span className="font-semibold text-navy-900">2. Usable energy needed (Wh)</span>
                <p className="mt-1 font-mono tabular-nums text-xs text-navy-700 sm:text-sm">
                  Usable Wh = (Battery draw × Target hours) ÷ (1 − Safety buffer)
                </p>
                {result && result.status === 'ok' && (
                  <p className="mt-1 font-mono tabular-nums text-xs text-teal-800">
                    Current: ({formatWatts(result.batteryDrawW)} ×{' '}
                    {result.input.targetHours.toFixed(2).replace(/\.00$/, '')} h) ÷{' '}
                    {(1 - result.input.reserveFraction).toFixed(2)} ={' '}
                    <strong>{formatWh(result.requiredUsableWh)}</strong>
                  </p>
                )}
              </li>
              <li className="border-t border-navy-900/10 pt-4">
                <span className="font-semibold text-navy-900">3. Nominal power station size (Wh)</span>
                <p className="mt-1 font-mono tabular-nums text-xs text-navy-700 sm:text-sm">
                  Nominal Wh = Usable Wh ÷ Usable battery share
                </p>
                {result && result.status === 'ok' && (
                  <p className="mt-1 font-mono tabular-nums text-xs text-teal-800">
                    Current: {formatWh(result.requiredUsableWh)} ÷{' '}
                    {result.input.usableFraction.toFixed(2)} ={' '}
                    <strong>{formatWh(result.requiredNominalWh)}</strong>
                  </p>
                )}
              </li>
              <li className="border-t border-navy-900/10 pt-4">
                <span className="font-semibold text-navy-900">4. Minimum AC inverter rating (W)</span>
                <p className="mt-1 font-mono tabular-nums text-xs text-navy-700 sm:text-sm">
                  AC rating = Connected AC running watts × Headroom multiplier
                </p>
                {result && result.status === 'ok' && (
                  <p className="mt-1 font-mono tabular-nums text-xs text-teal-800">
                    Current: {formatWatts(result.acNameplateW)} ×{' '}
                    {result.input.acSurgeMultiplier} ={' '}
                    <strong>{formatWatts(result.minimumAcInverterW)}</strong>
                  </p>
                )}
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Engine-driven worked examples */}
      <section id="worked-examples" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h2 className="section-heading">Worked examples</h2>
        <p className="mt-2 text-navy-600">
          Every figure below is calculated directly by the same engine powering the tool above.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {WORKED_STATION_EXAMPLES.map((ex) => {
            const { result: exRes, input: exIn } = ex;
            return (
              <article key={ex.id} className="card p-5">
                <h3 className="text-base font-semibold text-navy-900">{ex.title}</h3>
                <p className="mt-1 text-sm text-navy-600">{ex.description}</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-navy-500">Devices</dt>
                    <dd className="tabular-nums text-navy-900">
                      {exIn.devices.map((d) => `${d.name} (${formatWatts(d.watts)})`).join(', ')}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-navy-900/10 pt-2">
                    <dt className="text-navy-600">Battery-side draw</dt>
                    <dd className="tabular-nums font-medium text-navy-900">
                      {formatWatts(exRes.batteryDrawW)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy-600">Usable Wh (with 10% buffer)</dt>
                    <dd className="tabular-nums font-medium text-navy-900">
                      {formatWh(exRes.requiredUsableWh)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy-600">Minimum nominal size</dt>
                    <dd className="tabular-nums font-semibold text-navy-900">
                      {formatWh(exRes.requiredNominalWh)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy-600">Next common bracket</dt>
                    <dd className="tabular-nums font-semibold text-teal-700">
                      {exRes.suggestedBracketWh !== null
                        ? `${formatWh(exRes.suggestedBracketWh)} (~${formatDuration(exRes.suggestedBracketRuntimeHours ?? 0)})`
                        : 'Over 5,000 Wh'}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-sm text-navy-600">
          Want a step-by-step walkthrough including surge ratings for motor devices and three 4-hour examples?{' '}
          <AppLink
            to="/blog/post"
            blogSlug="what-size-power-station-for-power-outage"
            navigate={navigate}
            className="font-medium text-teal-700 underline underline-offset-2 hover:text-teal-800"
          >
            Read: What Size Power Station Do I Need for a Power Outage?
          </AppLink>
        </p>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6">
        <h2 className="section-heading">Frequently asked questions</h2>
        <dl className="mt-6 divide-y divide-navy-900/10 rounded-2xl border border-navy-900/10 bg-white shadow-card">
          {PORTABLE_STATION_FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={faq.question}>
                <dt>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left text-sm font-medium text-navy-900"
                    aria-expanded={isOpen}
                  >
                    {faq.question}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-navy-600 transition ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </dt>
                {isOpen && (
                  <dd className="px-4 pb-4 text-sm text-navy-600 leading-relaxed animate-slide-up">
                    {faq.answer}
                  </dd>
                )}
              </div>
            );
          })}
        </dl>
      </section>
    </main>
  );
}

interface StationDeviceRowProps {
  device: DeviceForm;
  errors: Record<string, string>;
  onUpdate: (patch: Partial<DeviceForm>) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

function StationDeviceRow({
  device,
  errors,
  onUpdate,
  onDuplicate,
  onRemove,
}: StationDeviceRowProps) {
  const e = (field: string) => errors[`device:${device.id}:${field}`];
  const hasAdvancedError = Boolean(e('quantity') || e('duty'));
  const [expanded, setExpanded] = useState(false);
  const showMore = expanded || hasAdvancedError;
  const Icon = getDeviceIcon(device.name);

  return (
    <div
      className={`rounded-xl border transition ${
        device.enabled
          ? 'border-navy-900/15 bg-white shadow-sm'
          : 'border-navy-900/10 bg-cream-50/70'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2.5 p-3">
        <button
          type="button"
          role="switch"
          aria-checked={device.enabled}
          aria-label={`Turn ${device.name} ${device.enabled ? 'off' : 'on'}`}
          onClick={() => onUpdate({ enabled: !device.enabled })}
          className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
            device.enabled ? 'bg-teal-600' : 'bg-navy-900/20'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
              device.enabled ? 'translate-x-5' : 'translate-x-1'
            }`}
          />
        </button>

        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            device.enabled ? 'bg-teal-50 text-teal-700' : 'bg-cream-100 text-navy-500'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        <div className="min-w-[130px] flex-1">
          <input
            type="text"
            className={`input-field !py-1.5 !text-sm font-medium ${
              device.enabled ? 'text-navy-900' : 'text-navy-600'
            }`}
            value={device.name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => onUpdate({ name: e.target.value })}
            aria-label="Device name"
            aria-invalid={!!e('name')}
          />
          {e('name') && <p className="error-text">{e('name')}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            inputMode="decimal"
            className="input-field w-20 !py-1.5 !text-sm text-right tabular-nums font-medium"
            value={device.wattsText}
            onChange={(e) => onUpdate({ wattsText: e.target.value })}
            aria-label={`${device.name} watts`}
            aria-invalid={!!e('watts')}
          />
          <span className="text-xs font-medium text-navy-600">W</span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={showMore}
          aria-label={`More options for ${device.name}`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-navy-600 transition hover:bg-cream-100 hover:text-navy-900"
        >
          <span className="hidden sm:inline">More</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${showMore ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {e('watts') && <p className="error-text px-3 pb-2">{e('watts')}</p>}

      {showMore && (
        <div className="rounded-b-xl border-t border-navy-900/10 bg-cream-50/50 px-3 py-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-navy-700">How many?</label>
              <input
                type="text"
                inputMode="numeric"
                className="input-field mt-1 !py-1.5 !text-sm tabular-nums"
                value={device.quantityText}
                onChange={(e) => onUpdate({ quantityText: e.target.value })}
                aria-invalid={!!e('quantity')}
              />
              {e('quantity') && <p className="error-text">{e('quantity')}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-navy-700">Time running (%)</label>
              <input
                type="text"
                inputMode="decimal"
                className="input-field mt-1 !py-1.5 !text-sm tabular-nums"
                value={device.dutyText}
                onChange={(e) => onUpdate({ dutyText: e.target.value })}
                aria-invalid={!!e('duty')}
              />
              {e('duty') && <p className="error-text">{e('duty')}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-navy-700">Plug type</label>
              <select
                className="input-field mt-1 !py-1.5 !text-sm"
                value={device.path}
                onChange={(e) => onUpdate({ path: e.target.value as PowerPath })}
              >
                <option value="ac">Wall outlet (AC inverter)</option>
                <option value="dc">Direct battery port (DC)</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-end gap-1 border-t border-navy-900/10 pt-2.5">
            <button
              type="button"
              onClick={onDuplicate}
              className="btn-ghost text-xs text-navy-600 hover:text-navy-900"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Duplicate
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="btn-ghost text-xs text-error-600 hover:bg-error-500/10 hover:text-error-600"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
