"use client";

import Link from "next/link";
import type { ReactNode } from "react";

// The small-screen menus still work as plain links without JavaScript.
// With the App Router, close the persistent checkbox menu on navigation.
export function TinyNavLink({
  href,
  className,
  children
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={className}
      onNavigate={() => {
        const toggle = document.querySelector<HTMLInputElement>(
          ".tiny-phone-nav__input:checked, .tiny-nav__input:checked"
        );
        if (toggle) toggle.checked = false;
      }}
    >
      {children}
    </Link>
  );
}
