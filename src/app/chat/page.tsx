"use client";

import { ProfileLink, SignOutButton, useAuth } from "logeral-auth";

export default function ChatPage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen p-6">
      <header className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h1 className="text-lg font-medium">Chat</h1>
        <div className="flex items-center gap-3">
          <ProfileLink />
          <SignOutButton />
        </div>
      </header>
      {user && <p>Welcome, {user.name}. Only signed-in users see this page.</p>}
    </main>
  );
}
