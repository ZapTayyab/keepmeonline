import type { Device } from '@/types/calculator';
import { calculateRuntime } from '@/lib/calculations';

export const STATION_SIZE_BRACKETS_WH = [
  300,
  500,
  750,
  1000,
  1500,
  2000,
  3000,
  4000,
  5000,
] as const;

export interface PowerStationSizingInput {
  devices: Device[];
  targetHours: number;
  usableFraction: number;
  reserveFraction: number;
  acEfficiencyFraction: number;
  dcEfficiencyFraction: number;
  inverterIdleW: number;
  acSurgeMultiplier: number;
}

export interface PowerStationSizingResult {
  status: 'ok' | 'no-load' | 'invalid';
  input: PowerStationSizingInput;
  acLoadW: number;
  dcLoadW: number;
  acNameplateW: number;
  idleW: number;
  batteryDrawW: number;
  energyForTargetWh: number;
  requiredUsableWh: number;
  requiredNominalWh: number;
  minimumAcInverterW: number;
  suggestedBracketWh: number | null;
  suggestedBracketRuntimeHours: number | null;
  exceedsLargestBracket: boolean;
}

export function pickSizeBracketWh(requiredNominalWh: number): number | null {
  if (!Number.isFinite(requiredNominalWh) || requiredNominalWh <= 0) return null;
  for (const bracket of STATION_SIZE_BRACKETS_WH) {
    if (requiredNominalWh <= bracket) return bracket;
  }
  return null;
}

/**
 * Computes the portable power station capacity (nominal Wh) and AC inverter
 * rating needed to run the given devices for targetHours.
 *
 * Delegates core energy and efficiency math to calculateRuntime() so the
 * sizing calculator and runtime calculator always stay mathematically aligned.
 */
export function calculatePowerStationSize(
  input: PowerStationSizingInput
): PowerStationSizingResult {
  const probe = calculateRuntime({
    nominalWh: 1000,
    energyIsUsable: false,
    usableFraction: input.usableFraction,
    reserveFraction: input.reserveFraction,
    acEfficiencyFraction: input.acEfficiencyFraction,
    dcEfficiencyFraction: input.dcEfficiencyFraction,
    inverterIdleW: input.inverterIdleW,
    maxAcOutputW: null,
    targetHours: input.targetHours,
    devices: input.devices,
  });

  const baseInvalid: PowerStationSizingResult = {
    status: 'invalid',
    input,
    acLoadW: 0,
    dcLoadW: 0,
    acNameplateW: 0,
    idleW: 0,
    batteryDrawW: 0,
    energyForTargetWh: 0,
    requiredUsableWh: 0,
    requiredNominalWh: 0,
    minimumAcInverterW: 0,
    suggestedBracketWh: null,
    suggestedBracketRuntimeHours: null,
    exceedsLargestBracket: false,
  };

  if (
    probe.status === 'invalid' ||
    !Number.isFinite(input.targetHours) ||
    input.targetHours <= 0 ||
    !Number.isFinite(input.usableFraction) ||
    input.usableFraction <= 0 ||
    input.usableFraction > 1 ||
    !Number.isFinite(input.reserveFraction) ||
    input.reserveFraction < 0 ||
    input.reserveFraction >= 1 ||
    !Number.isFinite(input.acSurgeMultiplier) ||
    input.acSurgeMultiplier < 1
  ) {
    return baseInvalid;
  }

  if (probe.status === 'no-load') {
    return {
      status: 'no-load',
      input,
      acLoadW: 0,
      dcLoadW: 0,
      acNameplateW: 0,
      idleW: 0,
      batteryDrawW: 0,
      energyForTargetWh: 0,
      requiredUsableWh: 0,
      requiredNominalWh: 0,
      minimumAcInverterW: 0,
      suggestedBracketWh: null,
      suggestedBracketRuntimeHours: null,
      exceedsLargestBracket: false,
    };
  }

  const requiredUsableWh = probe.requiredUsableWh ?? 0;
  const requiredNominalWh = probe.requiredNominalWh ?? 0;
  const energyForTargetWh = probe.batteryDrawW * input.targetHours;
  const minimumAcInverterW = probe.acNameplateW * input.acSurgeMultiplier;
  const suggestedBracketWh = pickSizeBracketWh(requiredNominalWh);
  const exceedsLargestBracket =
    requiredNominalWh > STATION_SIZE_BRACKETS_WH[STATION_SIZE_BRACKETS_WH.length - 1];

  let suggestedBracketRuntimeHours: number | null = null;
  if (suggestedBracketWh !== null) {
    const bracketRun = calculateRuntime({
      nominalWh: suggestedBracketWh,
      energyIsUsable: false,
      usableFraction: input.usableFraction,
      reserveFraction: input.reserveFraction,
      acEfficiencyFraction: input.acEfficiencyFraction,
      dcEfficiencyFraction: input.dcEfficiencyFraction,
      inverterIdleW: input.inverterIdleW,
      maxAcOutputW: null,
      targetHours: input.targetHours,
      devices: input.devices,
    });
    suggestedBracketRuntimeHours = bracketRun.runtimeHours;
  }

  return {
    status: 'ok',
    input,
    acLoadW: probe.acLoadW,
    dcLoadW: probe.dcLoadW,
    acNameplateW: probe.acNameplateW,
    idleW: probe.idleW,
    batteryDrawW: probe.batteryDrawW,
    energyForTargetWh,
    requiredUsableWh,
    requiredNominalWh,
    minimumAcInverterW,
    suggestedBracketWh,
    suggestedBracketRuntimeHours,
    exceedsLargestBracket,
  };
}
