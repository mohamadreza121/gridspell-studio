import "server-only";

import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { guestClaimCookie, guestClaimHash } from "@/features/requests/guest-claim";
import { portalDestination } from "@/features/auth/destination";
import { createClient } from "@/lib/supabase/server";

export async function finishWorkspaceSignIn(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: User,
  destination: string
) {
  const roles = await supabase
    .from("app_user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roles.error) throw roles.error;
  if (roles.data) return "/admin";

  const [membership, invitation] = await Promise.all([
    supabase
      .from("organization_members")
      .select("organization_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("client_invitations")
      .select("id")
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString())
      .or(`auth_user_id.is.null,auth_user_id.eq.${user.id}`)
      .limit(1)
      .maybeSingle()
  ]);
  if (membership.error) throw membership.error;
  if (invitation.error) throw invitation.error;
  if (!membership.data) {
    if (invitation.data) return "/accept-invite";
    const workspace = await supabase.rpc("ensure_client_workspace");
    if (workspace.error) throw workspace.error;
  }

  const cookieStore = await cookies();
  const guestToken = cookieStore.get(guestClaimCookie)?.value;
  if (guestToken && /^[0-9a-f]{64}$/.test(guestToken)) {
    const claim = await supabase.rpc("claim_guest_requests", {
      p_claim_hash: guestClaimHash(guestToken)
    });
    if (claim.error) console.error("Could not attach guest requests:", claim.error.code);
  }

  return portalDestination(destination);
}
