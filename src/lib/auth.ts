import { createAuthClient } from "better-auth/client";
import { jwtClient } from "better-auth/client/plugins";
import { API_URL } from "@/lib/api";

/**
 * Better Auth client pointed at the Express backend.
 * The backend mounts Better Auth at /api/auth, so baseURL is the API origin.
 */
const authBaseURL = (() => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return "http://localhost:5000";
  }
})();

export const authClient = createAuthClient({
  baseURL: authBaseURL,
  plugins: [jwtClient()],
});

/**
 * Fetch a signed JWT from Better Auth's /api/auth/token endpoint using the
 * current session cookie (JWT plugin client).
 */
export async function fetchJwtToken(): Promise<string | null> {
  try {
    const result = await authClient.token();
    const token = result?.data?.token;
    return typeof token === "string" && token.length > 0 ? token : null;
  } catch {
    return null;
  }
}
