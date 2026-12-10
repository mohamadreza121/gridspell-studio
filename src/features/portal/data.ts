import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import { requirePortalUser } from "@/lib/supabase/auth";
import { getWorkspaceRequests } from "@/features/requests/data";
import type { ViewerContext, WorkspaceOrganization } from "@/types/auth";

export type PortalProject = {
  id: string;
  organization_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  progress: number;
  budget: number | null;
  start_date: string | null;
  target_launch_date: string | null;
  updated_at: string;
};

export type PortalContext = {
  viewer: ViewerContext;
  organizations: WorkspaceOrganization[];
  workspaceLabel: string | null;
  initials: string;
};

function makeInitials(fullName: string | null, email: string | null) {
  const source = fullName?.trim() || email?.split("@")[0] || "GS";
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words.at(-1)?.[0] ?? ""}`.toUpperCase();
}

function throwQueryError(error: { message: string } | null, label: string) {
  if (error) throw new Error(`${label}: ${error.message}`);
}

export const getPortalContext = cache(async (): Promise<PortalContext> => {
  const viewer = await requirePortalUser();
  const organizations = viewer.organizationMemberships
    .flatMap(({ organization }) => organization ? [organization] : [])
    .sort((left, right) => left.name.localeCompare(right.name));

  return {
    viewer,
    organizations,
    workspaceLabel: organizations.length > 1
      ? `${organizations.length} workspaces`
      : organizations[0]?.name ?? (viewer.staffRole ? "GridSpell operations" : null),
    initials: makeInitials(viewer.fullName, viewer.email)
  };
});

function canContributeToProject(context: PortalContext, project: Pick<PortalProject, "organization_id">) {
  if (context.viewer.staffRole) return true;
  if (!project.organization_id) return false;
  return context.viewer.organizationMemberships.some(
    (membership) =>
      membership.organizationId === project.organization_id &&
      membership.role !== "client_viewer"
  );
}

const projectColumns =
  "id, organization_id, name, slug, description, status, progress, budget, start_date, target_launch_date, updated_at";

export const getPortalProjects = cache(async () => {
  const context = await getPortalContext();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(projectColumns)
    .order("updated_at", { ascending: false });

  throwQueryError(error, "Unable to load projects");
  const projects = (data ?? []) as PortalProject[];

  return {
    ...context,
    projects: projects.map((project) => ({
      ...project,
      canContribute: canContributeToProject(context, project)
    }))
  };
});

export async function getPortalOverview() {
  const context = await getPortalContext();
  const supabase = await createClient();
  const writableOrganizations = context.viewer.organizationMemberships
    .filter((membership) => membership.role === "client")
    .map((membership) => membership.organizationId);
  const canActOnProjects = Boolean(context.viewer.staffRole) || writableOrganizations.length > 0;

  const approvalsQuery = supabase.from("approvals")
    .select("id, title, projects!inner(name, organization_id)")
    .eq("status", "in_review")
    .order("created_at")
    .limit(2);
  const tasksQuery = supabase.from("tasks")
    .select("id, title, due_date, projects!inner(name, organization_id)")
    .eq("client_visible", true)
    .in("status", ["not_started", "in_progress", "blocked"])
    .order("due_date", { nullsFirst: false })
    .order("id")
    .limit(2);
  if (!context.viewer.staffRole && canActOnProjects) {
    approvalsQuery.in("projects.organization_id", writableOrganizations);
    tasksQuery.in("projects.organization_id", writableOrganizations);
  }

  const [activeProject, requests, approvals, tasks, proposals] = await Promise.all([
    supabase.from("projects")
      .select("id, name, slug, status, progress, target_launch_date")
      .in("status", ["active", "planning", "review", "paused"])
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    getWorkspaceRequests({ limit: 3 }),
    canActOnProjects ? approvalsQuery : null,
    canActOnProjects ? tasksQuery : null,
    writableOrganizations.length ? supabase.from("proposals")
      .select("id, title, expires_at")
      .in("organization_id", writableOrganizations)
      .eq("status", "sent")
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order("expires_at", { nullsFirst: false })
      .limit(2) : null
  ]);

  throwQueryError(activeProject.error, "Unable to load the current project");
  throwQueryError(approvals?.error ?? null, "Unable to load pending approvals");
  throwQueryError(tasks?.error ?? null, "Unable to load open tasks");
  throwQueryError(proposals?.error ?? null, "Unable to load open proposals");

  type ProjectName = { name: string } | null;
  const actionItems = [
    ...(approvals?.data ?? []).map((item) => ({
      title: item.title,
      description: (item.projects as unknown as ProjectName)?.name ?? null,
      label: "Approval",
      href: `/portal/approvals?status=pending#approval-${item.id}`
    })),
    ...(proposals?.data ?? []).map((item) => ({
      title: item.title,
      description: null,
      label: "Proposal",
      href: `/portal/proposals/${item.id}`
    })),
    ...(tasks?.data ?? []).map((item) => ({
      title: item.title,
      description: (item.projects as unknown as ProjectName)?.name ?? null,
      label: "Task",
      href: `/portal/tasks?status=open#task-${item.id}`
    }))
  ];

  return {
    viewer: context.viewer,
    project: activeProject.data,
    requests,
    actionItems: actionItems.slice(0, 4)
  };
}

