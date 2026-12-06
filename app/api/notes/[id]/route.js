import { getAuthenticatedUser, assertSameOrigin, AuthError } from "@/lib/authMiddleware.js";
import { jsonError, jsonResponse, readJsonObject } from "@/lib/http.js";
import { isObjectId, validateNotePayload } from "@/lib/validation.js";
import { connectDB } from "@/lib/mongodb.js";
import Note from "@/models/Note.js";
import Folder from "@/models/Folder.js";

async function parseId(params) {
  const resolved = await params;
  const id = resolved?.id;
  if (!id || !isObjectId(id)) {
    return { error: { message: "Invalid note id", status: 400 } };
  }
  return { id };
}

function handleAuthError(error) {
  if (error instanceof AuthError) return jsonError("Unauthorized", 401);
  if (error?.status === 403) return jsonError(error.message, 403);
  return jsonError("Internal server error", 500);
}

export async function GET(request, { params }) {
  const parsed = await parseId(params);
  if (parsed.error) return jsonError(parsed.error.message, parsed.error.status);

  try {
    const user = await getAuthenticatedUser(request);
    await connectDB();
    const note = await Note.findOne({ _id: parsed.id, userId: user._id }).lean();
    if (!note) return jsonError("Note not found", 404);
    return jsonResponse(note);
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PUT(request, { params }) {
  const parsed = await parseId(params);
  if (parsed.error) return jsonError(parsed.error.message, parsed.error.status);

  let user;
  try {
    user = await getAuthenticatedUser(request);
    assertSameOrigin(request);
  } catch (error) {
    return handleAuthError(error);
  }

  const body = await readJsonObject(request);
  if (!body.valid) return jsonError(body.error, 400);
  const update = validateNotePayload(body.value, { partial: true });
  if (!update.valid) return jsonError(update.error, 400);

  try {
    await connectDB();
    if (update.value.folderId) {
      const folder = await Folder.findOne({ _id: update.value.folderId, userId: user._id });
      if (!folder) return jsonError("Folder not found", 400);
    }
    const updated = await Note.findOneAndUpdate(
      { _id: parsed.id, userId: user._id },
      { $set: { ...update.value } },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return jsonError("Note not found", 404);
    return jsonResponse(updated);
  } catch (error) {
    console.error("Update note failed:", error);
    return jsonError("Internal server error", 500);
  }
}

export async function DELETE(request, { params }) {
  const parsed = await parseId(params);
  if (parsed.error) return jsonError(parsed.error.message, parsed.error.status);

  try {
    const user = await getAuthenticatedUser(request);
    assertSameOrigin(request);
    await connectDB();
    const deleted = await Note.findOneAndDelete({ _id: parsed.id, userId: user._id });
    if (!deleted) return jsonError("Note not found", 404);
    return jsonResponse({ message: "Note deleted" });
  } catch (error) {
    return handleAuthError(error);
  }
}
