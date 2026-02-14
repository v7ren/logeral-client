"use client";

import { UserButton, ProfileLink, SignOutButton, useAuth } from "logeral-auth";

export default function ChatPage() {
  const { user } = useAuth();
  const displayName = user?.name || user?.email || "User";

  return (
    <main className="min-h-screen p-6 flex flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-4">
        <h1 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
          Chat
        </h1>
        <div className="flex items-center gap-3">
          <ProfileLink
            href="/profile"
            label="Profile"
            className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          />
          <UserButton
            profileHref="/profile"
            profileLabel="My account"
            signOutLabel="Log out"
            className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          />
          <SignOutButton
            label="Log out"
            className="text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
          />
        </div>
      </header>
      <p className="text-zinc-700 dark:text-zinc-300 text-lg">
        Welcome, <strong>{displayName}</strong>
      </p>
    </main>
  );
}
