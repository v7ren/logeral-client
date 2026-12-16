"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useAuth } from "../client";

export type UserButtonProps = {
  signOutLabel?: string;
  /** When set, the menu has a profile link. */
  profileHref?: string;
  profileLabel?: string;
  /** Class name of the button that opens the menu. */
  className?: string;
  /** Class name of the menu. */
  dropdownClassName?: string;
};

const ITEM_CLASS = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-zinc-800";

function Avatar({ url }: { url: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- next/image needs the host in the app's config
    return <img src={url} alt="" className="h-8 w-8 rounded-full object-cover" />;
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-700">
      <User className="h-4 w-4 text-zinc-300" />
    </span>
  );
}

/** Avatar with a menu. Renders nothing when signed out. */
export function UserButton({
  signOutLabel = "Sign out",
  profileHref,
  profileLabel = "Profile",
  className = "flex items-center gap-2 rounded-full px-2 py-1.5",
  dropdownClassName = "absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 shadow-lg",
}: UserButtonProps) {
  const { user, isLoading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (isLoading) return <div className="h-8 w-8 animate-pulse rounded-full bg-zinc-300 dark:bg-zinc-800" />;
  if (!user) return null;

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={className}
      >
        <Avatar url={user.avatar_url} />
        <ChevronDown className="h-4 w-4 text-zinc-500" />
      </button>

      {open && (
        <div className={dropdownClassName}>
          <div className="border-b border-zinc-800 p-4">
            <p className="truncate font-medium text-zinc-100">{user.name}</p>
            <p className="truncate text-sm text-zinc-400">{user.email}</p>
          </div>
          <div className="p-2">
            {profileHref && (
              <Link href={profileHref} onClick={() => setOpen(false)} className={ITEM_CLASS}>
                <User className="h-4 w-4" />
                {profileLabel}
              </Link>
            )}
            <button type="button" onClick={() => logout()} className={`${ITEM_CLASS} text-red-400`}>
              <LogOut className="h-4 w-4" />
              {signOutLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
