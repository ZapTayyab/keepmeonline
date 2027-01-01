import { describe, expect, it } from 'vitest';
import {
  calculatePowerStationSize,
  pickSizeBracketWh,
  type PowerStationSizingInput,
} from '@/lib/powerStationSizing';
import { calculateRuntime } from '@/lib/calculations';
import { WORKED_STATION_EXAMPLES } from '@/data/powerStationExamples';

const baseInput: PowerStationSizingInput = {
  targetHours: 4,
  usableFraction: 0.8,
  reserveFraction: 0.1,
  acEfficiencyFraction: 0.85,
  dcEfficiencyFraction: 0.95,
  inverterIdleW: 0,
  acSurgeMultiplier: 1,
  devices: [
    {
      id: 'r1',
      name: 'Wi-Fi router',
      watts: 10,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: true,
      enabled: true,
    },
    {
      id: 'o1',
      name: 'Fiber modem/ONT',
      watts: 8,
      quantity: 1,
      dutyPercent: 100,
      path: 'ac',
      essential: true,
      enabled: true,
    },
    {
      id: 'l1',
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

describe('pickSizeBracketWh', () => {
  it('rounds up to the next common portable power station capacity bracket', () => {
    expect(pickSizeBracketWh(120)).toBe(300);
    expect(pickSizeBracketWh(300)).toBe(300);
    expect(pickSizeBracketWh(412)).toBe(500);
    expect(pickSizeBracketWh(501)).toBe(750);
    expect(pickSizeBracketWh(990)).toBe(1000);
    expect(pickSizeBracketWh(5001)).toBeNull();
    expect(pickSizeBracketWh(0)).toBeNull();
  });
});

describe('calculatePowerStationSize', () => {
  it('matches inverse runtime math for the default remote work setup', () => {
    const res = calculatePowerStationSize(baseInput);
    expect(res.status).toBe('ok');
    expect(res.acLoadW).toBeCloseTo(63, 4);
    expect(res.dcLoadW).toBe(0);
    expect(res.batteryDrawW).toBeCloseTo(63 / 0.85, 4);
    expect(res.energyForTargetWh).toBeCloseTo((63 / 0.85) * 4, 4);
    expect(res.requiredUsableWh).toBeCloseTo(((63 / 0.85) * 4) / 0.9, 4);
    expect(res.requiredNominalWh).toBeCloseTo((((63 / 0.85) * 4) / 0.9) / 0.8, 4);
    expect(res.suggestedBracketWh).toBe(500);

    // Cross-check directly against calculateRuntime using the minimum Wh
    const check = calculateRuntime({
      nominalWh: res.requiredNominalWh,
      energyIsUsable: false,
      usableFraction: baseInput.usableFraction,
      reserveFraction: baseInput.reserveFraction,
      acEfficiencyFraction: baseInput.acEfficiencyFraction,
      dcEfficiencyFraction: baseInput.dcEfficiencyFraction,
      inverterIdleW: baseInput.inverterIdleW,
      maxAcOutputW: null,
      targetHours: baseInput.targetHours,
      devices: baseInput.devices,
    });
    expect(check.runtimeHours).toBeCloseTo(4, 4);
  });

  it('applies DC efficiency without inverter idle draw when only DC devices are enabled', () => {
    const res = calculatePowerStationSize({
      ...baseInput,
      inverterIdleW: 10,
      devices: [
        {
          id: 'dc-r',
          name: 'Wi-Fi router',
          watts: 10,
          quantity: 1,
          dutyPercent: 100,
          path: 'dc',
          essential: true,
          enabled: true,
        },
      ],
    });
    expect(res.status).toBe('ok');
    expect(res.idleW).toBe(0);
    expect(res.minimumAcInverterW).toBe(0);
    expect(res.batteryDrawW).toBeCloseTo(10 / 0.95, 4);
  });

  it('applies inverter standby draw when at least one AC device is active', () => {
    const res = calculatePowerStationSize({
      ...baseInput,
      inverterIdleW: 8,
    });
    expect(res.status).toBe('ok');
    expect(res.idleW).toBe(8);
    expect(res.batteryDrawW).toBeCloseTo(63 / 0.85 + 8, 4);
  });

  it('multiplies AC nameplate watts by surge headroom multiplier', () => {
    const res = calculatePowerStationSize({
      ...baseInput,
      acSurgeMultiplier: 1.5,
      devices: [
        {
          id: 'duty-dev',
          name: 'Fan',
          watts: 40,
          quantity: 2,
          dutyPercent: 50,
          path: 'ac',
          essential: false,
          enabled: true,
        },
      ],
    });
    // Running average AC load is 40*2*0.5 = 40 W, while connected nameplate AC is 80 W
    expect(res.acLoadW).toBeCloseTo(40, 4);
    expect(res.acNameplateW).toBeCloseTo(80, 4);
    expect(res.minimumAcInverterW).toBeCloseTo(120, 4);
  });

  it('handles no enabled devices and oversized loads cleanly', () => {
    const noLoad = calculatePowerStationSize({
      ...baseInput,
      devices: baseInput.devices.map((d) => ({ ...d, enabled: false })),
    });
    expect(noLoad.status).toBe('no-load');

    const huge = calculatePowerStationSize({
      ...baseInput,
      targetHours: 24,
      devices: [
        {
          id: 'big',
          name: 'Space heater',
          watts: 500,
          quantity: 1,
          dutyPercent: 100,
          path: 'ac',
          essential: false,
          enabled: true,
        },
      ],
    });
    expect(huge.status).toBe('ok');
    expect(huge.suggestedBracketWh).toBeNull();
    expect(huge.exceedsLargestBracket).toBe(true);
  });

  it('rejects invalid input ranges', () => {
    expect(
      calculatePowerStationSize({ ...baseInput, targetHours: 0 }).status
    ).toBe('invalid');
    expect(
      calculatePowerStationSize({ ...baseInput, usableFraction: 0 }).status
    ).toBe('invalid');
    expect(
      calculatePowerStationSize({ ...baseInput, reserveFraction: 1 }).status
    ).toBe('invalid');
    expect(
      calculatePowerStationSize({ ...baseInput, acSurgeMultiplier: 0.5 }).status
    ).toBe('invalid');
  });

  it('keeps worked station examples mathematically synchronized with the engine', () => {
    expect(WORKED_STATION_EXAMPLES.length).toBeGreaterThanOrEqual(2);
    for (const ex of WORKED_STATION_EXAMPLES) {
      const recomputed = calculatePowerStationSize(ex.input);
      expect(ex.result.status).toBe('ok');
      expect(ex.result.requiredNominalWh).toBeCloseTo(recomputed.requiredNominalWh, 6);
      expect(ex.result.requiredUsableWh).toBeCloseTo(recomputed.requiredUsableWh, 6);
      expect(ex.result.batteryDrawW).toBeCloseTo(recomputed.batteryDrawW, 6);
      expect(ex.result.suggestedBracketWh).toBe(recomputed.suggestedBracketWh);
    }
  });
});
