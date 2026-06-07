import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';
import { publicImageBase } from '../config.js';

const portfolioItemSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    buildingTypeId: { type: String, required: true },
    location: { type: String, required: true },
    year: { type: String, required: true },
    description: { type: String, default: '' },
    imageKey: { type: String, default: '' },
  },
  { _id: false },
);

const certificationSchema = new Schema(
  {
    name: { type: String, required: true },
    issuer: { type: String },
    year: { type: String },
  },
  { _id: false },
);

const contractorProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    headline: { type: String, default: '' },
    bio: { type: String, default: '' },
    expertise: { type: [String], default: [] },
    serviceAreas: { type: [String], default: [] },
    yearsExperience: { type: Number, default: 0 },
    portfolioItems: { type: [portfolioItemSchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
  },
  { timestamps: true },
);

type ContractorProfileRaw = InferSchemaType<typeof contractorProfileSchema>;
export type ContractorProfileDoc = HydratedDocument<ContractorProfileRaw>;

export const ContractorProfile: Model<ContractorProfileRaw> =
  (mongoose.models.ContractorProfile as Model<ContractorProfileRaw>) ||
  mongoose.model<ContractorProfileRaw>('ContractorProfile', contractorProfileSchema);

export type PortfolioItemJSON = {
  id: string;
  title: string;
  buildingTypeId: string;
  location: string;
  year: string;
  description: string;
  imageUri?: string;
};

export type ContractorProfileJSON = {
  headline: string;
  bio: string;
  expertise: string[];
  serviceAreas: string[];
  yearsExperience: number;
  portfolioItems: PortfolioItemJSON[];
  certifications: { name: string; issuer?: string; year?: string }[];
};

export function toContractorProfileJSON(doc: ContractorProfileDoc): ContractorProfileJSON {
  const base = publicImageBase();
  return {
    headline: doc.headline ?? '',
    bio: doc.bio ?? '',
    expertise: doc.expertise ?? [],
    serviceAreas: doc.serviceAreas ?? [],
    yearsExperience: doc.yearsExperience ?? 0,
    portfolioItems: (doc.portfolioItems ?? []).map((p) => ({
      id: p.id,
      title: p.title,
      buildingTypeId: p.buildingTypeId,
      location: p.location,
      year: p.year,
      description: p.description ?? '',
      ...(p.imageKey ? { imageUri: `${base}/${p.imageKey}` } : {}),
    })),
    certifications: (doc.certifications ?? []).map((c) => ({
      name: c.name,
      ...(c.issuer ? { issuer: c.issuer } : {}),
      ...(c.year ? { year: c.year } : {}),
    })),
  };
}
