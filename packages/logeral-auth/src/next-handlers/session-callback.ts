/** Last stop of Google sign-in: the backend has set the session, so go on to `next`. */
import type { NextRequest } from "next/server";
import { safeNext } from "../safe-next";

export async function GET(req: NextRequest) {
  // A relative Location stays on the public host even when a proxy hides it from us.
  return new Response(null, {
    status: 307,
    headers: { Location: safeNext(req.nextUrl.searchParams.get("next")) },
  });
}
