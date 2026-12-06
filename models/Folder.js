import mongoose from "mongoose";
import { PASTEL_COLORS } from "../lib/validation.js";

const FolderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    color: { type: String, enum: PASTEL_COLORS, default: PASTEL_COLORS[0] },
  },
  { timestamps: true }
);

FolderSchema.index({ userId: 1, name: 1 }, { unique: true });

export function getFolderSchemaShape() {
  return {
    timestamps: true,
    name: { required: true, trim: true, maxlength: 100 },
    color: { enum: PASTEL_COLORS },
  };
}

export default mongoose.models.Folder || mongoose.model("Folder", FolderSchema);
