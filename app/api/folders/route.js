import { getAuthenticatedUser, assertSameOrigin, AuthError } from "@/lib/authMiddleware.js";
import { jsonError, jsonResponse, readJsonObject } from "@/lib/http.js";
import { validateFolderPayload } from "@/lib/validation.js";
import { connectDB } from "@/lib/mongodb.js";
import Folder from "@/models/Folder.js";

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser(request);
    await connectDB();
    const folders = await Folder.find({ userId: user._id }).sort({ updatedAt: -1 }).lean();
    return jsonResponse(folders);
  } catch (error) {
    if (error instanceof AuthError) return jsonError("Unauthorized", 401);
    console.error("List folders failed:", error);
    return jsonError("Internal server error", 500);
  }
}

export async function POST(request) {
  const body = await readJsonObject(request);
  if (!body.valid) return jsonError(body.error, 400);
  const folder = validateFolderPayload(body.value);
  if (!folder.valid) return jsonError(folder.error, 400);

  try {
    const user = await getAuthenticatedUser(request);
    assertSameOrigin(request);
    await connectDB();
    const created = await Folder.create({
      userId: user._id,
      name: folder.value.name,
      color: folder.value.color,
    });
    return jsonResponse(created.toObject(), 201);
  } catch (error) {
    if (error instanceof AuthError) return jsonError("Unauthorized", 401);
    if (error?.status === 403) return jsonError(error.message, 403);
    if (error?.code === 11000) return jsonError("A folder with this name already exists", 400);
    console.error("Create folder failed:", error);
    return jsonError("Internal server error", 500);
  }
}
