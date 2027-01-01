import {
  calculatePowerStationSize,
  type PowerStationSizingInput,
  type PowerStationSizingResult,
} from '@/lib/powerStationSizing';

export interface WorkedStationExample {
  id: string;
  title: string;
  description: string;
  input: PowerStationSizingInput;
  result: PowerStationSizingResult;
}

const REMOTE_WORK_4H_INPUT: PowerStationSizingInput = {
  targetHours: 4,
  usableFraction: 0.8,
  reserveFraction: 0.1,
  acEfficiencyFraction: 0.85,
  dcEfficiencyFraction: 0.95,
  inverterIdleW: 0,
  acSurgeMultiplier: 1,
  devices: [
    {
      id: 'ex-router',
      name: 'Wi-Fi router',
      watts: 10,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: true,
      enabled: true,
    },
    {
      id: 'ex-ont',
      name: 'Fiber modem/ONT',
      watts: 8,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: true,
      enabled: true,
    },
    {
      id: 'ex-laptop',
      name: 'Laptop',
      watts: 45,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: false,
      enabled: true,
    },
  ],
};

const HOME_OFFICE_6H_INPUT: PowerStationSizingInput = {
  targetHours: 6,
  usableFraction: 0.8,
  reserveFraction: 0.1,
  acEfficiencyFraction: 0.85,
  dcEfficiencyFraction: 0.95,
  inverterIdleW: 0,
  acSurgeMultiplier: 1,
  devices: [
    {
      id: 'ex2-router',
      name: 'Wi-Fi router',
      watts: 10,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: true,
      enabled: true,
    },
    {
      id: 'ex2-ont',
      name: 'Fiber modem/ONT',
      watts: 8,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: true,
      enabled: true,
    },
    {
      id: 'ex2-laptop',
      name: 'Laptop',
      watts: 45,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: false,
      enabled: true,
    },
    {
      id: 'ex2-monitor',
      name: 'Monitor',
      watts: 25,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: false,
      enabled: true,
    },
    {
      id: 'ex2-light',
      name: 'LED light',
      watts: 9,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: false,
      enabled: true,
    },
  ],
};

export const WORKED_STATION_EXAMPLES: WorkedStationExample[] = [
  {
    id: 'station-remote-work-4h',
    title: 'Internet + laptop for a 4-hour outage',
    description:
      'Example using editable defaults (80% usable, 10% buffer, 85% AC efficiency, 0 W standby draw).',
    input: REMOTE_WORK_4H_INPUT,
    result: calculatePowerStationSize(REMOTE_WORK_4H_INPUT),
  },
  {
    id: 'station-home-office-6h',
    title: 'Full desk setup for a 6-hour outage',
    description:
      'Adds a 25 W monitor and 9 W LED light using the same editable defaults to show how quickly required capacity grows.',
    input: HOME_OFFICE_6H_INPUT,
    result: calculatePowerStationSize(HOME_OFFICE_6H_INPUT),
  },
];
