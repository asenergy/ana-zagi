import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const chatMessageSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    text: { type: String, required: true },
    timestampLabel: { type: String, default: '' },
  },
  { timestamps: true },
);

chatMessageSchema.index({ projectId: 1, createdAt: 1 });

type ChatMessageRaw = InferSchemaType<typeof chatMessageSchema>;
export type ChatMessageDoc = HydratedDocument<ChatMessageRaw> & { createdAt: Date };

export const ChatMessage: Model<ChatMessageRaw> =
  (mongoose.models.ChatMessage as Model<ChatMessageRaw>) ||
  mongoose.model<ChatMessageRaw>('ChatMessage', chatMessageSchema);

export type ChatMessageJSON = {
  id: string;
  projectId: string;
  sender: string;
  senderId: string;
  text: string;
  timestamp: string;
};

export function toChatMessageJSON(doc: ChatMessageDoc): ChatMessageJSON {
  return {
    id: doc._id.toString(),
    projectId: doc.projectId.toString(),
    sender: doc.senderName,
    senderId: doc.senderId.toString(),
    text: doc.text,
    timestamp: doc.timestampLabel || new Date(doc.createdAt).toISOString(),
  };
}
