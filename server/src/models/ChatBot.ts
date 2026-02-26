import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatSessionDoc extends Document {
  owner: string;
  repo: string;
  branch: string;
  conversationHistory: ChatMessage[];
  projectContext: {
    requirements?: string;
    design?: string;
    testPlan?: string;
    deployment?: string;
    hld?: string;
    lld?: string;
    databaseSchema?: string;
    sequenceDiagram?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema<ChatMessage>({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const ChatSessionSchema = new Schema<ChatSessionDoc>({
  owner: { type: String, required: true },
  repo: { type: String, required: true },
  branch: { type: String, required: true },
  conversationHistory: [ChatMessageSchema],
  projectContext: {
    requirements: { type: String },
    design: { type: String },
    testPlan: { type: String },
    deployment: { type: String },
    hld: { type: String },
    lld: { type: String },
    databaseSchema: { type: String },
    sequenceDiagram: { type: String },
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Index for faster lookups
ChatSessionSchema.index({ owner: 1, repo: 1, branch: 1 });
ChatSessionSchema.index({ createdAt: -1 });

export const ChatSession: Model<ChatSessionDoc> =
  mongoose.models.ChatSession ||
  mongoose.model<ChatSessionDoc>('ChatSession', ChatSessionSchema);
