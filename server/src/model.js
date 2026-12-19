import mongoose from "mongoose";
import { STATUSES, SEVERITIES } from "./domain.js";

const eventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["created", "status", "note", "edited"],
      required: true,
    },
    message: { type: String, required: true, maxlength: 650 },
    at: { type: Date, required: true },
  },
  { _id: false },
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 100,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    description: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 1000,
    },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: STATUSES, default: "Open" },
    owner: { type: String, default: "Unassigned", maxlength: 50 },
    version: { type: Number, default: 0, min: 0 },
    resolvedAt: { type: Date, default: null },
    events: { type: [eventSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);
incidentSchema.index({ status: 1, createdAt: -1 });
export const Incident = mongoose.model("Incident", incidentSchema);
