import { cookies } from "next/headers";
import { LandingLoginButton } from "genin-auth";
import { getSessionServer } from "genin-auth/server";
import { geninAuthConfig } from "@/genin-auth.config";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string; next?: string }>;
}) {
  const params = await searchParams;
  const openAuth = params.auth === "open";
  const nextPath = params.next ?? geninAuthConfig.defaultRedirectAfterLogin ?? "/";

  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  const initialUser = await getSessionServer(cookieHeader);

  return (
    <main className="min-h-screen p-10">
      <h1 className="text-3xl font-semibold">Landing</h1>
      <div className="mt-6">
        <LandingLoginButton
          initialOpenAuth={openAuth}
          redirectTo={nextPath}
          initialUser={initialUser}
          allowEmailPassword
        />
      </div>
    </main>
  );
}
