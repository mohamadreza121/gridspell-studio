// Concept plans for the demo, drawn at ten SVG units per foot.
export const footprints = {
  addition: [25, 18],
  attic: [36, 25],
  bakery: [40, 20],
  basement: [30, 25]
} as const;

type Plan = keyof typeof footprints;

function Seat({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x="-9" y="-8" width="18" height="16" rx="3" />
      <path d="M-7 7V4H7V7" />
    </g>
  );
}

function Stairs({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0H100V36H0Z" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${10 + i * 10} 0v36`} />
      ))}
      <path d="M5 18H92l-10-6m10 6-10 6" stroke="#ff736c" strokeWidth="2.5" />
    </g>
  );
}

function Layout({ plan }: { plan: Plan }) {
  switch (plan) {
    case "addition":
      return (
        <>
          <path d="M0 0V180H43M119 180H250V0H222M29 0H0" strokeWidth="5" />
          <path d="M29 3H222M29-3H222M78-3V3M125-3V3M174-3V3M43 180V143A37 37 0 0 1 80 180A39 39 0 0 1 119 141V180" />
          <path d="M9 35H41V132H9ZM16 36V131M16 68H41M16 100H41M63 62H91V107H63Z" />
          <circle cx="110" cy="39" r="12" />
          <circle cx="110" cy="39" r="8" />
          <rect x="158" y="57" width="47" height="75" rx="4" />
          {[69, 95, 120].map((y) => (
            <g key={y}>
              <Seat x={151} y={y} angle={90} />
              <Seat x={212} y={y} angle={-90} />
            </g>
          ))}
          <Seat x={181} y={138} />
          <Seat x={181} y={51} angle={180} />
          <path
            d="M34 10H216M99 18H53l9-5m-9 5 9 5M150 18H196l-9-5m9 5-9 5"
            stroke="#ff736c"
            strokeWidth="2.6"
          />
        </>
      );
    case "attic":
      return (
        <>
          <path d="M0 0H360V250H0ZM244 0V137M244 174V250" strokeWidth="5" />
          <path d="M244 137h-37a37 37 0 0 0 37 37M12 65H86V172H12ZM34 65V172M12 72H30V110H12M12 123H30V162H12M100 72H157V162H100Z" />
          <path d="M0 125H360M0 35H360M0 215H360" strokeDasharray="8 4" opacity=".7" />
          <path d="M268 8H349V91H268ZM268 8L349 91M268 91L349 8M16 190H175V208H16ZM16 193H175" />
          <path
            d="M0 0H244V28H0ZM60 0V28M120 0V28M180 0V28M0 226H244M60 226V250M120 226V250M180 226V250"
            stroke="#ff736c"
            strokeWidth="2.5"
          />
          <Stairs x={252} y={170} />
        </>
      );
    case "bakery":
      return (
        <>
          <path d="M0 0H400V200H368M313 200H0ZM0 66H245M286 66H400" strokeWidth="5" />
          <path d="M245 66V25A41 41 0 0 1 286 66M313 200V145A55 55 0 0 1 368 200M7 6H221V30H7ZM19 10H46V26H19ZM50 10H77V26H50ZM309 5H391V42H309ZM350 5V42" />
          <path d="M10 172H200V193H10ZM11 174H200M80 172V193M140 172V193M20 115H267V139H20Z" />
          {[29, 63, 97, 131, 165].map((x) => (
            <Seat key={x} x={x} y={162} angle={180} />
          ))}
          <path
            d="M18 113H278V70M287 113H392M287 118H392"
            stroke="#ff736c"
            strokeWidth="3"
          />
          <path d="M25 119H140V134H25ZM63 119V134M102 119V134M221 119H244V134H221Z" />
        </>
      );
    case "basement":
      return (
        <>
          <path
            d="M0 0V250H300V0H245M184 0H103M42 0H0M182 250V202M182 166V139H300"
            strokeWidth="5"
          />
          <path d="M42-3H103M42 3H103M184-3H245M184 3H245M182 202H146A36 36 0 0 1 182 166M10 10H291V28H10ZM64 10V28M119 10V28M174 10V28M229 10V28M10 59H42V154H10ZM16 59V154M16 92H42M16 124H42M75 77H125V134H75ZM154 65H171V149H154Z" />
          <circle cx="99" cy="105" r="20" />
          <Stairs x={193} y={205} />
          <path d="M291 37V130H182M50 36H278" stroke="#ff736c" strokeWidth="3" />
        </>
      );
  }
}

export function ProjectPlan({ plan }: { plan: Plan }) {
  const [feet, depth] = footprints[plan];
  const w = feet * 10,
    h = depth * 10;
  return (
    <svg
      role="img"
      aria-label={`Concept floor plan, ${feet} by ${depth} feet`}
      viewBox={`-48 -46 ${w + 65} ${h + 59}`}
      stroke="currentColor"
      fill="none"
      strokeWidth="1.4"
      strokeLinejoin="round"
    >
      <g stroke="#8cd6ff">
        <path
          d={`M-10 -19H${w + 10} M0 -28V-5 M${w} -28V-5 M-19 -10V${h + 10} M-28 0H-5 M-28 ${h}H-5`}
        />
        <path
          strokeWidth="2.6"
          d={`M-5 -14l10-10M${w - 5} -14l10-10M-24 5l10-10M-24 ${h + 5}l10-10`}
        />
      </g>
      <g
        fontSize="18"
        fontFamily="monospace"
        fontWeight="600"
        textAnchor="middle"
        fill="white"
        stroke="none"
      >
        <text x={w / 2} y="-25">
          {feet}′
        </text>
        <text transform={`translate(-26 ${h / 2}) rotate(-90)`}>{depth}′</text>
      </g>
      <Layout plan={plan} />
    </svg>
  );
}
