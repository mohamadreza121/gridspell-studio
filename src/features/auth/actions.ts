"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { cookies, headers } from "next/headers";
import { accountPath, portalDestination, verificationCookie } from "@/features/auth/destination";
import { finishWorkspaceSignIn } from "@/features/auth/session";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";

const INVITE_COOKIE = "gridspell_invite_token";

export async function confirmInvitationLinkAction() {
  const cookieStore = await cookies();
  const tokenHash = cookieStore.get(INVITE_COOKIE)?.value;

  if (!tokenHash) {
    redirect(
      withMessage(
        "/login",
        "error",
        "The invitation link is invalid or has expired."
      )
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    type: "invite",
    token_hash: tokenHash
  });

  cookieStore.delete(INVITE_COOKIE);

  if (error) {
    redirect(
      withMessage(
        "/login",
        "error",
        "The invitation link is invalid or has expired."
      )
    );
  }

  redirect("/accept-invite");
}

const emailSchema = z.string().trim().email("Enter a valid email address.");
const passwordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters.")
  .max(128, "Password is too long.");

function formString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function withMessage(path: string, key: "error" | "message", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

export async function signInAction(formData: FormData) {
  const next = portalDestination(formData.get("next"));
  const email = emailSchema.safeParse(formString(formData, "email"));
  const password = String(formData.get("password") ?? "");

  if (!email.success || !password) {
    redirect(accountPath("/login", next, { error: "Enter your email address and password." }));
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.data.toLowerCase(),
    password
  });

  if (error || !data.user) {
    const message = error?.code === "email_not_confirmed"
      ? "Verify your email before signing in. You can resend the link from the account page."
      : "The email or password is incorrect.";
    redirect(accountPath("/login", next, { error: message }));
  }

  redirect(await finishWorkspaceSignIn(supabase, data.user, next));
}

type RegistrationState = { error?: string; email?: string; sent?: boolean; attempts: number };

const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name.").max(100),
  workspaceName: z.string().trim().max(120),
  email: emailSchema.max(180),
  password: passwordSchema,
  turnstileToken: z.string().max(4096)
});

export async function registerClientAction(
  previous: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  const attempts = previous.attempts + 1;
  const resend = formData.get("intent") === "resend";
  const email = emailSchema.max(180).safeParse(formString(formData, "email").toLowerCase());
  if (!email.success) return { error: "Enter a valid email address.", attempts, sent: resend };

  const next = portalDestination(formData.get("next"));
  const token = formString(formData, "turnstileToken");
  const input = !resend ? registrationSchema.safeParse({
    fullName: formString(formData, "fullName"),
    workspaceName: formString(formData, "workspaceName"),
    email: email.data,
    password: String(formData.get("password") ?? ""),
    turnstileToken: token
  }) : null;
  const fail = (error: string): RegistrationState => ({ error, email: email.data, sent: resend, attempts });

  if (input?.success === false) return fail(input.error.issues[0].message);

  try {
    const headerValues = await headers();
    const ip = getClientIp({ headers: headerValues });
    const limits = await Promise.all([
      consumeRateLimit({ namespace: "registration-ip", identifier: ip, limit: 12, windowSeconds: 900, blockSeconds: 900 }),
      consumeRateLimit({ namespace: "registration-email", identifier: email.data, limit: 4, windowSeconds: 3600, blockSeconds: 3600 })
    ]);
    if (limits.some((limit) => !limit.allowed)) return fail("Too many attempts. Try again later.");

    const verification = await verifyTurnstile({
      token: token.slice(0, 4096),
      remoteIp: ip,
      expectedAction: "client_registration"
    });
    if (!verification.success) return fail("Complete the security check and try again.");

    const supabase = await createClient();
    const query = new URLSearchParams({ next });
    const emailRedirectTo = `${getSiteUrl()}/auth/callback?${query}`;
    const { error } = input?.success
      ? await supabase.auth.signUp({
          email: email.data,
          password: input.data.password,
          options: {
            emailRedirectTo,
            data: { full_name: input.data.fullName, workspace_name: input.data.workspaceName }
          }
        })
      : await supabase.auth.resend({ type: "signup", email: email.data, options: { emailRedirectTo } });

    if (error?.code === "signup_disabled") return fail("Account registration is temporarily unavailable.");
    if (error?.status === 429) return fail("Wait a moment before requesting another email.");
    if (error && !["user_already_exists", "email_exists", "user_not_found"].includes(error.code ?? "")) {
      console.error("Client registration failed:", error.code ?? error.status);
      return fail("We could not send the verification email. Please try again.");
    }

    return { email: email.data, sent: true, attempts };
  } catch {
    return fail("Account registration is temporarily unavailable. Please try again.");
  }
}

export async function verifyClientEmailAction() {
  const cookieStore = await cookies();
  const value = cookieStore.get(verificationCookie)?.value;
  cookieStore.delete(verificationCookie);

  if (!value) {
    redirect("/sign-up?error=This+verification+link+has+expired.");
  }

  let details: { token: string; next: string };
  try {
    details = JSON.parse(value);
    if (!/^[a-zA-Z0-9_-]{20,256}$/.test(details?.token)) throw new Error("Invalid token");
  } catch {
    redirect("/sign-up?error=The+verification+link+is+invalid.");
  }
  const next = portalDestination(details.next);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ type: "email", token_hash: details.token });

  if (error || !data.user) {
    redirect(accountPath("/sign-up", next, { error: "The verification link is invalid or has expired." }));
  }

  redirect(await finishWorkspaceSignIn(supabase, data.user, next));
}

export async function forgotPasswordAction(formData: FormData) {
  const emailResult = emailSchema.safeParse(formString(formData, "email"));

  if (!emailResult.success) {
    redirect(withMessage("/forgot-password", "error", "Enter a valid email address."));
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(emailResult.data, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/update-password`
  });

  redirect(
    withMessage(
      "/forgot-password",
      "message",
      "If that account exists, a password reset link has been sent."
    )
  );
}

export async function updatePasswordAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const passwordResult = passwordSchema.safeParse(password);

  if (!passwordResult.success) {
    redirect(withMessage("/update-password", "error", passwordResult.error.issues[0].message));
  }

  if (password !== confirmPassword) {
    redirect(withMessage("/update-password", "error", "The passwords do not match."));
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(withMessage("/login", "error", "Open the reset link from your email again."));
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(withMessage("/update-password", "error", error.message));

  redirect(withMessage("/login", "message", "Password updated. Sign in with your new password."));
}

export async function acceptInvitationAction(formData: FormData) {
  const invitationId = formString(formData, "invitationId");
  const fullName = formString(formData, "fullName");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const passwordResult = passwordSchema.safeParse(password);

  if (!invitationId || !fullName) {
    redirect(withMessage("/accept-invite", "error", "Complete every required field."));
  }

  if (!passwordResult.success) {
    redirect(withMessage("/accept-invite", "error", passwordResult.error.issues[0].message));
  }

  if (password !== confirmPassword) {
    redirect(withMessage("/accept-invite", "error", "The passwords do not match."));
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { error: passwordError } = await supabase.auth.updateUser({
    password,
    data: { full_name: fullName }
  });

  if (passwordError) {
    redirect(withMessage("/accept-invite", "error", passwordError.message));
  }

  const { error: invitationError } = await supabase.rpc("accept_client_invitation", {
    invitation_id: invitationId,
    profile_full_name: fullName
  });

  if (invitationError) {
    redirect(withMessage("/accept-invite", "error", invitationError.message));
  }

  redirect("/portal?message=Your%20GridSpell%20workspace%20is%20ready");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
