export const dashboards = [
  {
    slug: "sales",
    previewHeight: 1320,
    name: "Orbit",
    title: "Sales pipeline",
    group: "Sales",
    description:
      "Model win rates, close a deal and see how much more revenue you need to hit your goal.",
    look: "Midnight violet",
    alt: "Orbit sales dashboard with a glowing revenue curve, pipeline breakdown and deal stages"
  },
  {
    slug: "field-service",
    previewHeight: 1130,
    name: "Relay",
    title: "Field dispatch",
    group: "Operations",
    description:
      "Dispatch a crew and advance the shift to spot late arrivals and track jobs on the map.",
    look: "Signal orange",
    alt: "Relay dispatch board with a city map, work orders and crew assignments"
  },
  {
    slug: "bookings",
    previewHeight: 1032,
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
    previewHeight: 861,
    name: "Depot",
    title: "Stock control",
    group: "Operations",
    description:
      "Forecast supply needs, compare supplier costs and receive partial deliveries.",
    look: "Forest & mint",
    alt: "Depot inventory workspace with a warehouse bin map and stock levels"
  },
  {
    slug: "orders",
    previewHeight: 1018,
    name: "Tide",
    title: "Online orders",
    group: "Sales",
    description:
      "Explore sales by day, release a shipping hold and track the value of orders waiting to ship.",
    look: "Cobalt blue",
    alt: "Tide store dashboard with daily sales bars, channel mix and an order queue"
  },
  {
    slug: "projects",
    previewHeight: 1263,
    name: "Phase",
    title: "Project delivery",
    group: "Planning",
    description: "Compare workloads, reassign tasks and resolve blockers before launch.",
    look: "Graphite & lime",
    alt: "Phase project timeline with team assignments and a launch checklist"
  }
] as const;

export type Dashboard = (typeof dashboards)[number];

export const dashboardProjectType = "Client portal or dashboard";

export const dashboardFeatures = {
  sales: ["Deal pipeline", "Revenue forecasts", "Sales targets", "Follow-up reminders"],
  "field-service": [
    "Dispatch map",
    "Crew assignments",
    "Arrival estimates",
    "Deadline alerts"
  ],
  bookings: ["Team calendar", "Waitlist", "Rescheduling", "Payment tracking"],
  inventory: [
    "Stock levels",
    "Low stock alerts",
    "Purchase planning",
    "Delivery tracking"
  ],
  orders: [
    "Order management",
    "Channel reports",
    "Shipping holds",
    "Fulfilment tracking"
  ],
  projects: ["Project timeline", "Team workload", "Task assignments", "Blocker tracking"]
} satisfies Record<Dashboard["slug"], string[]>;

export function dashboardLabel(entry: Dashboard) {
  return `${entry.name} — ${entry.title}`;
}

export function dashboardTitle(entry: Dashboard) {
  return `Dashboard · ${dashboardLabel(entry)}`;
}

// Older briefs stored the choice only in the imported additions.
export function briefDashboard(projectType: string, details: string) {
  return dashboards.find(
    (entry) =>
      projectType === dashboardTitle(entry) ||
      (projectType === dashboardProjectType &&
        details.includes(`Design reference: ${dashboardLabel(entry)}`))
  );
}

export function dashboardBrief(dashboard?: Dashboard) {
  const params = new URLSearchParams({
    source: "dashboard-gallery",
    projectType: dashboardProjectType
  });
  if (dashboard) {
    params.set("dashboard", dashboard.slug);
    params.set("design", dashboardLabel(dashboard));
  }
  return `/start-project?${params}`;
}
