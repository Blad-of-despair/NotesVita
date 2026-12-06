import { connectDB } from "@/lib/mongodb.js";
import User from "@/models/User.js";
import bcrypt from "bcryptjs";
import { jsonError, jsonResponse, readJsonObject } from "@/lib/http.js";
import { validateCredentials } from "@/lib/validation.js";
import { assertSameOrigin } from "@/lib/authMiddleware.js";

export async function POST(request) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error?.status === 403) return jsonError(error.message, 403);
    console.error("Registration origin check failed:", error);
    return jsonError("Internal server error", 500);
  }

  const body = await readJsonObject(request);
  if (!body.valid) return jsonError(body.error, 400);
  const credentials = validateCredentials(body.value);
  if (!credentials.valid) return jsonError(credentials.error, 400);

  try {
    await connectDB();
    const existingUser = await User.findOne({ email: credentials.value.email });
    if (existingUser) return jsonError("Email already registered", 400);
    const password = await bcrypt.hash(credentials.value.password, 10);
    await User.create({ email: credentials.value.email, password, tokenVersion: 0 });
    return jsonResponse({ message: "User registered successfully" }, 201);
  } catch (error) {
    if (error?.code === 11000) return jsonError("Email already registered", 400);
    console.error("Registration failed:", error);
    return jsonError("Internal server error", 500);
  }
}
