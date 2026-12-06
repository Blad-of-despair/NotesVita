import { connectDB } from "@/lib/mongodb.js";
import User from "@/models/User.js";
import { assertSameOrigin } from "@/lib/authMiddleware.js";
import { AuthError, getSessionToken, verifySessionToken, clearSessionCookie } from "@/lib/session.js";
import { jsonError, jsonResponse } from "@/lib/http.js";

export async function POST(request) {
  try {
    assertSameOrigin(request);
    const token = getSessionToken(request);
    if (token) {
      try {
        const { id, tokenVersion } = verifySessionToken(token);
        await connectDB();
        await User.updateOne({ _id: id, tokenVersion }, { $inc: { tokenVersion: 1 } });
      } catch (error) {
        if (!(error instanceof AuthError)) throw error;
      }
    }
    return jsonResponse({ message: "Logged out" }, 200, { "Set-Cookie": clearSessionCookie() });
  } catch (error) {
    if (error?.status === 403) return jsonError(error.message, 403);
    console.error("Logout failed:", error);
    return jsonResponse({ error: "Internal server error" }, 500, { "Set-Cookie": clearSessionCookie() });
  }
}
