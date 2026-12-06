import { connectDB } from "@/lib/mongodb.js";
import User from "@/models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { jsonError, jsonResponse, readJsonObject } from "@/lib/http.js";
import { validateCredentials } from "@/lib/validation.js";
import { assertSameOrigin } from "@/lib/authMiddleware.js";
import { createSessionCookie } from "@/lib/session.js";

function escapedRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error?.status === 403) return jsonError(error.message, 403);
    console.error("Login origin check failed:", error);
    return jsonError("Internal server error", 500);
  }

  const body = await readJsonObject(request);
  if (!body.valid) return jsonError(body.error, 400);
  const credentials = validateCredentials(body.value);
  if (!credentials.valid) return jsonError(credentials.error, 400);

  try {
    await connectDB();
    // Match case-insensitively so accounts registered before emails were
    // normalized can still sign in.
    const emailPattern = new RegExp(`^${escapedRegExp(credentials.value.email)}$`, "i");
    const user = await User.findOne({ email: emailPattern });
    if (!user || !(await bcrypt.compare(credentials.value.password, user.password))) {
      return jsonError("Invalid credentials", 401);
    }
    // Backfill tokenVersion for legacy accounts created before revocation
    // existed, so session checks and logout apply consistently.
    if (user.tokenVersion == null) {
      user.tokenVersion = 0;
      await user.save();
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not configured");
    const token = jwt.sign({ id: user._id.toString(), tokenVersion: user.tokenVersion }, secret, {
      algorithm: "HS256",
      expiresIn: "7d",
    });
    return jsonResponse({ user: { id: user._id.toString(), email: user.email } }, 200, {
      "Set-Cookie": createSessionCookie(token),
    });
  } catch (error) {
    console.error("Login failed:", error);
    return jsonError("Internal server error", 500);
  }
}
