import type { Dashboard } from "@/config/dashboards";
import styles from "@/components/gallery/Gallery.module.css";

function Beacon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none" fill="currentColor">
      <circle r="17" opacity=".14" />
      <circle r="8" opacity=".35" />
      <circle r="4" fill="white" />
    </g>
  );
}

function Artwork({ slug }: { slug: Dashboard["slug"] }) {
  switch (slug) {
    case "sales":
      return (
        <g transform="rotate(-21 485 295)">
          {[540, 605, 680, 790].map((radius, i) => (
            <ellipse
              key={radius}
              cx="485"
              cy="295"
              rx={radius}
              ry={275 + i * 31}
              strokeDasharray={i === 2 ? "3 10" : undefined}
              opacity={i === 1 ? 0.8 : 0.4}
            />
          ))}
          <Beacon x={-120} y={295} />
          <Beacon x={485} y={-42} />
          <Beacon x={1090} y={295} />
        </g>
      );
    case "field-service":
      return (
        <>
          <g transform="rotate(-26 500 300)" opacity=".23">
            {Array.from({ length: 18 }, (_, i) => (
              <path key={i} d={`M${i * 95 - 310} -700v2100 M-430 ${i * 85 - 420}h2000`} />
            ))}
          </g>
          <path d="M-320 525L-110 423V245L-42 211V34L166 -67H530L810 -203" strokeWidth="2.5" />
          <path
            d="M-320 525L-110 423V245L-42 211V34L166 -67H530L810 -203"
            stroke="white"
            strokeDasharray="6 24"
            className={styles.flow}
          />
          <path d="M632 703L1060 492V281L1250 188" strokeWidth="2" />
          <Beacon x={-110} y={245} />
          <Beacon x={166} y={-67} />
          <Beacon x={1060} y={492} />
        </>
      );
    case "bookings":
      return (
        <g strokeWidth="1.2">
          {Array.from({ length: 16 }, (_, i) => (
            <ellipse
              key={i}
              cx="245"
              cy="225"
              rx="420"
              ry="172"
              transform={`rotate(${i * 4 - 72} 245 225)`}
              opacity={0.22 + i * 0.023}
            />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse
              key={i}
              cx="820"
              cy="420"
              rx="350"
              ry="136"
              transform={`rotate(${i * 5 + 24} 820 420)`}
              opacity=".36"
            />
          ))}
        </g>
      );
    case "inventory":
      return (
        <>
          {[
            [0, 80],
            [142, -2],
            [284, -84],
            [1000, 448]
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M0 -82L142 0 0 82 -142 0Z" fill="currentColor" fillOpacity=".12" />
              <path d="M-142 0V164L0 246 142 164V0M0 82V246" />
              <path
                d="M-142 82L0 164 142 82M-71 41V205M71 41V205M-71 -41L71 41M71 -41L-71 41"
                opacity=".48"
              />
            </g>
          ))}
          <Beacon x={-142} y={244} />
          <Beacon x={142} y={-84} />
        </>
      );
    case "orders":
      return (
        <>
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              opacity={0.22 + 0.32 * Math.sin((i / 24) * Math.PI)}
              d={`M-340 ${60 + i * 20} C-110 ${-60 + i * 29} 60 ${165 + i * 4} 280 ${-16 + i * 8} S750 ${-205 + i * 18} 1280 ${95 - i * 11}`}
            />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              opacity=".35"
              d={`M490 ${670 + i * 10}C730 ${398 + i * 14} 1010 ${875 - i * 8} 1240 ${240 + i * 15}`}
            />
          ))}
        </>
      );
    case "projects":
      return (
        <g strokeLinecap="round">
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d={`M${i * 82 - 205} -174v904`} strokeDasharray="3 10" opacity=".38" />
          ))}
          <path d="M-296 289H-123V129H-41V-30H123V-90H451" opacity=".7" />
          <path d="M-205 289H-123M-123 129H-41M-41 -30H123M123 -90H451" strokeWidth="10" />
          <path d="M861 608H1048V493H1189" stroke="var(--highlight)" strokeWidth="8" />
          <Beacon x={-123} y={129} />
          <Beacon x={123} y={-90} />
        </g>
      );
  }
}

// The preview occupies 0…1000 by 0…600. Leave room for the artwork around all four edges.
export function DashboardArt({ slug }: { slug: Dashboard["slug"] }) {
  return (
    <svg
      key={slug}
      className={styles.art}
      viewBox="-330 -240 1660 1080"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <Artwork slug={slug} />
    </svg>
  );
}
