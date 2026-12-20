export const dashboards = [
  {
    slug: "sales",
    previewHeight: 1138,
    name: "Orbit",
    title: "Sales pipeline",
    group: "Sales",
    description:
      "Assign follow-ups, forecast revenue and see how winning a deal changes the pipeline.",
    look: "Midnight violet",
    alt: "Orbit sales dashboard with a glowing revenue curve, pipeline breakdown and deal stages"
  },
  {
    slug: "field-service",
    previewHeight: 1105,
    name: "Relay",
    title: "Field dispatch",
    group: "Operations",
    description:
      "Compare arrival times, dispatch an available crew and track a service call through completion.",
    look: "Signal orange",
    alt: "Relay dispatch board with a city map, work orders and crew assignments"
  },
  {
    slug: "bookings",
    previewHeight: 934,
    name: "Maison",
    title: "Studio bookings",
    group: "Planning",
    description:
      "Fill openings from a waitlist, reschedule visits and see how much the studio has collected.",
    look: "Rose editorial",
    alt: "Maison studio schedule with colour-coded sessions and daily availability"
  },
  {
    slug: "inventory",
    previewHeight: 799,
    name: "Depot",
    title: "Stock control",
    group: "Operations",
    description:
      "Reorder low stock, receive partial deliveries and check the value of each bin.",
    look: "Forest & mint",
    alt: "Depot inventory workspace with a warehouse bin map and stock levels"
  },
  {
    slug: "orders",
    previewHeight: 1040,
    name: "Tide",
    title: "Online orders",
    group: "Sales",
    description:
      "Resolve an address hold, pack orders and see the value of shipments still in the queue.",
    look: "Cobalt blue",
    alt: "Tide store dashboard with daily sales bars, channel mix and an order queue"
  },
  {
    slug: "projects",
    previewHeight: 1084,
    name: "Phase",
    title: "Project delivery",
    group: "Planning",
    description:
      "Spot overdue tasks, clear blockers and see how new deadlines change the launch timeline.",
    look: "Graphite & lime",
    alt: "Phase project timeline with team assignments and a launch checklist"
  }
] as const;

export type Dashboard = (typeof dashboards)[number];

export function dashboardBrief(dashboard?: Dashboard) {
  const params = new URLSearchParams({
    source: "dashboard-gallery",
    projectType: "Client portal or dashboard"
  });
  if (dashboard) params.set("design", `${dashboard.name} — ${dashboard.title}`);
  return `/start-project?${params}`;
}
