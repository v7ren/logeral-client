import { cookies } from "next/headers";
import { LandingLoginButton } from "logeral-auth";
import { getSessionServer } from "logeral-auth/server";
import { logeralAuthConfig } from "@/logeral-auth.config";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string; next?: string | string[] }>;
}) {
  const { auth, next } = await searchParams;
  const user = await getSessionServer((await cookies()).toString());

  return (
    <main className="min-h-screen p-10">
      <h1 className="mb-6 text-3xl font-semibold">Logeral example</h1>
      <LandingLoginButton
        initialOpenAuth={auth === "open"}
        redirectTo={typeof next === "string" ? next : logeralAuthConfig.defaultRedirectAfterLogin}
        initialUser={user}
        allowEmailPassword
      />
    </main>
  );
}