export async function getPortalProject(slug: string) {
  const context = await getPortalContext();
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects")
    .select(projectColumns).eq("slug", slug).maybeSingle();
  throwQueryError(error, "Unable to load the project");
  if (!data) return { project: null };

  const project = {
    ...data,
    canContribute: canContributeToProject(context, data)
  };
  const [phasesResult, milestonesResult, tasksResult, approvalsResult] =
    await Promise.all([
      supabase
        .from("project_phases")
        .select("id, name, description, status, position, start_date, due_date")
        .eq("project_id", project.id)
        .order("position"),
      supabase
        .from("milestones")
        .select(
          "id, phase_id, title, description, status, due_date, requires_approval, approved_at"
        )
        .eq("project_id", project.id)
        .order("due_date", { ascending: true }),
      supabase
        .from("tasks")
        .select(
          "id, milestone_id, title, description, status, due_date, assigned_to, completed_at, completed_by"
        )
        .eq("project_id", project.id)
        .order("due_date", { ascending: true }),
      supabase
        .from("approvals")
        .select(
          "id, milestone_id, title, description, status, decision_note, decided_at, created_at"
        )
        .eq("project_id", project.id)
        .order("created_at", { ascending: false })
    ]);

  throwQueryError(phasesResult.error, "Unable to load phases");
  throwQueryError(milestonesResult.error, "Unable to load milestones");
  throwQueryError(tasksResult.error, "Unable to load tasks");
  throwQueryError(approvalsResult.error, "Unable to load approvals");

  return {
    project,
    phases: phasesResult.data ?? [],
    milestones: milestonesResult.data ?? [],
    tasks: tasksResult.data ?? [],
    approvals: approvalsResult.data ?? []
  };
}

export async function getPortalFiles() {
  await requirePortalUser();
  const supabase = await createClient();
  const [projectData, { data, error }] = await Promise.all([
    getPortalProjects(),
    supabase.from("files")
      .select(
        "id, organization_id, project_id, uploaded_by, bucket, storage_path, file_name, mime_type, size_bytes, folder, created_at"
      )
      .order("created_at", { ascending: false })
  ]);

  throwQueryError(error, "Unable to load files");

  const files = await Promise.all(
    (data ?? []).map(
      async (file: {
        id: string;
        organization_id: string | null;
        project_id: string | null;
        uploaded_by: string | null;
        bucket: string;
        storage_path: string;
        file_name: string;
        mime_type: string | null;
        size_bytes: number | null;
        folder: string | null;
        created_at: string;
      }) => {
        const { data: signed } = await supabase.storage
          .from(file.bucket)
          .createSignedUrl(file.storage_path, 60 * 10);
        return { ...file, downloadUrl: signed?.signedUrl ?? null };
      }
    )
  );

  return { ...projectData, files };
}

