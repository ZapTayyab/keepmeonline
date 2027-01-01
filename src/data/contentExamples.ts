import { calculateRuntime, energyFromVoltageAh } from '@/lib/calculations';
import { calculatePowerStationSize } from '@/lib/powerStationSizing';
import type { CalculationInput, CalculationResult, Device } from '@/types/calculator';

function acDevice(id: string, name: string, watts: number, essential: boolean): Device {
  return { id, name, watts, quantity: 1, dutyPercent: 100, path: 'ac', essential, enabled: true };
}

function dcDevice(id: string, name: string, watts: number, essential: boolean): Device {
  return { id, name, watts, quantity: 1, dutyPercent: 100, path: 'dc', essential, enabled: true };
}

const DEFAULT_BASE: Omit<CalculationInput, 'nominalWh' | 'devices'> = {
  energyIsUsable: false,
  usableFraction: 0.8,
  reserveFraction: 0.1,
  acEfficiencyFraction: 0.85,
  dcEfficiencyFraction: 0.95,
  inverterIdleW: 0,
  maxAcOutputW: null,
  targetHours: 4,
};

const ROUTER_AND_ONT_AC = [
  acDevice('router', 'Wi-Fi router', 10, true),
  acDevice('ont', 'Fiber modem/ONT', 8, true),
];

const ROUTER_AND_ONT_DC = [
  dcDevice('router', 'Wi-Fi router', 10, true),
  dcDevice('ont', 'Fiber modem/ONT', 8, true),
];

const ROUTER_ONT_LAPTOP_AC = [
  ...ROUTER_AND_ONT_AC,
  acDevice('laptop', 'Laptop', 45, false),
];

function compute(nominalWh: number, devices: Device[], overrides: Partial<CalculationInput> = {}): CalculationResult {
  return calculateRuntime({
    ...DEFAULT_BASE,
    nominalWh,
    devices,
    ...overrides,
  });
}

// 300 Wh UPS running 18 W router + fiber modem/ONT (default 80% usable, 10% reserve, 85% AC eff)
export const ups300RouterOntAc = compute(300, ROUTER_AND_ONT_AC);
export const ups300RouterOntDc = compute(300, ROUTER_AND_ONT_DC);
export const dcOverAcRuntimeGainPercent =
  ups300RouterOntAc.runtimeHours && ups300RouterOntDc.runtimeHours
    ? ((ups300RouterOntDc.runtimeHours / ups300RouterOntAc.runtimeHours) - 1) * 100
    : 0;

// 500 Wh battery running 18 W router + fiber modem/ONT (AC) and with a 45 W laptop added
export const battery500RouterOntAc = compute(500, ROUTER_AND_ONT_AC);
export const battery500RouterOntLaptopAc = compute(500, ROUTER_ONT_LAPTOP_AC);

// 100 W AC load at 85% AC efficiency (no idle draw)
export const inverter100WExample = compute(500, [acDevice('load', 'AC load', 100, true)]);
export const inverter100WLossW = inverter100WExample.batteryDrawW - inverter100WExample.acLoadW;

// 5 W idle draw over 10 hours compared to 500 Wh battery planning energy (360 Wh)
export const idle5WExample = compute(500, [acDevice('load', 'AC load', 100, true)], {
  inverterIdleW: 5,
});
export const idle5WOver10HoursWh = idle5WExample.idleW * 10;
export const idle5WShareOfPlanningPercent =
  idle5WExample.planningWh > 0 ? (idle5WOver10HoursWh / idle5WExample.planningWh) * 100 : 0;

// V × Ah comparisons
export const bat12v100ahWh = energyFromVoltageAh(12, 100);
export const bat24v50ahWh = energyFromVoltageAh(24, 50);

// Lead-acid vs lithium usable energy from a 12 V, 100 Ah (1,200 Wh) battery
export const leadAcid50PctUsableWh = calculateRuntime({
  ...DEFAULT_BASE,
  nominalWh: bat12v100ahWh,
  usableFraction: 0.5,
  reserveFraction: 0,
  devices: ROUTER_AND_ONT_AC,
}).usableWh;

export const lithium80PctUsableWh = calculateRuntime({
  ...DEFAULT_BASE,
  nominalWh: bat12v100ahWh,
  usableFraction: 0.8,
  reserveFraction: 0,
  devices: ROUTER_AND_ONT_AC,
}).usableWh;

export const lithium90PctUsableWh = calculateRuntime({
  ...DEFAULT_BASE,
  nominalWh: bat12v100ahWh,
  usableFraction: 0.9,
  reserveFraction: 0,
  devices: ROUTER_AND_ONT_AC,
}).usableWh;

// Portable power station sizing examples (4-hour outage, default editable assumptions)
const STATION_DEFAULTS = {
  targetHours: 4,
  usableFraction: 0.8,
  reserveFraction: 0.1,
  acEfficiencyFraction: 0.85,
  dcEfficiencyFraction: 0.95,
  inverterIdleW: 0,
  acSurgeMultiplier: 1,
};

export const stationInternetOnly4h = calculatePowerStationSize({
  ...STATION_DEFAULTS,
  devices: ROUTER_AND_ONT_AC,
});

export const stationInternetLaptop4h = calculatePowerStationSize({
  ...STATION_DEFAULTS,
  devices: ROUTER_ONT_LAPTOP_AC,
});

export const stationInternetLaptopLights4h = calculatePowerStationSize({
  ...STATION_DEFAULTS,
  devices: [
    ...ROUTER_ONT_LAPTOP_AC,
    { id: 'lights', name: 'LED light', watts: 9, quantity: 2, dutyPercent: 100, path: 'ac', essential: false, enabled: true },
  ],
});
