export const requestStages = {
  new: { client: "Submitted", studio: "New", tone: "blue" },
  qualified: { client: "Scoping", studio: "Qualified", tone: "violet" },
  discovery_booked: {
    client: "Discovery scheduled",
    studio: "Discovery",
    tone: "violet"
  },
  proposal_sent: { client: "Proposal ready", studio: "Proposal sent", tone: "amber" },
  negotiating: { client: "Proposal in discussion", studio: "Negotiating", tone: "amber" },
  won: { client: "Project created", studio: "Won", tone: "green" },
  lost: { client: "Closed", studio: "Closed", tone: "neutral" }
} as const;

export type RequestStatus = keyof typeof requestStages;
export type RequestScope = "all" | "active" | "closed" | "awaiting_reply";

export type WorkspaceRequest = {
  id: string;
  organization_id: string;
  workspace_name: string;
  project_type: string;
  budget_range: string;
  timeline: string | null;
  brief: string | null;
  status: RequestStatus;
  created_at: string;
  last_activity_at: string;
  last_reply_from: "client" | "studio" | null;
  project_slug: string | null;
  proposal_status: WorkspaceProposal["status"] | null;
};

export type RequestMessage = {
  id: string;
  sender_id: string | null;
  sender_name: string | null;
  sender_role: "studio" | "client";
  body: string;
  created_at: string;
};

export type WorkspaceProposal = {
  id: string;
  lead_id: string | null;
  organization_id: string | null;
  title: string;
  status: "draft" | "sent" | "accepted" | "declined" | "expired";
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  expires_at: string | null;
  accepted_at: string | null;
  updated_at: string;
};

export const proposalStates = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Ready to review", tone: "amber" },
  accepted: { label: "Accepted", tone: "green" },
  declined: { label: "Declined", tone: "neutral" },
  expired: { label: "Expired", tone: "neutral" }
} as const;
