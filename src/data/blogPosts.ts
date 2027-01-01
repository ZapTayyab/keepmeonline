import type { LucideIcon } from 'lucide-react';
import { Battery, BatteryCharging, Wifi, Laptop, Zap, Lightbulb, Plug } from 'lucide-react';
import type { Route } from '@/lib/router';
import {
  bat12v100ahWh,
  bat24v50ahWh,
  battery500RouterOntAc,
  battery500RouterOntLaptopAc,
  dcOverAcRuntimeGainPercent,
  idle5WExample,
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
import { formatDuration, formatPercent, formatWatts, formatWh } from '@/lib/formatting';

export interface BlogLink {
  label: string;
  route: Route;
  blogSlug?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  readTime: string;
  date: string;
  icon: LucideIcon;
  relatedSlugs?: string[];
  content: BlogContentSection[];
}

export interface BlogContentSection {
  heading: string;
  paragraphs: string[];
  links?: BlogLink[];
}

const ups300AcRuntime = formatDuration(ups300RouterOntAc.runtimeHours ?? 0);
const ups300DcRuntime = formatDuration(ups300RouterOntDc.runtimeHours ?? 0);
const dcGainText = formatPercent(dcOverAcRuntimeGainPercent / 100);
const bat500RouterRuntime = formatDuration(battery500RouterOntAc.runtimeHours ?? 0);
const bat500LaptopRuntime = formatDuration(battery500RouterOntLaptopAc.runtimeHours ?? 0);
const inv100DrawText = formatWatts(inverter100WExample.batteryDrawW);
const inv100LossText = formatWatts(inverter100WLossW);
const idle5WhText = formatWh(idle5WOver10HoursWh);
const idle5ShareText = formatPercent(idle5WShareOfPlanningPercent / 100);
const planning500WhText = formatWh(idle5WExample.planningWh);
const bat12vWhText = formatWh(bat12v100ahWh);
const bat24vWhText = formatWh(bat24v50ahWh);
const leadAcidUsableText = formatWh(leadAcid50PctUsableWh);
const lithium80UsableText = formatWh(lithium80PctUsableWh);
const lithium90UsableText = formatWh(lithium90PctUsableWh);

// Engine-computed values for the 4-hour portable power station sizing guide
const ppsInternetDrawW = formatWatts(stationInternetOnly4h.batteryDrawW);
const ppsInternetEnergyWh = formatWh(stationInternetOnly4h.energyForTargetWh);
const ppsInternetUsableWh = formatWh(stationInternetOnly4h.requiredUsableWh);
const ppsInternetNominalWh = formatWh(stationInternetOnly4h.requiredNominalWh);
const ppsInternetBracketWh = formatWh(stationInternetOnly4h.suggestedBracketWh ?? 0);
const ppsInternetBracketRuntime = formatDuration(
  stationInternetOnly4h.suggestedBracketRuntimeHours ?? 0
);

const ppsLaptopDrawW = formatWatts(stationInternetLaptop4h.batteryDrawW);
const ppsLaptopEnergyWh = formatWh(stationInternetLaptop4h.energyForTargetWh);
const ppsLaptopUsableWh = formatWh(stationInternetLaptop4h.requiredUsableWh);
const ppsLaptopNominalWh = formatWh(stationInternetLaptop4h.requiredNominalWh);
const ppsLaptopBracketWh = formatWh(stationInternetLaptop4h.suggestedBracketWh ?? 0);
const ppsLaptopBracketRuntime = formatDuration(
  stationInternetLaptop4h.suggestedBracketRuntimeHours ?? 0
);

const ppsLightsDrawW = formatWatts(stationInternetLaptopLights4h.batteryDrawW);
const ppsLightsEnergyWh = formatWh(stationInternetLaptopLights4h.energyForTargetWh);
const ppsLightsUsableWh = formatWh(stationInternetLaptopLights4h.requiredUsableWh);
const ppsLightsNominalWh = formatWh(stationInternetLaptopLights4h.requiredNominalWh);
const ppsLightsBracketWh = formatWh(stationInternetLaptopLights4h.suggestedBracketWh ?? 0);
const ppsLightsBracketRuntime = formatDuration(
  stationInternetLaptopLights4h.suggestedBracketRuntimeHours ?? 0
);

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '7',
    slug: 'what-size-power-station-for-power-outage',
    title: 'What Size Power Station Do I Need for a Power Outage?',
    excerpt:
      'Step-by-step guide to sizing a portable power station in Wh and inverter watts—with engine-calculated examples for internet, laptop, and lights during a 4-hour outage.',
    seoTitle: 'What Size Power Station Do I Need for a Power Outage? | Keep Me Online',
    seoDescription:
      'Learn how to size a portable power station in Wh and W for a power outage, covering device lists, efficiency, usable capacity, surge ratings, and three worked examples.',
    category: 'Planning',
    readTime: '6 min',
    date: '2027-01-01',
    icon: BatteryCharging,
    relatedSlugs: [
      'choosing-the-right-ups-for-your-router',
      'understanding-battery-capacity-wh-vs-ah',
      'inverter-efficiency-explained',
    ],
    content: [
      {
        heading: 'The quick answer',
        paragraphs: [
          `For a 4-hour power outage using our editable example defaults (80% usable capacity, 10% safety buffer, 85% AC efficiency, and 0 W standby draw), keeping just your internet online requires about ${ppsInternetNominalWh} nominal (a ${ppsInternetBracketWh} class station). Adding a laptop pushes that minimum to ${ppsLaptopNominalWh} (a ${ppsLaptopBracketWh} class station), while running internet, a laptop, and two LED lights requires ${ppsLightsNominalWh} (a ${ppsLightsBracketWh} class station). Your exact size depends on the devices you plug in, how many hours you need them, and the real-world efficiency and usable limits of your unit.`,
        ],
        links: [
          {
            label: 'Open the Portable Power Station Size Calculator',
            route: '/portable-power-station-calculator',
          },
        ],
      },
      {
        heading: '1. Listing your devices',
        paragraphs: [
          'Start by listing only the items you truly need to run at the same time during a power outage, such as your Wi-Fi router, fiber modem/ONT, laptop, or a couple of LED lights. Separate must-keep gear from nice-to-have items so you can see which devices drive the required battery size up fastest.',
          'Check the power label on each device or adapter (volts × amps = watts), or measure real draw with a plug-in power meter for the most accurate figure. Keep in mind that adapter ratings often show maximum output rather than average steady use, and all wattages used in the examples below are editable examples rather than measurements.',
        ],
      },
      {
        heading: '2. Calculating watt-hours (Wh)',
        paragraphs: [
          'First, convert your connected AC and DC device loads to battery-side draw: Battery draw (W) = (AC load ÷ AC efficiency) + (DC load ÷ DC efficiency) + standby draw. Next, multiply by your target outage hours and add your safety buffer: Usable Wh = (Battery draw × Target hours) ÷ (1 − Safety buffer).',
          'Finally, divide by the usable battery share to get the nominal nameplate rating you should shop for: Nominal Wh = Usable Wh ÷ Usable battery share. Always round up to the next common portable power station size bracket rather than cutting it close.',
        ],
        links: [
          {
            label: 'Try this formula with your own devices',
            route: '/portable-power-station-calculator',
          },
          {
            label: 'Read: Understanding Battery Capacity (Wh vs Ah)',
            route: '/blog/post',
            blogSlug: 'understanding-battery-capacity-wh-vs-ah',
          },
        ],
      },
      {
        heading: '3. Efficiency and usable capacity',
        paragraphs: [
          'A power station’s headline Wh rating is nominal energy, not what actually reaches your wall plug. Running devices on AC outlets sends battery DC power through an inverter, losing some energy as heat (modeled here with an editable 85% AC efficiency default). Keeping an inverter switched on can also burn a few watts of standby draw even with light loads.',
          'Usable battery share and safety buffer protect you from deep-discharge limits and running completely empty. In the examples below, we apply editable example defaults of 80% usable capacity, 10% safety buffer, 85% AC efficiency, 95% DC efficiency, and 0 W standby draw—replace those with your manual’s specifications whenever you have them.',
        ],
        links: [
          {
            label: 'Read: Inverter Efficiency Explained',
            route: '/blog/post',
            blogSlug: 'inverter-efficiency-explained',
          },
          {
            label: 'Read: Lead-Acid vs Lithium for Backup Power',
            route: '/blog/post',
            blogSlug: 'lead-acid-vs-lithium-for-backup-power',
          },
        ],
      },
      {
        heading: '4. Surge rating for motor devices',
        paragraphs: [
          'Capacity in watt-hours (Wh) controls how long your station lasts, while the inverter rating in watts (W) controls how much power it can supply at one moment. Electronics such as routers, modems, laptops, and LED lights draw relatively steady power, so a 1.0× headroom multiplier is typically used for planning steady loads.',
          'Devices with electric motors or compressors—such as fans, sump pumps, or refrigerators—can pull a brief startup surge higher than their running wattage. Check both the continuous running watt rating and the peak surge rating of a power station before plugging in motor-driven appliances, and raise the AC inverter headroom multiplier in the calculator when planning extra margin.',
        ],
      },
      {
        heading: '5. Three worked examples (4-hour power outage)',
        paragraphs: [
          'All three examples below are calculated directly by the Keep Me Online sizing engine for a 4-hour outage using editable defaults: 80% usable battery share, 10% safety buffer, 85% AC inverter efficiency, 0 W standby draw, and 1.0× steady-load AC headroom. All device wattages are examples, not measured specs.',
          `Example A — Internet only (example loads: 10 W Wi-Fi router + 8 W fiber modem/ONT, both AC, 18 W total): Battery-side draw is ${ppsInternetDrawW}, requiring ${ppsInternetEnergyWh} for 4 hours. After the 10% buffer (${ppsInternetUsableWh} usable) and 80% usable share, the minimum nominal size is ${ppsInternetNominalWh}. Rounded up to the next common bracket, a ${ppsInternetBracketWh} station provides roughly ${ppsInternetBracketRuntime} at these settings.`,
          `Example B — Internet plus laptop (example loads: 10 W Wi-Fi router + 8 W fiber modem/ONT + 45 W laptop, all AC, 63 W total): Battery-side draw rises to ${ppsLaptopDrawW}, requiring ${ppsLaptopEnergyWh} for 4 hours. With the buffer (${ppsLaptopUsableWh} usable) and 80% usable share, the minimum nominal size is ${ppsLaptopNominalWh}. The next common bracket is ${ppsLaptopBracketWh}, providing roughly ${ppsLaptopBracketRuntime} at these settings.`,
          `Example C — Internet, laptop, and lights (example loads: 10 W Wi-Fi router + 8 W fiber modem/ONT + 45 W laptop + two 9 W LED lights, all AC, 81 W total): Battery-side draw is ${ppsLightsDrawW}, requiring ${ppsLightsEnergyWh} for 4 hours. Including the buffer (${ppsLightsUsableWh} usable) and 80% usable share, the minimum nominal size is ${ppsLightsNominalWh}. Rounding up puts you in the ${ppsLightsBracketWh} bracket, giving roughly ${ppsLightsBracketRuntime} at these settings.`,
        ],
        links: [
          {
            label: 'Run your own numbers in the Portable Power Station Size Calculator',
            route: '/portable-power-station-calculator',
          },
          {
            label: 'Read: Choosing the Right UPS for Your Wi-Fi Router',
            route: '/blog/post',
            blogSlug: 'choosing-the-right-ups-for-your-router',
          },
          {
            label: 'Read: How Long Can a Laptop Run During a Power Outage?',
            route: '/blog/post',
            blogSlug: 'laptop-battery-backup-during-power-cuts',
          },
        ],
      },
    ],
  },
  {
    id: '1',
    slug: 'choosing-the-right-ups-for-your-router',
    title: 'Choosing the Right UPS for Your Wi-Fi Router',
    excerpt:
      'A router draws very little power, but keeping it online during a power outage means picking a UPS with enough capacity and the right output type.',
    seoTitle: 'Choosing the Right UPS for Your Wi-Fi Router | Keep Me Online',
    seoDescription:
      'Learn how to size a UPS or mini UPS for your Wi-Fi router and fiber modem/ONT, compare AC vs DC output, and estimate power outage runtime.',
    category: 'Equipment',
    readTime: '4 min',
    date: '2026-10-20',
    icon: Wifi,
    content: [
      {
        heading: 'Why a small UPS is usually enough',
        paragraphs: [
          'A typical Wi-Fi router draws between 6 and 15 watts. A fiber modem/ONT adds another 5 to 10 watts. Together, they are among the lowest-power devices in your home, which means even a small uninterruptible power supply can keep your internet running for hours.',
          `The key is matching the UPS capacity to your target outage duration. Using the calculator defaults (80% usable capacity, 10% planning reserve, 85% AC inverter efficiency, and 0 W idle draw), a 300 Wh UPS powers an 18 W router-plus-modem/ONT combo for ${ups300AcRuntime}.`,
        ],
      },
      {
        heading: 'DC versus AC output',
        paragraphs: [
          `Many routers accept DC power directly (usually 12 V). If your UPS has a DC output, you can skip the inverter and avoid its conversion losses. Using the default 95% DC efficiency instead of 85% AC efficiency extends that same 300 Wh runtime from ${ups300AcRuntime} to ${ups300DcRuntime}—a ${dcGainText} increase.`,
          'Check your router power adapter for its voltage and current rating. If it says 12 V and 1 A, the router adapter is rated for up to 12 W. A DC-to-DC cable from a compatible UPS output avoids inverter conversion losses and idle draw.',
        ],
      },
      {
        heading: 'What capacity do you need?',
        paragraphs: [
          `Use the Keep Me Online calculator with your router wattage, target outage duration, and UPS specifications to estimate runtime. Under the same default assumptions, a 500 Wh power station can run an 18 W router-and-modem/ONT setup for ${bat500RouterRuntime} during a power outage.`,
        ],
      },
    ],
  },
  {
    id: '2',
    slug: 'understanding-battery-capacity-wh-vs-ah',
    title: 'Understanding Battery Capacity: Wh vs Ah',
    excerpt:
      'Watt-hours and amp-hours measure different things. Confusing them leads to wrong runtime estimates. Here is the simple relationship and why it matters.',
    seoTitle: 'Battery Capacity Explained: Wh vs Ah | Keep Me Online',
    seoDescription:
      'Understand the difference between watt-hours (Wh) and amp-hours (Ah), how voltage affects battery energy, and how to enter ratings correctly.',
    category: 'Basics',
    readTime: '5 min',
    date: '2026-10-18',
    icon: Battery,
    content: [
      {
        heading: 'The difference in one formula',
        paragraphs: [
          'Watt-hours (Wh) = Volts (V) × Amp-hours (Ah). This single formula explains most battery capacity confusion. Two batteries with the same Ah rating but different voltages store very different amounts of energy.',
          `A 12 V, 100 Ah battery stores ${bat12vWhText}. A 24 V, 50 Ah battery also stores ${bat24vWhText}. Same total energy, different voltage and amp-hour ratings.`,
        ],
      },
      {
        heading: 'Why labels can mislead',
        paragraphs: [
          'Portable power stations usually list capacity in Wh, which is what you want. Lead-acid batteries and many lithium batteries are rated in Ah at a specific voltage. If you see a 100 Ah battery, you must also know its voltage to calculate watt-hours.',
          'Some manufacturers list internal cell capacity in Ah at 3.7 V (the lithium cell voltage), which makes the amp-hour number look much larger than the energy available at 12 V or AC output. Always check whether the Wh figure refers to the battery cells or usable output energy.',
        ],
      },
      {
        heading: 'Using this in the calculator',
        paragraphs: [
          'If your battery is rated in Wh, enter it directly. If it is rated in V and Ah, switch the calculator to Volts × Amp-hours mode and enter both values. The calculator multiplies them for you.',
        ],
      },
    ],
  },
  {
    id: '3',
    slug: 'laptop-battery-backup-during-power-cuts',
    title: 'How Long Can a Laptop Run During a Power Outage?',
    excerpt:
      'A laptop has its own battery, but during a longer outage you may need to charge it from your backup battery. Here is how to plan for it.',
    seoTitle: 'Laptop Battery Backup During a Power Outage | Keep Me Online',
    seoDescription:
      'See how adding a 45 W laptop affects UPS and portable power station runtime alongside your Wi-Fi router and modem during a power outage.',
    category: 'Planning',
    readTime: '4 min',
    date: '2026-10-15',
    icon: Laptop,
    content: [
      {
        heading: 'The laptop is the biggest draw',
        paragraphs: [
          `While a router sips power at around 10 W, a laptop under active use can draw 30–65 W. On a 500 Wh backup battery (with the default 80% usable share, 10% reserve, 85% AC efficiency, and 0 W idle draw), adding a 45 W laptop to an 18 W router and fiber modem/ONT drops estimated runtime from ${bat500RouterRuntime} down to ${bat500LaptopRuntime}.`,
          'This is why the Keep Me Online scenario comparison ranks nonessential devices by battery-side consumption. A laptop is often the largest single load in a small remote-work setup.',
        ],
      },
      {
        heading: 'Charging behavior is not constant',
        paragraphs: [
          'A laptop draws the most power while its battery is charging and much less once the battery is full. The calculator uses a steady average load, which overestimates draw if your laptop battery is already charged.',
          'If your laptop starts the outage near 100%, you can set a lower duty percentage (for example, 40–60%) to model intermittent charging more realistically.',
        ],
      },
      {
        heading: 'Practical tips',
        paragraphs: [
          'Lower your screen brightness, close heavy applications, and enable battery saver mode. Reducing active draw helps stretch both your laptop battery and your external backup battery.',
        ],
      },
    ],
  },
  {
    id: '4',
    slug: 'inverter-efficiency-explained',
    title: 'Inverter Efficiency Explained: Where Does Your Energy Go?',
    excerpt:
      'Your inverter loses energy converting DC to AC. Understanding conversion efficiency and idle draw helps you predict runtime more accurately.',
    seoTitle: 'Inverter Efficiency & Idle Draw Explained | Keep Me Online',
    seoDescription:
      'Learn how inverter conversion losses and idle draw reduce battery backup runtime, with exact examples and when to use direct DC power.',
    category: 'Basics',
    readTime: '6 min',
    date: '2026-10-12',
    icon: Zap,
    content: [
      {
        heading: 'Conversion is never 100%',
        paragraphs: [
          'An inverter converts the DC energy from your battery into the AC power your wall-plug devices expect. Part of that energy is lost as heat during conversion.',
          `With an 85% efficient inverter and 100 W of AC load (assuming 0 W idle draw), the battery supplies ${inv100DrawText}. The extra ${inv100LossText} is lost as heat in the inverter.`,
        ],
      },
      {
        heading: 'Idle draw adds up over time',
        paragraphs: [
          'Inverters consume a small amount of power just by being switched on, even with nothing plugged in. Enter this idle draw in watts in the calculator if you know your inverter specification.',
          `For example, a 5 W idle draw over 10 hours consumes ${idle5WhText} of energy. On a 500 Wh battery with ${planning500WhText} of planning energy (80% usable, 10% reserve), that is ${idle5ShareText} of your planning energy spent keeping the inverter awake.`,
        ],
      },
      {
        heading: 'When to use DC directly',
        paragraphs: [
          'If your device can run on DC (many routers, LED lights, and phone chargers can), connecting it through a compatible DC output avoids inverter conversion losses and idle draw. The calculator lets you assign each device an AC or DC power path so you can compare both options.',
        ],
      },
    ],
  },
  {
    id: '5',
    slug: 'power-cut-checklist-for-remote-workers',
    title: 'Power Outage Checklist for Remote Workers',
    excerpt:
      'When you work from home, a power outage can interrupt calls, deadlines, and internet access. Here is a practical preparation checklist.',
    seoTitle: 'Power Outage Checklist for Remote Workers | Keep Me Online',
    seoDescription:
      'Prepare your home office for a power outage with this practical checklist covering battery sizing, laptop charging, and post-outage recovery.',
    category: 'Planning',
    readTime: '5 min',
    date: '2026-10-08',
    icon: Lightbulb,
    content: [
      {
        heading: 'Before the outage',
        paragraphs: [
          'Know your battery capacity and device wattages. Run the Keep Me Online calculator with your actual setup so you know your expected runtime before you need it.',
          'Keep your laptop charged. Starting the workday with a full battery gives you built-in runtime before you need to draw from an external backup battery.',
        ],
      },
      {
        heading: 'During the outage',
        paragraphs: [
          'Switch off nonessential devices right away. Every watt you avoid drawing extends your runtime. The scenario comparison in the calculator highlights which devices save the most power when turned off.',
          'Lower screen brightness, close unnecessary apps, and switch video calls to audio-only if needed to reduce laptop power draw.',
        ],
      },
      {
        heading: 'After the outage',
        paragraphs: [
          'Recharge your backup battery once utility power returns. Compare how long the outage lasted against your estimate so you can refine your assumptions for next time.',
        ],
      },
    ],
  },
  {
    id: '6',
    slug: 'lead-acid-vs-lithium-for-backup-power',
    title: 'Lead-Acid vs Lithium for Backup Power',
    excerpt:
      'Both battery chemistries can keep you online, but they differ significantly in usable capacity and behavior under load.',
    seoTitle: 'Lead-Acid vs Lithium Batteries for Backup Power | Keep Me Online',
    seoDescription:
      'Compare usable capacity and discharge-rate behavior between lead-acid and lithium batteries for Wi-Fi router and home office backup power.',
    category: 'Equipment',
    readTime: '6 min',
    date: '2026-10-05',
    icon: Plug,
    content: [
      {
        heading: 'Usable capacity is the big difference',
        paragraphs: [
          `A lead-acid battery is often limited to about 50% usable depth of discharge, while many lithium batteries allow 80–90% usable capacity. On a 12 V, 100 Ah (${bat12vWhText}) battery, that equals ${leadAcidUsableText} of usable energy at 50% versus ${lithium80UsableText} to ${lithium90UsableText} at 80–90%.`,
          'The usable percentage setting in the calculator models this difference. Enter the figure recommended by your battery manufacturer.',
        ],
      },
      {
        heading: 'Discharge rate affects lead-acid more',
        paragraphs: [
          'Lead-acid batteries deliver less total energy when discharged quickly (Peukert effect). A battery rated in Ah at a slow 20-hour discharge rate delivers less energy if discharged over just a couple of hours.',
          'The calculator uses a steady-average-load model and does not model Peukert’s law. If you use lead-acid with high loads relative to battery size, actual runtime may be shorter than the estimate.',
        ],
      },
      {
        heading: 'Which should you choose?',
        paragraphs: [
          'For low-draw backup (router and fiber modem/ONT only), either chemistry can work. For higher draws (laptop, monitor, fan), lithium typically delivers more usable energy for the same nominal rating and weight. Use the calculator to compare scenarios using your battery’s actual specs.',
        ],
      },
    ],
  },
];