export async function getPortalMessages(selectedProjectId?: string) {
  const projectData = await getPortalProjects();
  const selectedProject =
    projectData.projects.find((item) => item.id === selectedProjectId) ??
    projectData.projects[0] ??
    null;

  if (!selectedProject) {
    return {
      ...projectData,
      selectedProject: null,
      messages: []
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("id, sender_id, body, created_at, sender:profiles!messages_sender_id_fkey(full_name)")
    .eq("project_id", selectedProject.id)
    .order("created_at", { ascending: true });

  throwQueryError(error, "Unable to load messages");
  return {
    ...projectData,
    selectedProject,
    messages: (data ?? []).map(({ sender, ...message }) => ({
      ...message,
      senderName: (sender as unknown as { full_name: string | null } | null)?.full_name ?? null
    }))
  };
}

export async function getPortalBilling() {
  const projectData = await getPortalProjects();
  const supabase = await createClient();
  const { data: invoices, error } = await supabase
    .from("invoices")
    .select(
      "id, organization_id, project_id, proposal_id, invoice_number, status, amount_due, amount_paid, currency, issued_at, due_at, paid_at, payment_description, last_payment_error, created_at"
    )
    .order("created_at", { ascending: false });

  throwQueryError(error, "Unable to load invoices");
  const invoiceIds = (invoices ?? []).map((invoice) => invoice.id);
  let payments: Array<{
    id: string;
    invoice_id: string | null;
    project_id: string | null;
    amount: number;
    currency: string;
    status: string;
    paid_at: string | null;
    created_at: string;
  }> = [];

  if (invoiceIds.length > 0) {
    const { data, error: paymentError } = await supabase
      .from("payments")
      .select("id, invoice_id, project_id, amount, currency, status, paid_at, created_at")
      .in("invoice_id", invoiceIds)
      .order("created_at", { ascending: false });
    throwQueryError(paymentError, "Unable to load payments");
    payments = data ?? [];
  }

  return { ...projectData, invoices: invoices ?? [], payments };
}

export async function getPortalSupport() {
  const projectData = await getPortalProjects();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("support_tickets")
    .select(
      "id, organization_id, project_id, subject, body, priority, status, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  throwQueryError(error, "Unable to load support tickets");
  return { ...projectData, tickets: data ?? [] };
}

type RelatedProject = Pick<PortalProject, "id" | "organization_id" | "name" | "slug">;

export async function getPortalTasks(status: "all" | "open" | "completed") {
  const context = await getPortalContext();
  const supabase = await createClient();
  const query = supabase.from("tasks")
    .select("id, title, description, status, due_date, project:projects(id, organization_id, name, slug)")
    .order("due_date", { nullsFirst: false })
    .order("id");

  if (status === "open") query.neq("status", "completed");
  if (status === "completed") query.eq("status", "completed");

  const { data, error } = await query;
  throwQueryError(error, "Unable to load tasks");
  return (data ?? []).map((task) => {
    const project = task.project as unknown as RelatedProject | null;
    return { ...task, project, canContribute: project ? canContributeToProject(context, project) : false };
  });
}

export async function getPortalApprovals(status: "all" | "pending" | "decided") {
  const context = await getPortalContext();
  const supabase = await createClient();
  const query = supabase.from("approvals")
    .select(
      "id, project_id, title, description, status, decision_note, decided_at, created_at, project:projects(id, organization_id, name, slug)"
    )
    .order("created_at", { ascending: false });

  if (status === "pending") query.eq("status", "in_review");
  if (status === "decided") query.neq("status", "in_review");

  const { data, error } = await query;
  throwQueryError(error, "Unable to load approvals");
  return (data ?? []).map((approval) => {
    const project = approval.project as unknown as RelatedProject | null;
    return { ...approval, project, canContribute: project ? canContributeToProject(context, project) : false };
  });
}
