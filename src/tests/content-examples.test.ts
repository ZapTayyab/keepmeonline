import { describe, expect, it } from 'vitest';
import {
  bat12v100ahWh,
  bat24v50ahWh,
  battery500RouterOntAc,
  battery500RouterOntLaptopAc,
  dcOverAcRuntimeGainPercent,
  idle5WOver10HoursWh,
  idle5WShareOfPlanningPercent,
  inverter100WExample,
  inverter100WLossW,
  leadAcid50PctUsableWh,
  lithium80PctUsableWh,
  lithium90PctUsableWh,
  stationInternetLaptop4h,
  stationInternetLaptopLights4h,
  stationInternetOnly4h,
  ups300RouterOntAc,
  ups300RouterOntDc,
} from '@/data/contentExamples';
import { BLOG_POSTS } from '@/data/blogPosts';
import { buildScenarios } from '@/lib/scenarios';
import { formatDuration, formatPercent, formatWatts, formatWh } from '@/lib/formatting';

describe('content examples match calculation engine', () => {
  it('computes 300 Wh router + fiber modem/ONT AC and DC runtimes accurately', () => {
    expect(ups300RouterOntAc.planningWh).toBeCloseTo(216, 9);
    expect(ups300RouterOntAc.batteryDrawW).toBeCloseTo(18 / 0.85, 9);
    expect(ups300RouterOntAc.runtimeHours).toBeCloseTo(216 / (18 / 0.85), 9);

    expect(ups300RouterOntDc.batteryDrawW).toBeCloseTo(18 / 0.95, 9);
    expect(ups300RouterOntDc.runtimeHours).toBeCloseTo(216 / (18 / 0.95), 9);
    expect(dcOverAcRuntimeGainPercent).toBeCloseTo(((0.95 / 0.85) - 1) * 100, 9);
  });

  it('computes 500 Wh router + fiber modem/ONT and + laptop runtimes accurately', () => {
    expect(battery500RouterOntAc.runtimeHours).toBeCloseTo(360 / (18 / 0.85), 9);
    expect(formatDuration(battery500RouterOntAc.runtimeHours ?? 0)).toBe('17 h 0 min');

    expect(battery500RouterOntLaptopAc.runtimeHours).toBeCloseTo(360 / (63 / 0.85), 9);
    expect(formatDuration(battery500RouterOntLaptopAc.runtimeHours ?? 0)).toBe('4 h 51 min');
  });

  it('computes inverter loss and idle draw share accurately', () => {
    expect(inverter100WExample.batteryDrawW).toBeCloseTo(100 / 0.85, 9);
    expect(inverter100WLossW).toBeCloseTo(100 / 0.85 - 100, 9);
    expect(idle5WOver10HoursWh).toBe(50);
    expect(idle5WShareOfPlanningPercent).toBeCloseTo((50 / 360) * 100, 9);
  });

  it('computes V × Ah and lead-acid vs lithium usable capacities accurately', () => {
    expect(bat12v100ahWh).toBe(1200);
    expect(bat24v50ahWh).toBe(1200);
    expect(leadAcid50PctUsableWh).toBe(600);
    expect(lithium80PctUsableWh).toBe(960);
    expect(lithium90PctUsableWh).toBe(1080);
  });

  it('embeds engine-generated figures inside blog post copy', () => {
    const post1 = BLOG_POSTS.find((p) => p.slug === 'choosing-the-right-ups-for-your-router')!;
    const post1Text = post1.content.flatMap((s) => s.paragraphs).join(' ');
    expect(post1Text).toContain(formatDuration(ups300RouterOntAc.runtimeHours ?? 0));
    expect(post1Text).toContain(formatDuration(ups300RouterOntDc.runtimeHours ?? 0));
    expect(post1Text).toContain(formatPercent(dcOverAcRuntimeGainPercent / 100));
    expect(post1Text).toContain(formatDuration(battery500RouterOntAc.runtimeHours ?? 0));

    const post3 = BLOG_POSTS.find((p) => p.slug === 'laptop-battery-backup-during-power-cuts')!;
    const post3Text = post3.content.flatMap((s) => s.paragraphs).join(' ');
    expect(post3Text).toContain(formatDuration(battery500RouterOntAc.runtimeHours ?? 0));
    expect(post3Text).toContain(formatDuration(battery500RouterOntLaptopAc.runtimeHours ?? 0));

    const post4 = BLOG_POSTS.find((p) => p.slug === 'inverter-efficiency-explained')!;
    const post4Text = post4.content.flatMap((s) => s.paragraphs).join(' ');
    expect(post4Text).toContain(formatWatts(inverter100WExample.batteryDrawW));
    expect(post4Text).toContain(formatWatts(inverter100WLossW));
    expect(post4Text).toContain(formatPercent(idle5WShareOfPlanningPercent / 100));

    const post6 = BLOG_POSTS.find((p) => p.slug === 'lead-acid-vs-lithium-for-backup-power')!;
    const post6Text = post6.content.flatMap((s) => s.paragraphs).join(' ');
    expect(post6Text).toContain(formatWh(leadAcid50PctUsableWh));
    expect(post6Text).toContain(formatWh(lithium80PctUsableWh));
    expect(post6Text).toContain(formatWh(lithium90PctUsableWh));

    const post7 = BLOG_POSTS.find((p) => p.slug === 'what-size-power-station-for-power-outage')!;
    expect(post7.title).toBe('What Size Power Station Do I Need for a Power Outage?');
    const post7Text = post7.content.flatMap((s) => s.paragraphs).join(' ');
    for (const ex of [stationInternetOnly4h, stationInternetLaptop4h, stationInternetLaptopLights4h]) {
      expect(ex.status).toBe('ok');
      expect(post7Text).toContain(formatWatts(ex.batteryDrawW));
      expect(post7Text).toContain(formatWh(ex.energyForTargetWh));
      expect(post7Text).toContain(formatWh(ex.requiredUsableWh));
      expect(post7Text).toContain(formatWh(ex.requiredNominalWh));
      expect(post7Text).toContain(formatWh(ex.suggestedBracketWh ?? 0));
      expect(post7Text).toContain(formatDuration(ex.suggestedBracketRuntimeHours ?? 0));
    }
    const post7Links = post7.content.flatMap((s) => s.links ?? []);
    expect(post7Links.some((l) => l.route === '/portable-power-station-calculator')).toBe(true);
    for (const slug of post7.relatedSlugs ?? []) {
      expect(BLOG_POSTS.some((p) => p.slug === slug)).toBe(true);
    }
  });

  it('orders best single-device suggestion first even when current setup meets target', () => {
    const scenarios = buildScenarios({
      ...battery500RouterOntLaptopAc.input,
      targetHours: 2,
    });
    expect(scenarios.current.status).toBe('meets');
    expect(scenarios.suggestions.length).toBeGreaterThan(0);
    expect(scenarios.suggestions[0].device.name).toBe('Laptop');
    expect(scenarios.suggestions[0].improvementHours).toBeGreaterThan(0);
  });
});
