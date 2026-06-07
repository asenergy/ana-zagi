import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const memberSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    displayName: { type: String, required: true },
    role: { type: String, enum: ['client', 'contractor', 'admin'], required: true },
    joinedAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const phaseSchema = new Schema(
  {
    name: { type: String, required: true },
    percent: { type: Number, default: 0 },
    color: { type: String },
  },
  { _id: false },
);

const projectSchema = new Schema(
  {
    title: { type: String, required: true },
    location: { type: String, required: true },
    status: {
      type: String,
      enum: ['Active', 'Paused', 'Completed'],
      default: 'Active',
    },
    scheduleLabel: { type: String, default: 'On Schedule' },
    progressPercent: { type: Number, default: 0 },
    lastUpdated: { type: String, default: 'Just now' },
    phases: { type: [phaseSchema], default: [] },
    joinCode: { type: String, required: true, unique: true },
    createdByUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: { type: [memberSchema], default: [] },
  },
  { timestamps: true },
);

projectSchema.index({ 'members.userId': 1 });

type ProjectRaw = InferSchemaType<typeof projectSchema>;
export type ProjectDoc = HydratedDocument<ProjectRaw>;

export const Project: Model<ProjectRaw> =
  (mongoose.models.Project as Model<ProjectRaw>) ||
  mongoose.model<ProjectRaw>('Project', projectSchema);

export type ProjectJSON = {
  id: string;
  title: string;
  location: string;
  status: 'Active' | 'Paused' | 'Completed';
  scheduleLabel: string;
  progressPercent: number;
  lastUpdated: string;
  phases: { name: string; percent: number; color?: string }[];
  joinCode: string;
  createdByUserId: string;
  members: {
    userId: string;
    displayName: string;
    role: 'client' | 'contractor' | 'admin';
    joinedAt: string;
  }[];
};

export function toProjectJSON(doc: ProjectDoc): ProjectJSON {
  return {
    id: doc._id.toString(),
    title: doc.title,
    location: doc.location,
    status: (doc.status ?? 'Active') as ProjectJSON['status'],
    scheduleLabel: doc.scheduleLabel ?? 'On Schedule',
    progressPercent: doc.progressPercent ?? 0,
    lastUpdated: doc.lastUpdated ?? 'Just now',
    phases: (doc.phases ?? []).map((p) => ({
      name: p.name,
      percent: p.percent ?? 0,
      ...(p.color ? { color: p.color } : {}),
    })),
    joinCode: doc.joinCode,
    createdByUserId: doc.createdByUserId.toString(),
    members: (doc.members ?? []).map((m) => ({
      userId: m.userId.toString(),
      displayName: m.displayName,
      role: m.role as 'client' | 'contractor' | 'admin',
      joinedAt: new Date(m.joinedAt).toISOString(),
    })),
  };
}
