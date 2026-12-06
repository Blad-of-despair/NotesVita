import mongoose from "mongoose";
import { PASTEL_COLORS } from "../lib/validation.js";

const ChecklistLineSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, maxlength: 20000 },
    checked: { type: Boolean, default: false },
  },
  { _id: false }
);

const NoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, maxlength: 160 },
    content: { type: String, maxlength: 20000, default: "" },
    folderId: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", default: null, index: true },
    archived: { type: Boolean, default: false, index: true },
    color: { type: String, enum: PASTEL_COLORS, default: PASTEL_COLORS[0] },
    lines: { type: [ChecklistLineSchema], default: [] },
  },
  { timestamps: true }
);

NoteSchema.index({ userId: 1, archived: 1 });
NoteSchema.index({ userId: 1, folderId: 1 });

export default mongoose.models.Note || mongoose.model("Note", NoteSchema);
