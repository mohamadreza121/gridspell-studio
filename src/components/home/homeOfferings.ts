import { Blocks, LayoutDashboard, PanelTop, Workflow } from "lucide-react";

export const homeOfferings = [
  {
    id: "websites",
    label: "Websites",
    title: "Give customers a clear reason to choose you.",
    description: "Business websites, redesigns, and landing pages built around your services and the action you want customers to take.",
    href: "/services/business-websites",
    linkLabel: "Explore websites",
    icon: PanelTop
  },
  {
    id: "portals",
    label: "Portals",
    title: "Give clients one place to work with you.",
    description: "Custom client portals with secure sign-in, project updates, approvals, and conversations.",
    href: "/services/client-portals",
    linkLabel: "Explore client portals",
    icon: LayoutDashboard
  },
  {
    id: "automation",
    label: "Automation",
    title: "Move work forward without re-entering it.",
    description: "Connect forms, bookings, notifications, and the tools you already use so each submission has a clear next step.",
    href: "/start-project",
    linkLabel: "Discuss an automation",
    icon: Workflow
  },
  {
    id: "systems",
    label: "Digital systems",
    title: "Build software around your workflow.",
    description: "Custom web apps for bookings, reporting, or internal tools, with shared data and access controls.",
    href: "/services/full-stack-apps",
    linkLabel: "Explore custom web apps",
    icon: Blocks
  }
] as const;
