import "server-only";

import { createHash, randomBytes } from "node:crypto";

export const guestClaimCookie = "gridspell_guest_request";
export const guestClaimAge = 7 * 24 * 60 * 60;

export function guestClaimToken(value?: string) {
  return value && /^[0-9a-f]{64}$/.test(value) ? value : randomBytes(32).toString("hex");
}

export function guestClaimHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
