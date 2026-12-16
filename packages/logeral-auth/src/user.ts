export type User = {
  email: string;
  name: string;
  avatar_url: string;
};

/** Read the user from a /auth response body, or null when there is none. */
export function parseUser(body: { user?: Partial<User> | null } | null): User | null {
  const user = body?.user;
  if (!user?.email) return null;
  return {
    email: user.email,
    name: user.name || user.email.split("@")[0],
    avatar_url: user.avatar_url ?? "",
  };
}
