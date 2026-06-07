import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const userSchema = new Schema(
  {
    phoneCountryCode: { type: String, required: true },
    phoneNational: { type: String, required: true },
    phone: { type: String, required: true },
    businessName: { type: String, default: '' },
    role: {
      type: String,
      enum: ['client', 'contractor', 'admin'],
      default: null,
    },
    displayName: { type: String, default: 'Guest' },
    profileComplete: { type: Boolean, default: false },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userSchema.index({ phoneCountryCode: 1, phoneNational: 1 }, { unique: true });

type UserRaw = InferSchemaType<typeof userSchema>;
export type UserDoc = HydratedDocument<UserRaw>;

export const User: Model<UserRaw> =
  (mongoose.models.User as Model<UserRaw>) || mongoose.model<UserRaw>('User', userSchema);

export type UserJSON = {
  userId: string;
  phone: string;
  phoneCountryCode: string;
  phoneNational: string;
  businessName: string;
  role: 'client' | 'contractor' | 'admin' | null;
  displayName: string;
  profileComplete: boolean;
  verifiedAt: string | null;
};

export function toUserJSON(doc: UserDoc): UserJSON {
  return {
    userId: doc._id.toString(),
    phone: doc.phone,
    phoneCountryCode: doc.phoneCountryCode,
    phoneNational: doc.phoneNational,
    businessName: doc.businessName ?? '',
    role: (doc.role as UserJSON['role']) ?? null,
    displayName: doc.displayName ?? 'Guest',
    profileComplete: !!doc.profileComplete,
    verifiedAt: doc.verifiedAt ? new Date(doc.verifiedAt).toISOString() : null,
  };
}
