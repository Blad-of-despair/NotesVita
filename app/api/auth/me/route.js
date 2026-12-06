import { getAuthenticatedUser, AuthError } from "@/lib/authMiddleware.js";
import { jsonError, jsonResponse } from "@/lib/http.js";

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser(request);
    return jsonResponse({ id: user._id.toString(), email: user.email });
  } catch (error) {
    if (error instanceof AuthError) return jsonError("Unauthorized", 401);
    console.error("Session lookup failed:", error);
    return jsonError("Internal server error", 500);
  }
}
