import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const verificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    submittedAtLabel: { type: String, default: 'Just now' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

type VerificationRaw = InferSchemaType<typeof verificationSchema>;
export type VerificationDoc = HydratedDocument<VerificationRaw>;

export const VerificationRequest: Model<VerificationRaw> =
  (mongoose.models.VerificationRequest as Model<VerificationRaw>) ||
  mongoose.model<VerificationRaw>('VerificationRequest', verificationSchema);

export type VerificationJSON = {
  id: string;
  userId: string;
  name: string;
  role: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
};

export function toVerificationJSON(doc: VerificationDoc): VerificationJSON {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    name: doc.name,
    role: doc.role,
    submittedAt: doc.submittedAtLabel ?? 'Just now',
    status: doc.status as VerificationJSON['status'],
  };
}
