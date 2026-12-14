export const marketingNavigation = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Dashboards", href: "/dashboards" },
  { label: "Process", href: "/process" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" }
] as const;
export const clientNavigation = [
  { label: "Home", href: "/portal" },
  { label: "Projects", href: "/portal/projects" },
  { label: "To do", href: "/portal/tasks", aliases: ["/portal/approvals", "/portal/proposals"] },
  { label: "Messages", href: "/portal/messages" },
  { label: "Requests", href: "/portal/requests", group: "More" },
  { label: "Files", href: "/portal/files", group: "More" },
  { label: "Billing", href: "/portal/billing", group: "More" },
  { label: "Help", href: "/portal/support", group: "More" }
] as const;

export const adminNavigation = [
  { label: "Dashboard", href: "/admin" },
  { label: "Leads & requests", href: "/admin/leads", group: "Sales" },
  { label: "Clients", href: "/admin/clients", group: "Sales" },
  { label: "Proposals", href: "/admin/proposals", group: "Sales" },
  { label: "Invoices", href: "/admin/invoices", group: "Sales" },
  { label: "Projects", href: "/admin/projects", group: "Delivery" },
  { label: "Communications", href: "/admin/communications", group: "Delivery" },
  { label: "Files", href: "/admin/files", group: "Delivery" },
  { label: "Activity", href: "/admin/activity", group: "Studio" },
  { label: "Content", href: "/admin/content", group: "Studio" },
  { label: "Settings", href: "/admin/settings", group: "Studio" }
] as const;
