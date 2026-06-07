import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const siteUpdateSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    imageKey: { type: String, default: '' },
    weather: { type: String, default: '' },
    workersOnSite: { type: Number, default: 0 },
    timestampLabel: { type: String, default: '' },
  },
  { timestamps: true },
);

siteUpdateSchema.index({ projectId: 1, createdAt: -1 });

type SiteUpdateRaw = InferSchemaType<typeof siteUpdateSchema>;
export type SiteUpdateDoc = HydratedDocument<SiteUpdateRaw> & { createdAt: Date };

export const SiteUpdate: Model<SiteUpdateRaw> =
  (mongoose.models.SiteUpdate as Model<SiteUpdateRaw>) ||
  mongoose.model<SiteUpdateRaw>('SiteUpdate', siteUpdateSchema);

export type SiteUpdateJSON = {
  id: string;
  projectId: string;
  title: string;
  body: string;
  author: string;
  timestamp: string;
  imageUri?: string;
};

export function toSiteUpdateJSON(doc: SiteUpdateDoc, publicImageBase: string): SiteUpdateJSON {
  const timestamp = doc.timestampLabel || new Date(doc.createdAt).toISOString();
  return {
    id: doc._id.toString(),
    projectId: doc.projectId.toString(),
    title: doc.title,
    body: doc.body,
    author: doc.authorName,
    timestamp,
    ...(doc.imageKey ? { imageUri: `${publicImageBase}/${doc.imageKey}` } : {}),
  };
}
