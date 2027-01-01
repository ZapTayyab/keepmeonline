import { useState } from 'react';
import {
  ChevronDown,
  Copy,
  Plug,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import type { FormState, DeviceForm, PowerPath, FormErrors } from '@/types/calculator';
import { DEVICE_PRESETS, type DevicePreset } from '@/data/devicePresets';
import {
  MAX_DEVICES,
  MAX_NAME_LENGTH,
  createCustomDeviceForm,
  deviceFormFromPreset,
  duplicateDeviceForm,
} from '@/lib/formState';
import { getDeviceIcon } from '@/lib/deviceIcons';
import { parseNumber } from '@/lib/validation';
import { formatWatts } from '@/lib/formatting';
import { Tooltip } from './Tooltip';

interface DeviceBuilderProps {
  form: FormState;
  errors: FormErrors;
  updateForm: (updater: (prev: FormState) => FormState) => void;
}

function updateDevice(
  form: FormState,
  id: string,
  patch: Partial<DeviceForm>
): FormState {
  return {
    ...form,
    devices: form.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)),
  };
}

export function DeviceBuilder({ form, errors, updateForm }: DeviceBuilderProps) {
  const addDevice = (preset?: DevicePreset) => {
    if (form.devices.length >= MAX_DEVICES) return;
    const device = preset ? deviceFormFromPreset(preset) : createCustomDeviceForm();
    updateForm((prev) => ({ ...prev, devices: [...prev.devices, device] }));
  };

  const duplicate = (device: DeviceForm) => {
    if (form.devices.length >= MAX_DEVICES) return;
    updateForm((prev) => ({ ...prev, devices: [...prev.devices, duplicateDeviceForm(device)] }));
  };

  const remove = (id: string) => {
    updateForm((prev) => ({ ...prev, devices: prev.devices.filter((d) => d.id !== id) }));
  };

  const reset = () => {
    updateForm((prev) => ({ ...prev, devices: DEVICE_PRESETS.map(deviceFormFromPreset) }));
  };

  const activeCount = form.devices.filter((d) => d.enabled).length;

  return (
    <fieldset className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70">
            <Plug className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <legend className="text-base font-semibold text-navy-900">
              3. What do you want to keep plugged in?
            </legend>
            <p className="mt-0.5 text-sm text-navy-600">
              Toggle devices on or off. Star the ones you must keep running ({activeCount} on).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={reset}
          className="btn-ghost text-xs"
          aria-label="Reset devices to defaults"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset list
        </button>
      </div>

      {/* Device list */}
      <div className="mt-4 space-y-2.5">
        {form.devices.length === 0 && (
          <p className="rounded-xl border border-dashed border-navy-900/15 bg-cream-50 px-4 py-6 text-center text-sm text-navy-600">
            No devices added yet. Pick one below to start your estimate.
          </p>
        )}
        {form.devices.map((device) => (
          <DeviceRow
            key={device.id}
            device={device}
            errors={errors}
            updateForm={updateForm}
            onDuplicate={() => duplicate(device)}
            onRemove={() => remove(device.id)}
          />
        ))}
      </div>

      {/* Quick-add buttons with real Lucide icons */}
      <div className="mt-5 border-t border-navy-900/10 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-600/80">
            Quick add a device
          </p>
          <span className="text-xs text-navy-600/70">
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
        <p className="help-text mt-2">
          Default watts are rough examples, not measurements. Check the sticker on your device or use a plug-in power meter for exact numbers.
        </p>
      </div>
    </fieldset>
  );
}

