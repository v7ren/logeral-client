/**
 * Return `next` if it is a path on this site, else `fallback`. `next` comes from the URL, so it
 * may be another site or a javascript: link. Parsing it the way browsers do catches forms such as "/\evil.example".
 */
export function safeNext(next: string | null | undefined, fallback = "/"): string {
  if (!next?.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "http://site.invalid");
    if (url.origin !== "http://site.invalid" || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
