export function DashboardLoading({ studio = false }: { studio?: boolean }) {
  return (
    <div role="status" className="max-w-6xl">
      <span className="sr-only">{studio ? "Loading studio page" : "Loading workspace page"}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-8 w-40 rounded-lg bg-[#25283a]" />
        <div className="mt-3 h-3 w-56 max-w-full rounded-full bg-[#202335]" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[0, 1].map((item) => (
            <div key={item} className="rounded-2xl border border-[#282c3f] bg-[#151824] p-5">
              <div className="h-5 w-1/3 rounded-md bg-[#2b2e40]" />
              <div className="mt-5 h-3 w-2/3 rounded-full bg-[#242739]" />
              <div className="mt-3 h-3 w-1/2 rounded-full bg-[#242739]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
