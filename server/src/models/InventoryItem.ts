import mongoose, {
  Schema,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from 'mongoose';

const inventorySchema = new Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, default: 0 },
    unit: { type: String, default: '' },
    status: {
      type: String,
      enum: ['In Stock', 'Low', 'Out'],
      default: 'In Stock',
    },
  },
  { timestamps: true },
);

type InventoryRaw = InferSchemaType<typeof inventorySchema>;
export type InventoryDoc = HydratedDocument<InventoryRaw>;

export const InventoryItem: Model<InventoryRaw> =
  (mongoose.models.InventoryItem as Model<InventoryRaw>) ||
  mongoose.model<InventoryRaw>('InventoryItem', inventorySchema);

export type InventoryJSON = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  status: 'In Stock' | 'Low' | 'Out';
};

export function toInventoryJSON(doc: InventoryDoc): InventoryJSON {
  return {
    id: doc._id.toString(),
    name: doc.name,
    quantity: doc.quantity ?? 0,
    unit: doc.unit ?? '',
    status: (doc.status as InventoryJSON['status']) ?? 'In Stock',
  };
}
