import { getAuthenticatedUser, assertSameOrigin, AuthError } from "@/lib/authMiddleware.js";
import { jsonError, jsonResponse, readJsonObject } from "@/lib/http.js";
import { isObjectId, validateFolderPayload } from "@/lib/validation.js";
import { connectDB } from "@/lib/mongodb.js";
import Folder from "@/models/Folder.js";
import Note from "@/models/Note.js";

function parseId(params) {
  const id = params?.id;
  if (!id || !isObjectId(id)) return null;
  return id;
}

function handleAuthError(error) {
  if (error instanceof AuthError) return jsonError("Unauthorized", 401);
  if (error?.status === 403) return jsonError(error.message, 403);
  return jsonError("Internal server error", 500);
}

export async function GET(request, { params }) {
  const id = parseId(params);
  if (!id) return jsonError("Invalid folder id", 400);
  try {
    const user = await getAuthenticatedUser(request);
    await connectDB();
    const folder = await Folder.findOne({ _id: id, userId: user._id }).lean();
    if (!folder) return jsonError("Folder not found", 404);
    return jsonResponse(folder);
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PUT(request, { params }) {
  const id = parseId(params);
  if (!id) return jsonError("Invalid folder id", 400);
  const body = await readJsonObject(request);
  if (!body.valid) return jsonError(body.error, 400);
  const folder = validateFolderPayload(body.value, { partial: true });
  if (!folder.valid) return jsonError(folder.error, 400);

  try {
    const user = await getAuthenticatedUser(request);
    assertSameOrigin(request);
    await connectDB();
    const updated = await Folder.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: folder.value },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return jsonError("Folder not found", 404);
    return jsonResponse(updated);
  } catch (error) {
    if (error?.code === 11000) return jsonError("A folder with this name already exists", 400);
    return handleAuthError(error);
  }
}

export async function DELETE(request, { params }) {
  const id = parseId(params);
  if (!id) return jsonError("Invalid folder id", 400);
  try {
    const user = await getAuthenticatedUser(request);
    assertSameOrigin(request);
    await connectDB();
    const deleted = await Folder.findOneAndDelete({ _id: id, userId: user._id });
    if (!deleted) return jsonError("Folder not found", 404);
    await Note.updateMany({ userId: user._id, folderId: id }, { $set: { folderId: null } });
    return jsonResponse({ message: "Folder deleted" });
  } catch (error) {
    return handleAuthError(error);
  }
}
