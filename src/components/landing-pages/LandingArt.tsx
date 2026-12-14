import styles from "@/components/gallery/Gallery.module.css";

function Lines({ slug }: { slug: string }) {
  switch (slug) {
    case "event-launch":
      return (
        <>
          {Array.from({ length: 78 }, (_, i) => {
            const h = 8 + 68 * Math.pow(Math.cos(i * 0.26), 2) * (0.5 + 0.5 * Math.sin(i * 0.58));
            return (
              <path
                key={i}
                d={`M${-220 + i * 18} ${-54 - h}v${h * 2}`}
                strokeWidth="5"
                opacity={0.24 + h / 122}
              />
            );
          })}
          <path
            d="M-310 292h86l27-33 27 98 32-206 28 123 26-68 19 86H1170"
            stroke="var(--highlight)"
            strokeWidth="3"
          />
        </>
      );
    case "contractor-pro":
      return (
        <>
          <path d="M-250 32L130 -134 485 29M-144 -107V550M-224 -60H750M-98 34V-139M-144 -80H60M-69 -28V391H-230M960 -152V450H1200" />
          {Array.from({ length: 28 }, (_, i) => (
            <path key={i} d={`M-144 ${i * 19}h${i % 4 ? 13 : 32}`} />
          ))}
          <path d="M-127 218H1190M214 -178V660" strokeDasharray="9 12" />
        </>
      );
    case "saas-modern":
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${i * 28} ${i * 22})`}>
              <path d="M-280 368H-170V64L16 -122H488" opacity=".6" />
              <circle cx="-170" cy="64" r="5" fill="var(--highlight)" />
              <circle cx="488" cy="-122" r="7" />
            </g>
          ))}
          <path d="M800 -176V-64L1070 206V532H1240" strokeDasharray="6 9" />
        </>
      );
    case "restaurant-local":
      return (
        <>
          {[160, 177, 239, 250, 298].map((r) => (
            <circle key={r} cx="88" cy="155" r={r} />
          ))}
          {Array.from({ length: 56 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 6.43} 88 155)`} d="M88 -53v14" />
          ))}
          <path d="M910 -120 Q1150 178 980 560M1040 155 Q1070 0 1170 78 Q1170 145 1040 155Z" />
        </>
      );
    case "product-3d-launch":
      return (
        <g transform="rotate(-17 500 300)">
          {[320, 375, 440, 510, 584].map((r, i) => (
            <path
              key={i}
              d={`M500 ${300 - r}l${r * 1.32} ${r} -${r * 1.32} ${r} -${r * 1.32} -${r}Z`}
              strokeWidth={i === 2 ? 4 : 1.5}
            />
          ))}
        </g>
      );
    case "luxury-real-estate":
      return (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              transform={`translate(${i * 18} ${i * 15})`}
              d="M-195 490V74L185 -140 530 -40V272M185 -140v450M680 9L905 -90 1120 110V459"
              opacity={1 - i * 0.15}
            />
          ))}
        </>
      );
    case "dental-trust":
      return (
        <>
          {[
            [24, 148, 220],
            [360, -20, 88],
            [850, 62, 148],
            [1010, 410, 100]
          ].map(([x, y, r]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r={r} fill="currentColor" fillOpacity=".05" />
              <circle r={r * 0.87} strokeDasharray="3 8" />
            </g>
          ))}
          <path d="M-155 234h74m-37 -37v74M124 -65h52m-26 -26v52" strokeWidth="11" strokeLinecap="round" />
        </>
      );
    case "fitness-coach":
      return (
        <g transform="skewX(-26)">
          {Array.from({ length: 21 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 60 - 160} -180v864`}
              strokeWidth={i % 5 === 0 ? 19 : 2}
              opacity={i % 3 === 0 ? 0.85 : 0.28}
            />
          ))}
        </g>
      );
    case "law-firm-classic":
      return (
        <>
          <path d="M-238 -47L410 -153 1080 -47H-238ZM-200 -32H1164" />
          {[-155, -10, 135, 280, 425, 570, 715, 860, 1005].map((x) => (
            <path
              key={x}
              transform={`translate(${x} -30)`}
              d="M0 0H93V22H0ZM11 22V640M82 22V640M26 32V622M46 32V622M66 32V622"
            />
          ))}
        </>
      );
    case "beauty-booking":
      return (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <ellipse
              key={i}
              transform={`rotate(${i * 22.5} 122 155)`}
              cx="122"
              cy="10"
              rx="95"
              ry="168"
              opacity=".56"
            />
          ))}
          <circle cx="950" cy="321" r="196" />
          <circle cx="950" cy="321" r="220" />
        </>
      );
    case "creator-brand":
      return (
        <>
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 9} 80 96)`}
              d="M80 -202v119"
              strokeWidth={i % 2 ? 2 : 7}
            />
          ))}
          <circle cx="80" cy="96" r="156" />
          <path d="M610 -153L1180 4 940 682M694 -94L1150 47 965 620" />
        </>
      );
    case "ecommerce-drop":
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${i * 43} ${i * 12})`}
              d="M174 -248L-214 239H-51L-270 620 570 -150"
              opacity={0.92 - i * 0.1}
            />
          ))}
          <path d="M1170 -50L1003 278H1113L897 710" strokeWidth="10" stroke="var(--highlight)" />
        </>
      );
  }
}

export function LandingArt({ slug }: { slug: string }) {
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
      <Lines slug={slug} />
    </svg>
  );
}
