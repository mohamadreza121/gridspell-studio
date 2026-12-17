const portalOrigin = "https://gridspell.local";

export function portalDestination(value: unknown) {
  if (
    typeof value !== "string" ||
    value.length > (value.startsWith("/portal/requests/new?scene=") ? 1950 : 1300) ||
    !/^\/portal(?:[/?#]|$)/.test(value) ||
    /[\\\u0000-\u001f]/.test(value)
  )
    return "/portal";

  const url = new URL(value, portalOrigin);
  if (url.pathname !== "/portal" && !url.pathname.startsWith("/portal/"))
    return "/portal";
  return `${url.pathname}${url.search}${url.hash}`;
}

export function accountPath(
  path: "/login" | "/sign-up",
  next: unknown,
  values: Record<string, string> = {}
) {
  const query = new URLSearchParams(values);
  const destination = portalDestination(next);
  if (destination !== "/portal") query.set("next", destination);
  return query.size ? `${path}?${query}` : path;
}

export const verificationCookie = "gridspell_verify_email";
