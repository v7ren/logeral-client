/**
 * Logeral: BYOK Google OAuth callback. Exchanges code, signs token, redirects to backend verified-login.
 * Env: GOOGLE_*, LOGERAL_VERIFIED_LOGIN_SECRET, NEXT_PUBLIC_AUTH_BASE_URL
 */
export { GET } from "logeral-auth/next-handlers/google-callback";
