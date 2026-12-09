const weekLabel = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  day: "numeric",
  timeZone: "UTC"
});

export function ActivityChart({ points }: { points: { week: string; total: number }[] }) {
  const total = points.reduce((sum, point) => sum + point.total, 0);
  const max = Math.max(4, ...points.map((point) => point.total));
  const axis = Math.ceil(max / 4) * 4;

  return (
    <figure className="mt-4">
      <figcaption className="flex flex-wrap items-baseline gap-x-2">
        <strong className="font-display text-3xl font-semibold tracking-tight tabular-nums">
          {total}
        </strong>
        <span className="text-sm text-[#a4aac0]">
          {total === 1 ? "inquiry" : "inquiries"} in the last {points.length} weeks
        </span>
      </figcaption>
      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5">
        <div
          aria-hidden="true"
          className="relative h-36 w-7 text-right text-[.62rem] text-[#a4aac0]"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${index * 25}%` }}
            >
              {axis - (axis / 4) * index}
            </span>
          ))}
        </div>
        <div className="relative grid min-w-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-36"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className="absolute inset-x-0 border-t border-[#2b3043]"
                style={{ top: `${index * 25}%` }}
              />
            ))}
          </div>
          <ol className="relative z-1 grid min-w-0 grid-cols-8 gap-1 text-center sm:gap-2">
            {points.map((point, index) => {
              const date = weekLabel.format(new Date(point.week));
              return (
                <li key={point.week} className="min-w-0">
                  <span className="sr-only">
                    Week of {date}, {point.total}{" "}
                    {point.total === 1 ? "inquiry" : "inquiries"}
                  </span>
                  <div
                    aria-hidden="true"
                    className="relative flex h-36 items-end justify-center"
                  >
                    <span
                      className="grid w-[70%] max-w-11 place-items-start rounded-t-md bg-linear-to-t from-[#6654ad] to-[#b9a7ff]"
                      style={{
                        height: `${point.total ? (point.total / axis) * 100 : 0}%`
                      }}
                    />
                    {point.total ? (
                      <span
                        className="absolute pb-1 text-[.62rem] font-semibold text-[#e7deff]"
                        style={{ bottom: `${(point.total / axis) * 100}%` }}
                      >
                        {point.total}
                      </span>
                    ) : null}
                  </div>
                  <span
                    aria-hidden="true"
                    className={`mt-2 block text-[.62rem] leading-4 text-[#a4aac0] ${index % 2 === 1 ? "invisible sm:visible" : ""}`}
                  >
                    {date}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </figure>
  );
}
