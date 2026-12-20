
import mongoose, { Schema, Document, Model } from "mongoose";

interface DeviceChange {
  hostname: string;
  changeType: "added" | "removed" | "modified";
  ipAddress: string;
  previousIpAddress?: string;
  changedFields?: string[];
  details: string;
}

export interface IComparison extends Document {
  comparisonId: string;
  name: string;
  baselineSnapshot: mongoose.Types.ObjectId;
  currentSnapshot: mongoose.Types.ObjectId;
  addedDevices: number;
  removedDevices: number;
  modifiedDevices: number;
  changes: DeviceChange[];
  createdAt: Date;
}

const DeviceChangeSchema = new Schema<DeviceChange>(
  {
    hostname: { type: String, required: true },
    changeType: {
      type: String,
      enum: ["added", "removed", "modified"],
      required: true,
    },
    ipAddress: { type: String, required: true },
    previousIpAddress: String,
    changedFields: [String],
    details: { type: String, required: true },
  },
  { _id: false }
);

const ComparisonSchema = new Schema<IComparison>(
  {
    comparisonId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    baselineSnapshot: {
      type: Schema.Types.ObjectId,
      ref: "Snapshot",
      required: true,
    },
    currentSnapshot: {
      type: Schema.Types.ObjectId,
      ref: "Snapshot",
      required: true,
    },
    addedDevices: { type: Number, default: 0 },
    removedDevices: { type: Number, default: 0 },
    modifiedDevices: { type: Number, default: 0 },
    changes: {
      type: [DeviceChangeSchema],
      default: [],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Comparison: Model<IComparison> =
  mongoose.models.Comparison ||
  mongoose.model<IComparison>("Comparison", ComparisonSchema);

export default Comparison;
