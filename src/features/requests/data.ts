import "server-only";

import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requirePortalUser, requireStaff } from "@/lib/supabase/auth";
import { guestClaimCookie, guestClaimHash } from "./guest-claim";
import type {
  RequestMessage,
  RequestScope,
  WorkspaceProposal,
  WorkspaceRequest
} from "./model";

const uuid = z.uuid();
const proposalFields =
  "id, lead_id, organization_id, title, status, subtotal, tax, total, currency, expires_at, accepted_at, updated_at";

function checkError(error: { message: string } | null, label: string) {
  if (error) throw new Error(`${label}: ${error.message}`);
}

export async function getWorkspaceRequests({
  studio = false,
  scope = "all",
  limit = 8,
  offset = 0
}: { studio?: boolean; scope?: RequestScope; limit?: number; offset?: number } = {}) {
  const viewer = await (studio ? requireStaff(["owner", "admin"]) : requirePortalUser());
  const supabase = await createClient();

  if (!studio && !viewer.staffRole) {
    const token = (await cookies()).get(guestClaimCookie)?.value;
    if (token && /^[0-9a-f]{64}$/.test(token)) {
      const { error } = await supabase.rpc("claim_guest_requests", {
        p_claim_hash: guestClaimHash(token)
      });
      if (error) console.error("Could not attach guest requests:", error.code);
    }
  }

  const { data, error } = await supabase.rpc("workspace_requests", {
    p_limit: limit,
    p_scope: scope,
    p_offset: offset
  });
  checkError(error, "Could not load requests");
  return (data ?? []) as WorkspaceRequest[];
}

export async function getWorkspaceRequest(id: string, studio: boolean) {
  if (!uuid.safeParse(id).success) notFound();
  const viewer = await (studio ? requireStaff(["owner", "admin"]) : requirePortalUser());
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("workspace_requests", {
    p_request_id: id,
    p_limit: 1
  });
  checkError(error, "Could not load the request");
  const request = (data as WorkspaceRequest[] | null)?.[0];
  if (!request) notFound();

  const [thread, proposals] = await Promise.all([
    supabase.rpc("workspace_request_thread", { p_request_id: id }),
    supabase
      .from("proposals")
      .select(proposalFields)
      .eq("lead_id", id)
      .eq("organization_id", request.organization_id)
      .order("updated_at", { ascending: false })
  ]);
  checkError(thread.error, "Could not load the conversation");
  checkError(proposals.error, "Could not load proposals");

  return {
    request,
    messages: (thread.data ?? []) as RequestMessage[],
    proposals: (studio
      ? (proposals.data ?? [])
      : (proposals.data ?? []).filter(
          (proposal) => proposal.status !== "draft"
        )) as WorkspaceProposal[],
    viewer,
    canReply:
      studio ||
      viewer.organizationMemberships.some(
        (membership) =>
          membership.organizationId === request.organization_id &&
          membership.role === "client"
      )
  };
}

export async function getWorkspaceProposals() {
  const viewer = await requirePortalUser();
  if (!viewer.organizationMemberships.length) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proposals")
    .select(proposalFields)
    .in(
      "organization_id",
      viewer.organizationMemberships.map((membership) => membership.organizationId)
    )
    .neq("status", "draft")
    .order("updated_at", { ascending: false });

  checkError(error, "Could not load proposals");
  return (data ?? []) as WorkspaceProposal[];
}

export async function getWorkspaceProposal(id: string) {
  if (!uuid.safeParse(id).success) notFound();
  const viewer = await requirePortalUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("proposals")
    .select(proposalFields)
    .eq("id", id)
    .neq("status", "draft")
    .maybeSingle();
  checkError(error, "Could not load the proposal");
  if (
    !data ||
    !viewer.organizationMemberships.some(
      (membership) => membership.organizationId === data.organization_id
    )
  )
    notFound();

  const { data: items, error: itemError } = await supabase
    .from("proposal_items")
    .select("id, title, description, quantity, unit_price, optional, selected")
    .eq("proposal_id", id)
    .order("position")
    .order("id");
  checkError(itemError, "Could not load the proposal scope");

  return {
    proposal: data as WorkspaceProposal,
    items: items ?? [],
    canDecide: viewer.organizationMemberships.some(
      (membership) =>
        membership.organizationId === data.organization_id && membership.role === "client"
    )
  };
}
