import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  staffRoles,
  type ClientRole,
  type StaffRole,
  type ViewerContext,
  type WorkspaceOrganization
} from "@/types/auth";

const membershipColumns = "organization_id, role, organization:organizations(id, name, slug, website)";

type OrganizationMembershipRow = {
  organization_id: string;
  role: string;
  organization: WorkspaceOrganization | null;
};

function mapMembership(row: OrganizationMembershipRow) {
  return {
    organizationId: row.organization_id,
    role: row.role as ClientRole,
    organization: row.organization
  };
}

export const getCurrentUser = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) return null;
  const supabase = await createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error) return null;
  return user;
});

export const getViewerContext = cache(async (): Promise<ViewerContext | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const [{ data: profile }, { data: staffMembership }, { data: organizationMemberships }] =
    await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
      supabase.from("app_user_roles").select("role").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("organization_members")
        .select(membershipColumns)
        .eq("user_id", user.id)
    ]);

  return {
    userId: user.id,
    email: user.email ?? null,
    fullName: profile?.full_name ?? null,
    staffRole: (staffMembership?.role as StaffRole | undefined) ?? null,
    organizationMemberships: ((organizationMemberships ?? []) as unknown as OrganizationMembershipRow[]).map(mapMembership)
  };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireStaff(allowedRoles: readonly StaffRole[] = staffRoles) {
  const viewer = await getViewerContext();

  if (!viewer) redirect("/login");
  if (!viewer.staffRole || !allowedRoles.includes(viewer.staffRole)) {
    redirect("/portal?error=You%20do%20not%20have%20staff%20access");
  }

  return viewer;
}

export const requirePortalUser = cache(async () => {
  const viewer = await getViewerContext();
  if (!viewer) redirect("/login");

  if (viewer.staffRole || viewer.organizationMemberships.length > 0) {
    return viewer;
  }

  const supabase = await createClient();
  const { data: workspaceId, error } = await supabase.rpc("ensure_client_workspace");

  if (error || !workspaceId) {
    throw new Error(`Unable to open the workspace: ${error?.message ?? "No membership returned"}`);
  }

  const { data: membership, error: membershipError } = await supabase.from("organization_members")
    .select(membershipColumns).eq("user_id", viewer.userId)
    .eq("organization_id", workspaceId).maybeSingle();
  if (membershipError || !membership) throw new Error("Unable to read workspace membership.");

  return {
    ...viewer,
    organizationMemberships: [mapMembership(membership as unknown as OrganizationMembershipRow)]
  };
});
