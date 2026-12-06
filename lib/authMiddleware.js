import { AuthError, getSessionToken, verifySessionToken } from "./session.js";

export { AuthError };

export function assertSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (origin) {
    let expected;
    try {
      expected = new URL(request.url).origin;
    } catch {
      const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
      const proto = request.headers.get("x-forwarded-proto") || "https";
      expected = host ? `${proto}://${host}` : "";
    }
    if (origin !== expected) {
      const error = new Error("Cross-origin request rejected");
      error.status = 403;
      throw error;
    }
    return;
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite !== "same-origin" && fetchSite !== "same-site") {
    const error = new Error("Origin header required");
    error.status = 403;
    throw error;
  }
}

export async function getAuthenticatedUser(request) {
  const payload = verifySessionToken(getSessionToken(request));
  const [{ connectDB }, { default: User }] = await Promise.all([
    import("./mongodb.js"),
    import("../models/User.js"),
  ]);
  await connectDB();
  const user = await User.findById(payload.id);
  if (!user || (user.tokenVersion ?? 0) !== payload.tokenVersion) throw new AuthError("Invalid session");
  return user;
}
