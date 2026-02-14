import { cookies } from "next/headers";
import { LandingLoginButton } from "logeral-auth";
import { getSessionServer } from "logeral-auth/server";
import { logeralAuthConfig } from "@/logeral-auth.config";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string; next?: string }>;
}) {
  const params = await searchParams;
  const openAuth = params.auth === "open";
  const nextPath = params.next ?? logeralAuthConfig.defaultRedirectAfterLogin ?? "/";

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
        signInLabel="Get started"
        className="rounded-full bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
        signedInDisplay="user-button"
      />
      </div>
    </main>
  );
}