interface DeviceRowProps {
  device: DeviceForm;
  errors: FormErrors;
  updateForm: (updater: (prev: FormState) => FormState) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

function DeviceRow({ device, errors, updateForm, onDuplicate, onRemove }: DeviceRowProps) {
  const e = (field: string) => errors[`device:${device.id}:${field}`];
  const hasAdvancedError = Boolean(e('quantity') || e('duty'));
  const [expanded, setExpanded] = useState(false);
  const showMore = expanded || hasAdvancedError;

  const patch = (p: Partial<DeviceForm>) =>
    updateForm((prev) => updateDevice(prev, device.id, p));

  const Icon = getDeviceIcon(device.name);
  const w = parseNumber(device.wattsText);
  const q = parseNumber(device.quantityText);
  const d = parseNumber(device.dutyText);
  const avgWatts =
    device.enabled && w !== null && q !== null && d !== null && w >= 0 && q >= 0 && d >= 0
      ? (w * q * d) / 100
      : null;

  const hasNonDefaultOptions =
    device.quantityText.trim() !== '1' ||
    device.dutyText.trim() !== '100' ||
    device.path !== 'ac';

  return (
    <div
      className={`rounded-xl border transition ${
        device.enabled
          ? 'border-navy-900/15 bg-white shadow-sm'
          : 'border-navy-900/10 bg-cream-50/70'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2.5 p-3">
        {/* Accessible On/Off toggle switch */}
        <button
          type="button"
          role="switch"
          aria-checked={device.enabled}
          aria-label={`Turn ${device.name} ${device.enabled ? 'off' : 'on'}`}
          onClick={() => patch({ enabled: !device.enabled })}
          className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
            device.enabled ? 'bg-teal-600' : 'bg-navy-900/20'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
              device.enabled ? 'translate-x-5' : 'translate-x-1'
            }`}
          />
        </button>

        {/* Real Lucide device icon */}
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
            device.enabled ? 'bg-teal-50 text-teal-700' : 'bg-cream-100 text-navy-500'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        {/* Name */}
        <div className="min-w-[130px] flex-1">
          <input
            type="text"
            className={`input-field !py-1.5 !text-sm font-medium ${
              device.enabled ? 'text-navy-900' : 'text-navy-600'
            }`}
            value={device.name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => patch({ name: e.target.value })}
            aria-label="Device name"
            aria-invalid={!!e('name')}
          />
          {e('name') && <p className="error-text">{e('name')}</p>}
        </div>

        {/* Watts input */}
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            inputMode="decimal"
            className="input-field w-20 !py-1.5 !text-sm text-right font-medium"
            value={device.wattsText}
            onChange={(e) => patch({ wattsText: e.target.value })}
            aria-label={`${device.name} watts`}
            aria-invalid={!!e('watts')}
            placeholder="W"
          />
          <span className="text-xs font-medium text-navy-600">W</span>
        </div>

        {/* Star must-keep button */}
        <button
          type="button"
          onClick={() => patch({ essential: !device.essential })}
          aria-pressed={device.essential}
          title={device.essential ? 'Must-keep (essential) device' : 'Mark as must-keep (essential)'}
          aria-label={`Mark ${device.name} as ${device.essential ? 'optional' : 'essential'}`}
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
            device.essential
              ? 'border-amber-400/60 bg-amber-50 text-amber-600'
              : 'border-navy-900/10 bg-white text-navy-500 hover:border-amber-400 hover:text-amber-600'
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 ${device.essential ? 'fill-amber-500 text-amber-500' : ''}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{device.essential ? 'Must-keep' : 'Optional'}</span>
        </button>

        {/* Expand more options */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={showMore}
          aria-label={`More options for ${device.name}`}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
            showMore || hasNonDefaultOptions
              ? 'bg-cream-100 text-navy-800'
              : 'text-navy-500 hover:bg-cream-100 hover:text-navy-800'
          }`}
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
        <div className="border-t border-navy-900/10 bg-cream-50/50 px-3 py-3 rounded-b-xl">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-navy-700">How many?</label>
              <input
                type="text"
                inputMode="numeric"
                className="input-field mt-1 !py-1.5 !text-sm"
                value={device.quantityText}
                onChange={(e) => patch({ quantityText: e.target.value })}
                aria-invalid={!!e('quantity')}
              />
              {e('quantity') && <p className="error-text">{e('quantity')}</p>}
            </div>

            <div>
              <div className="flex items-center gap-1">
                <label className="text-xs font-medium text-navy-700">Time running (%)</label>
                <Tooltip
                  label="About time running percentage"
                  content="100% means it stays on the whole time. Use 50% if it only runs or charges half the time."
                />
              </div>
              <input
                type="text"
                inputMode="decimal"
                className="input-field mt-1 !py-1.5 !text-sm"
                value={device.dutyText}
                onChange={(e) => patch({ dutyText: e.target.value })}
                aria-invalid={!!e('duty')}
              />
              {e('duty') && <p className="error-text">{e('duty')}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-navy-700">How is it plugged in?</label>
              <select
                className="input-field mt-1 !py-1.5 !text-sm"
                value={device.path}
                onChange={(e) => patch({ path: e.target.value as PowerPath })}
              >
                <option value="ac">Wall outlet (AC inverter)</option>
                <option value="dc">Direct battery port (DC)</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy-900/10 pt-2.5 text-xs">
            <span className="text-navy-600">
              {device.enabled && avgWatts !== null
                ? `Average draw counted: ${formatWatts(avgWatts)} (${device.path === 'dc' ? 'DC direct' : 'AC outlet'})`
                : 'Turned off — not counted in estimate'}
            </span>
            <div className="flex items-center gap-1">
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
        </div>
      )}
    </div>
  );
}
