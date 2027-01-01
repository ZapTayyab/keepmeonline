type Point = [number, number];

const COS = 0.866;
const SIN = 0.48;
const OX = 286;
const OY = 224;

function iso(x: number, y: number, z: number): Point {
  return [
    Math.round((OX + (x - y) * COS) * 10) / 10,
    Math.round((OY + (x + y) * SIN - z) * 10) / 10,
  ];
}

function pts(points: Point[]): string {
  return points.map(([px, py]) => `${px},${py}`).join(' ');
}

interface IsoBoxProps {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  topFill?: string;
  leftFill?: string;
  rightFill?: string;
  stroke?: string;
  strokeWidth?: number;
  shadowOffset?: number;
}

function IsoBox({
  x,
  y,
  z,
  w,
  d,
  h,
  topFill = '#ffffff',
  leftFill = '#e4f0ed',
  rightFill = '#cde3df',
  stroke = '#102131',
  strokeWidth = 1.4,
  shadowOffset = 0,
}: IsoBoxProps) {
  const t0 = iso(x, y, z + h);
  const t1 = iso(x + w, y, z + h);
  const t2 = iso(x + w, y + d, z + h);
  const t3 = iso(x, y + d, z + h);

  const b1 = iso(x + w, y, z);
  const b2 = iso(x + w, y + d, z);
  const b3 = iso(x, y + d, z);

  return (
    <g>
      {shadowOffset > 0 && (
        <polygon
          points={pts([
            iso(x + shadowOffset, y + shadowOffset, 0),
            iso(x + w + shadowOffset, y + shadowOffset, 0),
            iso(x + w + shadowOffset, y + d + shadowOffset, 0),
            iso(x + shadowOffset, y + d + shadowOffset, 0),
          ])}
          fill="rgba(15, 31, 51, 0.075)"
        />
      )}
      <polygon
        points={pts([t3, t2, b2, b3])}
        fill={leftFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <polygon
        points={pts([t1, t2, b2, b1])}
        fill={rightFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <polygon
        points={pts([t0, t1, t2, t3])}
        fill={topFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </g>
  );
}

function RegistrationMark({ cx, cy, size = 5 }: { cx: number; cy: number; size?: number }) {
  return (
    <g stroke="#102131" strokeWidth="1" opacity="0.28">
      <line x1={cx - size} y1={cy} x2={cx + size} y2={cy} />
      <line x1={cx} y1={cy - size} x2={cx} y2={cy + size} />
    </g>
  );
}

export function HeroIllustration() {
  // Cable anchor points derived from the exact isometric coordinates
  const routerDcPort = iso(-118, 22, 8);
  const stationDcLeftPort = iso(-24, 30, 24);
  const dcRouterCable = `M ${stationDcLeftPort[0]} ${stationDcLeftPort[1]} C ${stationDcLeftPort[0] - 32} ${stationDcLeftPort[1] + 24}, ${routerDcPort[0] + 18} ${routerDcPort[1] + 54}, ${routerDcPort[0] - 8} ${routerDcPort[1] + 18} S ${routerDcPort[0] - 6} ${routerDcPort[1] + 4}, ${routerDcPort[0]} ${routerDcPort[1]}`;

  const stationDcBackPort = iso(10, -28, 28);
  const modemDcPort = iso(-62, -110, 9);
  const dcModemCable = `M ${stationDcBackPort[0]} ${stationDcBackPort[1]} C ${stationDcBackPort[0] + 26} ${stationDcBackPort[1] - 18}, ${modemDcPort[0] - 28} ${modemDcPort[1] + 36}, ${modemDcPort[0]} ${modemDcPort[1]}`;

  const stationAcPort = iso(46, 8, 28);
  const laptopPowerPort = iso(122, -2, 8);
  const acLaptopCable = `M ${stationAcPort[0]} ${stationAcPort[1]} C ${stationAcPort[0] + 46} ${stationAcPort[1] + 28}, ${stationAcPort[0] + 8} ${laptopPowerPort[1] + 48}, ${laptopPowerPort[0] - 28} ${laptopPowerPort[1] + 24} S ${laptopPowerPort[0] - 10} ${laptopPowerPort[1] + 6}, ${laptopPowerPort[0]} ${laptopPowerPort[1]}`;

  // Router antenna & signal origin
  const routerAntLeft = iso(-164, -18, 17);
  const routerAntRight = iso(-126, -18, 17);
  const wifiOrigin = iso(-145, -18, 42);

  // Modem LED & signal mark
  const modemLed = iso(-10, -108, 10);
  const modemTopCenter = iso(-28, -132, 18);

  // Station handle, panel, LCD bars, outlet, and LED
  const stationTopCenter = iso(0, 0, 68);
  const handleP1 = iso(-22, -7, 68);
  const handleP2 = iso(-22, -7, 84);
  const handleP3 = iso(22, -7, 84);
  const handleP4 = iso(22, -7, 68);

  const handleFrontP1 = iso(-22, 7, 68);
  const handleFrontP2 = iso(-22, 7, 84);
  const handleFrontP3 = iso(22, 7, 84);
  const handleFrontP4 = iso(22, 7, 68);

  // Laptop screen coordinates (hinge along y = -16, tilted back slightly)
  const lidBL = iso(118, -36, 9);
  const lidBR = iso(186, -36, 9);
  const lidTR = iso(190, -56, 72);
  const lidTL = iso(122, -56, 72);

  const scrBL = iso(123, -37, 15);
  const scrBR = iso(181, -37, 15);
  const scrTR = iso(184, -54, 65);
  const scrTL = iso(126, -54, 65);

  const stationRightPanel = [
    iso(45, -20, 12),
    iso(45, 20, 12),
    iso(45, 20, 56),
    iso(45, -20, 56),
  ];

  const lcdFrame = [
    iso(45.5, -15, 38),
    iso(45.5, 13, 38),
    iso(45.5, 13, 51),
    iso(45.5, -15, 51),
  ];

  const chargeBars = [0, 1, 2, 3].map((idx) => {
    const y0 = -12 + idx * 6.5;
    const y1 = y0 + 4.4;
    return [
      iso(45.8, y0, 41),
      iso(45.8, y1, 41),
      iso(45.8, y1, 48),
      iso(45.8, y0, 48),
    ];
  });

  const acSocket = [
    iso(45.6, -2, 18),
    iso(45.6, 13, 18),
    iso(45.6, 13, 32),
    iso(45.6, -2, 32),
  ];

  const acSlot1 = [iso(45.9, 2.2, 26), iso(45.9, 2.2, 30)];
  const acSlot2 = [iso(45.9, 8.8, 26), iso(45.9, 8.8, 30)];
  const acGround = iso(45.9, 5.5, 21.5);

  const dcPort1 = iso(45.8, -11, 28);
  const dcPort2 = iso(45.8, -11, 21);
  const stationAmberLed = iso(45.8, 16, 44.5);

  // Subtle side louver lines on left face (y = 30)
  const louverLines = [18, 26, 34, 42, 50].map((z) => [
    iso(-32, 30.2, z),
    iso(-4, 30.2, z),
  ]);

  // Subtle laptop keyboard deck rows
  const keyRows = [-26, -18, -10, -2].map((ky) => [
    iso(124, ky, 9.2),
    iso(178, ky, 9.2),
  ]);
  const trackpad = [
    iso(139, 7, 9.2),
    iso(163, 7, 9.2),
    iso(163, 21, 9.2),
    iso(139, 21, 9.2),
  ];

  return (
    <svg
      viewBox="0 0 580 410"
      width={1160}
      height={820}
      role="img"
      aria-label="Isometric technical diagram showing a portable battery power station powering a Wi-Fi router, fiber modem/ONT, and laptop over AC and DC paths"
      className="block h-auto w-full select-none overflow-visible"
    >
      {/* Subtle architectural drafting guides */}
      <g opacity="0.55">
        <ellipse
          cx={stationTopCenter[0]}
          cy={stationTopCenter[1] + 58}
          rx="148"
          ry="78"
          fill="none"
          stroke="#0b7b69"
          strokeWidth="1"
          strokeDasharray="4 6"
          opacity="0.32"
          className="hero-compass-spin"
        />
        <ellipse
          cx={stationTopCenter[0]}
          cy={stationTopCenter[1] + 58}
          rx="98"
          ry="52"
          fill="none"
          stroke="#102131"
          strokeWidth="0.8"
          strokeDasharray="2 5"
          opacity="0.16"
        />
      </g>

      {/* Registration crosshairs */}
      <RegistrationMark cx={102} cy={148} />
      <RegistrationMark cx={292} cy={78} />
      <RegistrationMark cx={468} cy={112} />
      <RegistrationMark cx={488} cy={222} />
      <RegistrationMark cx={142} cy={286} />
      <RegistrationMark cx={278} cy={352} />

      {/* Grounded radial glow behind power station */}
      <ellipse
        cx={OX}
        cy={OY + 2}
        rx="88"
        ry="46"
        fill="#2eb8a0"
        opacity="0.14"
        className="hero-glow-pulse"
      />

      {/* === POWER CABLES (back cable behind station) === */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* DC cable: power station -> Fiber modem/ONT (exits rear-right edge) */}
        <path d={dcModemCable} stroke="#102131" strokeWidth="6.5" opacity="0.9" />
        <path d={dcModemCable} stroke="#0b7b69" strokeWidth="3.6" />
        <path
          d={dcModemCable}
          stroke="#9fe6d8"
          strokeWidth="2.4"
          strokeDasharray="10 26"
          className="hero-flow-dc-delay"
        />
      </g>

      {/* === WI-FI ROUTER (top-left) === */}
      <g>
        {/* Antennas */}
        <line
          x1={routerAntLeft[0]}
          y1={routerAntLeft[1]}
          x2={routerAntLeft[0] - 4}
          y2={routerAntLeft[1] - 28}
          stroke="#102131"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1={routerAntRight[0]}
          y1={routerAntRight[1]}
          x2={routerAntRight[0] + 4}
          y2={routerAntRight[1] - 28}
          stroke="#102131"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <IsoBox x={-174} y={-24} z={0} w={58} d={46} h={16} shadowOffset={9} />
        {/* Subtle router top accent strip */}
        <line
          x1={iso(-162, 12, 16.2)[0]}
          y1={iso(-162, 12, 16.2)[1]}
          x2={iso(-128, 12, 16.2)[0]}
          y2={iso(-128, 12, 16.2)[1]}
          stroke="#0b7b69"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Animated concentric Wi-Fi signal arcs */}
        <g
          transform={`translate(${wifiOrigin[0]}, ${wifiOrigin[1]})`}
          fill="none"
          strokeLinecap="round"
        >
          <path
            d="M -13 -8 A 18 18 0 0 1 13 -8"
            stroke="#0b7b69"
            strokeWidth="2.4"
            className="hero-wifi-arc hero-wifi-arc-1"
          />
          <path
            d="M -23 -18 A 32 32 0 0 1 23 -18"
            stroke="#139c85"
            strokeWidth="2.2"
            className="hero-wifi-arc hero-wifi-arc-2"
          />
          <path
            d="M -33 -28 A 46 46 0 0 1 33 -28"
            stroke="#2eb8a0"
            strokeWidth="1.9"
            className="hero-wifi-arc hero-wifi-arc-3"
          />
          <circle cx="0" cy="-2" r="2.6" fill="#0b7b69" className="hero-led-teal" />
        </g>
      </g>

      {/* === FIBER MODEM / ONT (top-right) === */}
      <g>
        <IsoBox
          x={-62}
          y={-152}
          z={0}
          w={66}
          d={44}
          h={17}
          rightFill="#cfdde3"
          shadowOffset={8}
        />
        {/* Top recessed indicator plate */}
        <polygon
          points={pts([
            iso(-50, -142, 17.2),
            iso(-10, -142, 17.2),
            iso(-10, -120, 17.2),
            iso(-50, -120, 17.2),
          ])}
          fill="#eaf7f4"
          stroke="#0b7b69"
          strokeWidth="0.9"
          opacity="0.9"
        />
        {/* Tiny geometric link pulse rings */}
        <ellipse
          cx={modemTopCenter[0]}
          cy={modemTopCenter[1]}
          rx="12"
          ry="6"
          fill="none"
          stroke="#139c85"
          strokeWidth="1.2"
          className="hero-wifi-arc hero-wifi-arc-2"
        />
        {/* Modem status LED */}
        <circle cx={modemLed[0]} cy={modemLed[1]} r="2.4" fill="#139c85" className="hero-led-teal" />
        <circle cx={modemLed[0] - 8} cy={modemLed[1] + 4} r="1.8" fill="#2eb8a0" opacity="0.65" />
      </g>

      {/* === PORTABLE BATTERY POWER STATION (centerpiece) === */}
      <g>
        {/* Top handle rear pillar & arch */}
        <polygon
          points={pts([
            iso(-22, -7, 68),
            iso(-12, -7, 68),
            iso(-12, -7, 84),
            iso(-22, -7, 84),
          ])}
          fill="#d8e2e8"
          stroke="#102131"
          strokeWidth="1.3"
        />
        <IsoBox x={-44} y={-28} z={0} w={88} d={58} h={68} strokeWidth={1.6} shadowOffset={12} />

        {/* Chamfered top handle */}
        <path
          d={`M ${handleP1[0]} ${handleP1[1]} L ${handleP2[0]} ${handleP2[1]} L ${handleP3[0]} ${handleP3[1]} L ${handleP4[0]} ${handleP4[1]}`}
          fill="none"
          stroke="#102131"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${handleFrontP1[0]} ${handleFrontP1[1]} L ${handleFrontP2[0]} ${handleFrontP2[1]} L ${handleFrontP3[0]} ${handleFrontP3[1]} L ${handleFrontP4[0]} ${handleFrontP4[1]}`}
          fill="none"
          stroke="#e8f3f0"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${handleFrontP1[0]} ${handleFrontP1[1]} L ${handleFrontP2[0]} ${handleFrontP2[1]} L ${handleFrontP3[0]} ${handleFrontP3[1]} L ${handleFrontP4[0]} ${handleFrontP4[1]}`}
          fill="none"
          stroke="#102131"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Side cooling louvers (left face) */}
        <g stroke="#102131" strokeWidth="1.5" strokeLinecap="round" opacity="0.45">
          {louverLines.map(([p1, p2], idx) => (
            <line key={idx} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
          ))}
        </g>

        {/* Left DC output jack collar */}
        <circle
          cx={stationDcLeftPort[0]}
          cy={stationDcLeftPort[1]}
          r="5"
          fill="#0b7b69"
          stroke="#102131"
          strokeWidth="1.2"
        />
        <circle cx={stationDcLeftPort[0]} cy={stationDcLeftPort[1]} r="1.9" fill="#102131" />

        {/* Front-right control panel */}
        <polygon
          points={pts(stationRightPanel)}
          fill="#f4f6f8"
          stroke="#102131"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* LCD charge display */}
        <polygon
          points={pts(lcdFrame)}
          fill="#102131"
          stroke="#102131"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {chargeBars.map((bar, idx) => (
          <polygon
            key={idx}
            points={pts(bar)}
            fill={idx === 3 ? '#6fd4c2' : '#139c85'}
            className={`hero-charge-bar hero-charge-bar-${idx + 1}`}
          />
        ))}

        {/* Warm amber indicator LED */}
        <circle
          cx={stationAmberLed[0]}
          cy={stationAmberLed[1]}
          r="2.7"
          fill="#2eb8a0"
          className="hero-led-amber"
        />

        {/* AC outlet receptacle */}
        <polygon
          points={pts(acSocket)}
          fill="#e2e8ee"
          stroke="#102131"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <line
          x1={acSlot1[0][0]}
          y1={acSlot1[0][1]}
          x2={acSlot1[1][0]}
          y2={acSlot1[1][1]}
          stroke="#102131"
          strokeWidth="1.5"
        />
        <line
          x1={acSlot2[0][0]}
          y1={acSlot2[0][1]}
          x2={acSlot2[1][0]}
          y2={acSlot2[1][1]}
          stroke="#102131"
          strokeWidth="1.5"
        />
        <circle cx={acGround[0]} cy={acGround[1]} r="1.4" fill="#102131" />

        {/* DC barrel ports */}
        <circle cx={dcPort1[0]} cy={dcPort1[1]} r="3.4" fill="#0b7b69" stroke="#102131" strokeWidth="1" />
        <circle cx={dcPort1[0]} cy={dcPort1[1]} r="1.2" fill="#102131" />
        <circle cx={dcPort2[0]} cy={dcPort2[1]} r="3.4" fill="#0b7b69" stroke="#102131" strokeWidth="1" />
        <circle cx={dcPort2[0]} cy={dcPort2[1]} r="1.2" fill="#102131" />
      </g>

      {/* === FOREGROUND POWER CABLES (visibly plugged into station ports) === */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* DC cable: power station -> Wi-Fi router */}
        <path d={dcRouterCable} stroke="#102131" strokeWidth="6.5" opacity="0.92" />
        <path d={dcRouterCable} stroke="#0b7b69" strokeWidth="3.6" />
        <path
          d={dcRouterCable}
          stroke="#9fe6d8"
          strokeWidth="2.4"
          strokeDasharray="10 26"
          className="hero-flow-dc"
        />

        {/* AC cable: power station -> Laptop */}
        <path d={acLaptopCable} stroke="#102131" strokeWidth="6.5" opacity="0.92" />
        <path d={acLaptopCable} stroke="#162943" strokeWidth="3.8" />
        <path
          d={acLaptopCable}
          stroke="#2eb8a0"
          strokeWidth="2.5"
          strokeDasharray="12 28"
          className="hero-flow-ac"
        />

        {/* Plug collars */}
        <circle cx={stationDcLeftPort[0]} cy={stationDcLeftPort[1]} r="4.6" fill="#102131" />
        <circle cx={stationDcLeftPort[0]} cy={stationDcLeftPort[1]} r="2.2" fill="#2eb8a0" />
        <circle cx={routerDcPort[0]} cy={routerDcPort[1]} r="4" fill="#102131" />
        <circle cx={routerDcPort[0]} cy={routerDcPort[1]} r="1.9" fill="#2eb8a0" />
        <circle cx={stationAcPort[0]} cy={stationAcPort[1]} r="4.8" fill="#102131" />
        <circle cx={stationAcPort[0]} cy={stationAcPort[1]} r="2.3" fill="#139c85" />
      </g>

      {/* === OPEN LAPTOP (bottom-right) === */}
      <g>
        {/* Base deck */}
        <IsoBox
          x={118}
          y={-36}
          z={0}
          w={68}
          d={64}
          h={9}
          topFill="#ffffff"
          leftFill="#e0ecea"
          rightFill="#cfdbe2"
          shadowOffset={9}
        />
        {/* Keyboard lines & trackpad */}
        <g stroke="#102131" strokeWidth="1" opacity="0.28">
          {keyRows.map(([p1, p2], idx) => (
            <line key={idx} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
          ))}
        </g>
        <polygon
          points={pts(trackpad)}
          fill="none"
          stroke="#102131"
          strokeWidth="0.9"
          opacity="0.3"
        />

        {/* Power connector plug */}
        <circle cx={laptopPowerPort[0]} cy={laptopPowerPort[1]} r="3.8" fill="#0b7b69" stroke="#102131" strokeWidth="1" />

        {/* Display lid */}
        <polygon
          points={pts([lidBL, lidBR, lidTR, lidTL])}
          fill="#ffffff"
          stroke="#102131"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Screen inner bezel */}
        <polygon
          points={pts([scrBL, scrBR, scrTR, scrTL])}
          fill="#102131"
          stroke="#102131"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Clean glowing teal runtime wave inside laptop screen */}
        <polygon
          points={pts([
            iso(128, -40, 26),
            iso(176, -40, 26),
            iso(178, -51, 56),
            iso(130, -51, 56),
          ])}
          fill="#103c3a"
          opacity="0.55"
        />
        <line
          x1={iso(132, -49, 49)[0]}
          y1={iso(132, -49, 49)[1]}
          x2={iso(164, -49, 49)[0]}
          y2={iso(164, -49, 49)[1]}
          stroke="#6fd4c2"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1={iso(131, -46, 41)[0]}
          y1={iso(131, -46, 41)[1]}
          x2={iso(170, -46, 41)[0]}
          y2={iso(170, -46, 41)[1]}
          stroke="#2eb8a0"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.8"
        />
        <line
          x1={iso(130, -43, 33)[0]}
          y1={iso(130, -43, 33)[1]}
          x2={iso(156, -43, 33)[0]}
          y2={iso(156, -43, 33)[1]}
          stroke="#139c85"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      {/* === CLEAN BLUEPRINT LABELS (minimal monospace callouts) === */}
      <g
        fill="#455b72"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        letterSpacing="0.1em"
      >
        <text x={iso(-145, 22, 0)[0] - 42} y={iso(-145, 22, 0)[1] + 24}>
          WI-FI ROUTER
        </text>
        <text x={iso(-26, -152, 17)[0] - 18} y={iso(-26, -152, 17)[1] - 14}>
          FIBER ONT
        </text>
        <text x={iso(145, 30, 0)[0] - 14} y={iso(145, 30, 0)[1] + 20}>
          LAPTOP
        </text>
        <text x={stationDcLeftPort[0] - 46} y={stationDcLeftPort[1] + 44} fill="#086556">
          DC PATH
        </text>
        <text x={stationAcPort[0] + 22} y={stationAcPort[1] + 48} fill="#1b3047">
          AC PATH
        </text>
      </g>
    </svg>
  );
}
