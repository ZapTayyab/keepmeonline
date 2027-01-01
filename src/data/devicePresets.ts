import type { PowerPath } from '@/types/calculator';

export interface DevicePreset {
  name: string;
  watts: number;
  quantity: number;
  dutyPercent: number;
  path: PowerPath;
  essential: boolean;
  enabled: boolean;
}

export const DEVICE_PRESETS: DevicePreset[] = [
  { name: 'Wi-Fi router', watts: 10, quantity: 1, dutyPercent: 100, path: 'ac', essential: true, enabled: true },
  { name: 'Fiber modem/ONT', watts: 8, quantity: 1, dutyPercent: 100, path: 'ac', essential: true, enabled: true },
  { name: 'Laptop', watts: 45, quantity: 1, dutyPercent: 100, path: 'ac', essential: false, enabled: true },
  { name: 'Monitor', watts: 25, quantity: 1, dutyPercent: 100, path: 'ac', essential: false, enabled: false },
  { name: 'LED light', watts: 9, quantity: 1, dutyPercent: 100, path: 'ac', essential: false, enabled: false },
  { name: 'Fan', watts: 45, quantity: 1, dutyPercent: 100, path: 'ac', essential: false, enabled: false },
  { name: 'Phone charger', watts: 10, quantity: 1, dutyPercent: 100, path: 'ac', essential: false, enabled: false },
];

export interface CapacityPreset {
  label: string;
  hint: string;
  mode: 'wh' | 'voltAmpHour';
  wh?: number;
  voltage?: number;
  ah?: number;
}

export const CAPACITY_PRESETS: CapacityPreset[] = [
  { label: '300 Wh', hint: 'Small UPS', mode: 'wh', wh: 300 },
  { label: '500 Wh', hint: 'Mid station', mode: 'wh', wh: 500 },
  { label: '1,000 Wh', hint: 'Large station', mode: 'wh', wh: 1000 },
  { label: '12 V × 100 Ah', hint: 'Deep-cycle', mode: 'voltAmpHour', voltage: 12, ah: 100 },
];

export interface ChemistryPreset {
  id: string;
  label: string;
  usablePercent: string;
  note: string;
}

export const CHEMISTRY_PRESETS: ChemistryPreset[] = [
  { id: 'lithium', label: 'Lithium / Power station', usablePercent: '80', note: 'Editable default' },
  { id: 'lifepo4', label: 'Lithium (LiFePO4)', usablePercent: '80', note: 'Editable default' },
  { id: 'lead-acid', label: 'Lead-acid / AGM', usablePercent: '50', note: 'Editable default' },
];

export const DEEP_CYCLE_BATTERY_TYPES: ChemistryPreset[] = [
  { id: 'lead-acid', label: 'Lead-acid', usablePercent: '50', note: 'Defaults to 50% usable' },
  { id: 'lifepo4', label: 'Lithium (LiFePO4)', usablePercent: '80', note: 'Defaults to 80% usable' },
];

export const TARGET_SHORTCUTS = [1, 2, 4, 8];
