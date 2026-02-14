"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, LogOut, Key, ChevronDown, Copy, Check } from "lucide-react";
import { useAuth, useApiKeys } from "../client";

export type UserButtonProps = {
  showApiKeys?: boolean;
  /** Sign out button label. Default: "Sign out". */
  signOutLabel?: string;
  /** Manage API Keys menu item label. Default: "Manage API Keys". */
  manageApiKeysLabel?: string;
  /** When set, show a Profile link above Sign out in the dropdown. */
  profileHref?: string;
  /** Label for the profile link. Default: "Profile". */
  profileLabel?: string;
  /** Class name for the trigger button wrapper. */
  className?: string;
  /** Class name for the dropdown panel. */
  dropdownClassName?: string;
};

const DEFAULT_SIGN_OUT_LABEL = "Sign out";
const DEFAULT_MANAGE_API_KEYS_LABEL = "Manage API Keys";
const DEFAULT_PROFILE_LABEL = "Profile";
const DEFAULT_TRIGGER_CLASS = "flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-zinc-800 transition-colors";
const DEFAULT_DROPDOWN_CLASS = "absolute right-0 top-full mt-2 w-72 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50";

export function UserButton({
  showApiKeys = false,
  signOutLabel = DEFAULT_SIGN_OUT_LABEL,
  manageApiKeysLabel = DEFAULT_MANAGE_API_KEYS_LABEL,
  profileHref,
  profileLabel = DEFAULT_PROFILE_LABEL,
  className = DEFAULT_TRIGGER_CLASS,
  dropdownClassName = DEFAULT_DROPDOWN_CLASS,
}: UserButtonProps) {
  const { user, isSignedIn, isLoading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [showApiKeysModal, setShowApiKeysModal] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (isLoading) {
    return <div className="w-9 h-9 rounded-full bg-zinc-800 animate-pulse" />;
  }

  if (!isSignedIn || !user) {
    return null;
  }

  const displayName = user.name || user.email.split("@")[0];
  const avatarUrl = user.avatar_url;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={className}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-8 h-8 rounded-full bg-zinc-700 object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
            <User className="w-4 h-4 text-zinc-300" />
          </div>
        )}
        <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className={dropdownClassName}>
          <div className="p-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-12 h-12 rounded-full bg-zinc-700 object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-zinc-700 flex items-center justify-center">
                  <User className="w-6 h-6 text-zinc-300" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-zinc-100 truncate">{displayName}</p>
                <p className="text-sm text-zinc-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="p-2">
            {profileHref != null && profileHref !== "" && (
              <Link
                href={profileHref}
                onClick={() => setOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-300 hover:bg-zinc-800 transition-colors text-sm"
              >
                <User className="w-4 h-4" />
                {profileLabel}
              </Link>
            )}
            {showApiKeys && (
              <button
                onClick={() => {
                  setShowApiKeysModal(true);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-300 hover:bg-zinc-800 transition-colors text-sm"
              >
                <Key className="w-4 h-4" />
                {manageApiKeysLabel}
              </button>
            )}

            <button
              onClick={() => {
                logout();
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-zinc-800 transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              {signOutLabel}
            </button>
          </div>
        </div>
      )}

      {showApiKeys && showApiKeysModal && (
        <ApiKeysModal onClose={() => setShowApiKeysModal(false)} />
      )}
    </div>
  );
}

function ApiKeysModal({ onClose }: { onClose: () => void }) {
  const { keys, isLoading, createKey, revokeKey } = useApiKeys();
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCreate = async () => {
    try {
      const key = await createKey();
      setNewKey(key.key);
    } catch {
      // Backend may not support API keys yet
    }
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={!newKey ? onClose : undefined} />
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-zinc-100">API Keys</h3>
            <p className="text-sm text-zinc-500 mt-0.5">
              Manage your API keys for server-to-server authentication
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
            <span className="sr-only">Close</span>
            ✕
          </button>
        </div>
        <div className="p-6 space-y-4">
          {newKey && (
            <div className="bg-green-950/30 border border-green-900/50 rounded-lg p-4 space-y-2">
              <p className="text-sm text-green-400 font-medium">New API Key Created</p>
              <p className="text-xs text-zinc-500">
                Copy this now. You won&apos;t be able to see it again!
              </p>
              <div className="flex gap-2">
                <code className="flex-1 bg-zinc-950 rounded px-3 py-2 text-sm text-zinc-300 font-mono break-all">
                  {newKey}
                </code>
                <button
                  onClick={() => copyToClipboard(newKey)}
                  className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <button
                onClick={() => setNewKey(null)}
                className="text-sm text-zinc-400 hover:text-zinc-200"
              >
                Done
              </button>
            </div>
          )}
          {!newKey && (
            <button
              onClick={handleCreate}
              disabled={isLoading}
              className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-900 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "+ Create New API Key"}
            </button>
          )}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-zinc-400">Your Keys</h4>
            {keys.length === 0 ? (
              <p className="text-sm text-zinc-500 py-4 text-center">No API keys yet</p>
            ) : (
              <div className="space-y-2">
                {keys.map((key) => (
                  <div
                    key={key.id}
                    className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg border border-zinc-800"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-300 truncate">{key.name || `Key ${key.id}`}</p>
                      <p className="text-xs text-zinc-500">
                        Created {new Date(key.created_at * 1000).toLocaleDateString()}
                        {key.last_used_at &&
                          ` • Last used ${new Date(key.last_used_at * 1000).toLocaleDateString()}`}
                      </p>
                    </div>
                    <button
                      onClick={() => revokeKey(key.id)}
                      disabled={isLoading || key.revoked_at !== null}
                      className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50 ml-2"
                    >
                      Revoke
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function UserButtonSkeleton() {
  return <div className="w-9 h-9 rounded-full bg-zinc-800 animate-pulse" />;
}
