export const dashboards = [
  {
    slug: "sales",
    previewHeight: 892,
    name: "Orbit",
    title: "Sales pipeline",
    group: "Sales",
    description:
      "Compare revenue trends, review the value of open deals and move an opportunity toward a win.",
    look: "Midnight violet",
    alt: "Orbit sales dashboard with a glowing revenue curve, pipeline breakdown and deal stages"
  },
  {
    slug: "field-service",
    previewHeight: 710,
    name: "Relay",
    title: "Field dispatch",
    group: "Operations",
    description: "Locate a service call on the map, check its priority and send an available crew.",
    look: "Signal orange",
    alt: "Relay dispatch board with a city map, work orders and crew assignments"
  },
  {
    slug: "bookings",
    previewHeight: 745,
    name: "Maison",
    title: "Studio bookings",
    group: "Planning",
    description: "Check the studio calendar, find an opening and book a session with a specialist.",
    look: "Rose editorial",
    alt: "Maison studio schedule with colour-coded sessions and daily availability"
  },
  {
    slug: "inventory",
    previewHeight: 686,
    name: "Depot",
    title: "Stock control",
    group: "Operations",
    description: "Scan a warehouse floor for low stock, inspect a bin and record incoming supplies.",
    look: "Forest & mint",
    alt: "Depot inventory workspace with a warehouse bin map and stock levels"
  },
  {
    slug: "orders",
    previewHeight: 816,
    name: "Tide",
    title: "Online orders",
    group: "Sales",
    description: "Compare sales channels, find orders waiting to ship and clear the fulfilment queue.",
    look: "Cobalt blue",
    alt: "Tide store dashboard with daily sales bars, channel mix and an order queue"
  },
  {
    slug: "projects",
    previewHeight: 715,
    name: "Phase",
    title: "Project delivery",
    group: "Planning",
    description: "Follow a launch across teams, check deadlines on the timeline and sign off tasks.",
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
