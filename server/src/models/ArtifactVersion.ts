import mongoose, { Schema, Document, Model } from "mongoose";

export type ArtifactType = "docs" | "diagrams";

export interface ArtifactVersionDoc extends Document {
  owner: string;
  repo: string;
  branch: string;
  commitSha: string;
  artifactType: ArtifactType;
  payload: Record<string, unknown>;
  source: string;
  createdAt: Date;
}

const ArtifactVersionSchema = new Schema<ArtifactVersionDoc>({
  owner: { type: String, required: true, index: true },
  repo: { type: String, required: true, index: true },
  branch: { type: String, required: true, index: true },
  commitSha: { type: String, required: true, index: true },
  artifactType: { type: String, enum: ["docs", "diagrams"], required: true, index: true },
  payload: { type: Schema.Types.Mixed, required: true },
  source: { type: String, default: "manual" },
  createdAt: { type: Date, default: Date.now, index: true },
});

ArtifactVersionSchema.index({ owner: 1, repo: 1, branch: 1, artifactType: 1, createdAt: -1 });

export const ArtifactVersion: Model<ArtifactVersionDoc> =
  mongoose.models.ArtifactVersion ||
  mongoose.model<ArtifactVersionDoc>("ArtifactVersion", ArtifactVersionSchema);
