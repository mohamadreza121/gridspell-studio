import { Gallery } from "@/components/dashboards/Gallery";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Dashboard Gallery — Interactive Business Demos",
  description:
    "Try six custom business dashboards for sales, dispatch, studio bookings, inventory, commerce and project delivery. Choose a starting point for your own build.",
  path: "/dashboards"
});

export default function DashboardsPage() {
  return <Gallery />;
}
