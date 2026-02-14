"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, Mail, ArrowRight, Pencil, Check, X } from "lucide-react";
import { useAuth } from "../client";
import { UserButton } from "./UserButton";

export type ProfileViewProps = {
  showApiKeys?: boolean;
  /** Page title in header. Default: "Profile". */
  title?: string;
  /** Save button label. Default: "Save". */
  saveLabel?: string;
  /** Cancel button label. Default: "Cancel". */
  cancelLabel?: string;
  /** Bottom CTA link label (e.g. "Dashboard", "Back to home"). Used only when ctaHref is set. */
  ctaLabel?: string;
  /** Bottom CTA link href. When not set, defaults to "/" (Back to home). Set to empty string to hide the link. */
  ctaHref?: string;
};

/**
 * Default profile view. Use in your app's profile page, e.g. src/app/profile/page.tsx
 */
export default function ProfileView({
  showApiKeys = false,
  title = "Profile",
  saveLabel = "Save",
  cancelLabel = "Cancel",
  ctaLabel = "Back to home",
  ctaHref = "/",
}: ProfileViewProps) {
  const { user, isLoading, updateProfile, refetch } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div className="h-12 w-12 rounded-full bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const displayName = user.name || user.email.split("@")[0] || "User";
  const avatarUrl = user.avatar_url;

  const startEdit = () => {
    setNameInput(user.name || user.email.split("@")[0] || "");
    setError(null);
    setEditingName(true);
  };

  const cancelEdit = () => {
    setEditingName(false);
    setError(null);
  };

  const saveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setError("Name cannot be empty");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateProfile({ name: trimmed });
      await refetch();
      setEditingName(false);
    } catch {
      setError("Failed to update name");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen p-6 flex flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-8">
        <h1 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">{title}</h1>
        <UserButton showApiKeys={showApiKeys} />
      </header>

      <div className="max-w-md mx-auto w-full">
        <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-20 h-20 rounded-full bg-zinc-200 dark:bg-zinc-800 object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                <User className="w-10 h-10 text-zinc-500" />
              </div>
            )}
            <div className="flex-1 min-w-0 w-full">
              {editingName ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-lg font-semibold"
                    placeholder="Display name"
                    autoFocus
                    disabled={saving}
                  />
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  <div className="flex gap-2">
                    <button
                      onClick={saveName}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {saveLabel}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      {cancelLabel}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {displayName}
                  </h2>
                  <button
                    onClick={startEdit}
                    className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                    title="Rename"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2 mt-1 text-zinc-600 dark:text-zinc-400">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="truncate text-sm">{user.email}</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-2">
                Signed in with {user.provider}
              </p>
            </div>
          </div>
        </div>

        {ctaHref != null && ctaHref !== "" && (
          <Link
            href={ctaHref}
            className="mt-6 flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium hover:opacity-90 transition-opacity"
          >
            {ctaLabel}
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </main>
  );
}
