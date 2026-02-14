"use client";

import React from "react";
import Link from "next/link";
import { getLogeralAuthConfig } from "../config";

export type ProfileLinkProps = {
  /** Link href. Default: "/profile" or defaultProfileHref from config. */
  href?: string;
  /** Link text. Default: "Profile". */
  label?: string;
  /** Class name for the link. */
  className?: string;
};

const DEFAULT_LABEL = "Profile";
const DEFAULT_HREF = "/profile";
const DEFAULT_CLASS =
  "inline-flex items-center justify-center px-4 py-2 rounded-md text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors";

/**
 * Renders a Link to the profile page. Use in nav or header when you want a simple link.
 * href defaults to config.defaultProfileHref or "/profile".
 */
export default function ProfileLink({
  href,
  label = DEFAULT_LABEL,
  className = DEFAULT_CLASS,
}: ProfileLinkProps) {
  const resolvedHref =
    href ??
    getLogeralAuthConfig().defaultProfileHref ??
    DEFAULT_HREF;

  return (
    <Link href={resolvedHref} className={className}>
      {label}
    </Link>
  );
}
