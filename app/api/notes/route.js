import { getAuthenticatedUser, assertSameOrigin, AuthError } from "@/lib/authMiddleware.js";
import { jsonError, jsonResponse, readJsonObject } from "@/lib/http.js";
import { parseNoteFilters, validateNotePayload } from "@/lib/validation.js";
import { buildNoteQuery } from "@/lib/noteQuery.js";
import { connectDB } from "@/lib/mongodb.js";
import Note from "@/models/Note.js";
import Folder from "@/models/Folder.js";

export async function GET(request) {
  let user;
  try {
    user = await getAuthenticatedUser(request);
  } catch (error) {
    if (error instanceof AuthError) return jsonError("Unauthorized", 401);
    return jsonError("Internal server error", 500);
  }

  const parsed = parseNoteFilters(request.nextUrl.searchParams);
  if (!parsed.valid) return jsonError(parsed.error, 400);

  try {
    await connectDB();
    const query = buildNoteQuery(user._id.toString(), parsed.value);
    const notes = await Note.find(query).sort({ updatedAt: -1 }).lean();
    return jsonResponse(notes);
  } catch (error) {
    console.error("List notes failed:", error);
    return jsonError("Internal server error", 500);
  }
}

export async function POST(request) {
  let user;
  try {
    user = await getAuthenticatedUser(request);
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof AuthError) return jsonError("Unauthorized", 401);
    if (error?.status === 403) return jsonError(error.message, 403);
    return jsonError("Internal server error", 500);
  }

  const body = await readJsonObject(request);
  if (!body.valid) return jsonError(body.error, 400);
  const note = validateNotePayload(body.value);
  if (!note.valid) return jsonError(note.error, 400);

  try {
    await connectDB();
    if (note.value.folderId) {
      const folder = await Folder.findOne({ _id: note.value.folderId, userId: user._id });
      if (!folder) return jsonError("Folder not found", 400);
    }
    const created = await Note.create({
      userId: user._id,
      title: note.value.title,
      content: note.value.content ?? "",
      folderId: note.value.folderId ?? null,
      archived: note.value.archived ?? false,
      color: note.value.color,
      lines: note.value.lines,
    });
    return jsonResponse(created.toObject(), 201);
  } catch (error) {
    console.error("Create note failed:", error);
    return jsonError("Internal server error", 500);
  }
}
