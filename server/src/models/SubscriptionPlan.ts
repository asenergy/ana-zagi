import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const subscriptionPlanSchema = new Schema(
  {
    slug: { type: String, required: true },
    audience: { type: String, enum: ['client', 'contractor'], required: true },
    name: { type: String, required: true },
    price: { type: String, required: true },
    features: { type: [String], default: [] },
    tagline: { type: String, default: '' },
    icon: { type: String, default: '' },
    highlighted: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

subscriptionPlanSchema.index({ audience: 1, slug: 1 }, { unique: true });

type SubscriptionPlanRaw = InferSchemaType<typeof subscriptionPlanSchema>;
export type SubscriptionPlanDoc = HydratedDocument<SubscriptionPlanRaw>;

export const SubscriptionPlan: Model<SubscriptionPlanRaw> =
  (mongoose.models.SubscriptionPlan as Model<SubscriptionPlanRaw>) ||
  mongoose.model<SubscriptionPlanRaw>('SubscriptionPlan', subscriptionPlanSchema);

export type ClientPlanJSON = {
  id: string;
  name: string;
  price: string;
  features: string[];
};

export type ContractorPlanJSON = {
  id: string;
  name: string;
  price: string;
  tagline: string;
  features: string[];
  icon: 'verified-user' | 'campaign' | 'star';
  highlighted?: boolean;
};

export function toClientPlanJSON(doc: SubscriptionPlanDoc): ClientPlanJSON {
  return {
    id: doc.slug,
    name: doc.name,
    price: doc.price,
    features: doc.features ?? [],
  };
}

export function toContractorPlanJSON(doc: SubscriptionPlanDoc): ContractorPlanJSON {
  const icon = (doc.icon || 'star') as ContractorPlanJSON['icon'];
  return {
    id: doc.slug,
    name: doc.name,
    price: doc.price,
    tagline: doc.tagline ?? '',
    features: doc.features ?? [],
    icon,
    ...(doc.highlighted ? { highlighted: true } : {}),
  };
}
