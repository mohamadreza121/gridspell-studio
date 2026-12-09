"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requirePortalUser, requireStaff } from "@/lib/supabase/auth";

const uuid = z.uuid();

function requestPath(
  prefix: "/admin/leads" | "/portal/requests",
  id: string,
  state: Record<string, string>
) {
  return `${prefix}/${id}?${new URLSearchParams(state)}`;
}

export async function replyToWorkspaceRequest(formData: FormData) {
  const studio = formData.get("view") === "studio";
  await (studio ? requireStaff(["owner", "admin"]) : requirePortalUser());

  const prefix = studio ? "/admin/leads" : "/portal/requests";
  const id = uuid.safeParse(formData.get("requestId"));
  if (!id.success) redirect(prefix);

  const body = z.string().trim().min(1).max(4000).safeParse(formData.get("body"));
  if (!body.success) {
    redirect(
      requestPath(prefix, id.data, {
        error: "Enter a reply between 1 and 4,000 characters."
      }) + "#conversation"
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("post_workspace_request_reply", {
    p_request_id: id.data,
    p_body: body.data
  });

  if (error)
    redirect(
      requestPath(prefix, id.data, {
        error: "Your reply could not be sent. Try again."
      }) + "#conversation"
    );
  revalidatePath("/portal");
  revalidatePath("/admin");
  redirect(requestPath(prefix, id.data, { sent: "1" }) + "#conversation");
}

export async function convertWorkspaceRequest(formData: FormData) {
  await requireStaff(["owner", "admin"]);
  const id = uuid.safeParse(formData.get("requestId"));
  if (!id.success) redirect("/admin/leads");

  const name = z.string().trim().min(2).max(160).safeParse(formData.get("projectName"));
  if (!name.success)
    redirect(requestPath("/admin/leads", id.data, { error: "Enter a project name." }));

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("convert_workspace_request", {
    p_request_id: id.data,
    p_project_name: name.data
  });
  if (error || typeof data !== "string") {
    redirect(
      requestPath("/admin/leads", id.data, {
        error: "The project could not be created. Try again."
      })
    );
  }

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/projects");
  revalidatePath("/portal");
  redirect(`/admin/projects/${data}?message=Project+created+from+the+request.`);
}

export async function decideWorkspaceProposal(formData: FormData) {
  await requirePortalUser();
  const id = uuid.safeParse(formData.get("proposalId"));
  if (!id.success) redirect("/portal/proposals");

  const path = `/portal/proposals/${id.data}`;
  const decision = z.enum(["accept", "decline"]).safeParse(formData.get("decision"));
  const revision = z.iso.datetime({ offset: true }).safeParse(formData.get("revision"));
  if (!decision.success || !revision.success)
    redirect(`${path}?error=Review+the+proposal+and+try+again.`);

  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_workspace_proposal", {
    p_proposal_id: id.data,
    p_accept: decision.data === "accept",
    p_revision: revision.data
  });
  if (error) {
    const message =
      error.code === "22023"
        ? error.message
        : "This account could not make a decision on the proposal.";
    redirect(`${path}?${new URLSearchParams({ error: message })}`);
  }

  revalidatePath("/admin");
  revalidatePath("/portal");
  redirect(`${path}?saved=1`);
}
