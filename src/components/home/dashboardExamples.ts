type ExampleRow = {
  name: string;
  detail: string;
  value: string;
  status: string;
  attention?: boolean;
};

type DashboardExample = {
  id: "field-service" | "sales" | "inventory";
  label: string;
  title: string;
  description: string;
  metrics: readonly { label: string; value: string }[];
  chart: {
    title: string;
    type: "bars" | "distribution";
    points: readonly { label: string; value: number }[];
  };
  queue: string;
  focusLabel: string;
  column: string;
  rows: readonly ExampleRow[];
};

export const dashboardExamples: readonly DashboardExample[] = [
  {
    id: "field-service",
    label: "Field service",
    title: "Service operations",
    description: "See incoming work orders, track who’s on site, and find jobs that still need a crew.",
    metrics: [
      { label: "Open work orders", value: "18" },
      { label: "Awaiting assignment", value: "4" },
      { label: "Closed this week", value: "36" }
    ],
    chart: {
      title: "Work orders closed this week",
      type: "bars",
      points: [
        { label: "Mon", value: 5 },
        { label: "Tue", value: 7 },
        { label: "Wed", value: 6 },
        { label: "Thu", value: 9 },
        { label: "Fri", value: 9 }
      ]
    },
    queue: "Recent work orders",
    focusLabel: "Unassigned",
    column: "Crew",
    rows: [
      { name: "Replace storefront reader", detail: "WO-1048 · West End", value: "Unassigned", status: "Needs dispatch", attention: true },
      { name: "Inspect rooftop unit", detail: "WO-1047 · Midtown", value: "Crew 02", status: "On site" },
      { name: "Repair loading bay door", detail: "WO-1046 · East End", value: "Crew 01", status: "Scheduled" },
      { name: "Restore lobby lighting", detail: "WO-1045 · Downtown", value: "Unassigned", status: "Needs dispatch", attention: true }
    ]
  },
  {
    id: "sales",
    label: "Sales & CRM",
    title: "Sales pipeline",
    description: "Follow leads from inquiry to proposal and see which opportunities need a follow-up.",
    metrics: [
      { label: "Open opportunities", value: "16" },
      { label: "Pipeline value (CAD)", value: "$86,400" },
      { label: "Follow-ups due today", value: "3" }
    ],
    chart: {
      title: "Open opportunities by stage",
      type: "distribution",
      points: [
        { label: "New inquiry", value: 4 },
        { label: "Qualified", value: 6 },
        { label: "Proposal sent", value: 6 }
      ]
    },
    queue: "Recent opportunities",
    focusLabel: "Follow up",
    column: "Value (CAD)",
    rows: [
      { name: "Meridian Clinic", detail: "Proposal sent", value: "$12,400", status: "Follow-up due", attention: true },
      { name: "Harbour Supply", detail: "Qualified", value: "$8,600", status: "Discovery booked" },
      { name: "Bramble Foods", detail: "Proposal sent", value: "$18,000", status: "Awaiting reply" },
      { name: "Foundry Works", detail: "Qualified", value: "$5,400", status: "Follow-up due", attention: true }
    ]
  },
  {
    id: "inventory",
    label: "Inventory & assets",
    title: "Stock & equipment",
    description: "Check stock across locations, see what’s running low, and prioritize replenishment.",
    metrics: [
      { label: "Items tracked", value: "248" },
      { label: "Below minimum", value: "12" },
      { label: "Stock locations", value: "3" }
    ],
    chart: {
      title: "Tracked items by location",
      type: "distribution",
      points: [
        { label: "Main warehouse", value: 152 },
        { label: "Service hub", value: 65 },
        { label: "Showroom", value: 31 }
      ]
    },
    queue: "Recently updated stock",
    focusLabel: "Low stock",
    column: "On hand",
    rows: [
      { name: "Access reader kits", detail: "SK-204 · Service hub", value: "4 units", status: "Below minimum", attention: true },
      { name: "Network switches", detail: "SK-111 · Main warehouse", value: "18 units", status: "In stock" },
      { name: "Door sensor packs", detail: "SK-155 · Showroom", value: "2 units", status: "Below minimum", attention: true },
      { name: "Mounting brackets", detail: "SK-308 · Main warehouse", value: "42 units", status: "In stock" }
    ]
  }
];
