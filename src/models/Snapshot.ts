
import mongoose, { Schema, Document, Model } from "mongoose";

interface SnapshotDevice {
  hostname: string;
  ipAddress: string;
  macAddress?: string;
  operatingSystem?: string;
  deviceType: string;
  status: "active" | "inactive" | "unknown";
}

export interface ISnapshot extends Document {
  snapshotId: string;
  name: string;
  devices: SnapshotDevice[];
  deviceCount: number;
  createdAt: Date;
}

const SnapshotDeviceSchema = new Schema<SnapshotDevice>(
  {
    hostname: { type: String, required: true },
    ipAddress: { type: String, required: true },
    macAddress: String,
    operatingSystem: String,
    deviceType: { type: String, required: true },
    status: {
      type: String,
      enum: ["active", "inactive", "unknown"],
      default: "unknown",
    },
  },
  { _id: false }
);

const SnapshotSchema = new Schema<ISnapshot>(
  {
    snapshotId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    devices: {
      type: [SnapshotDeviceSchema],
      default: [],
    },
    deviceCount: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const Snapshot: Model<ISnapshot> =
  mongoose.models.Snapshot ||
  mongoose.model<ISnapshot>("Snapshot", SnapshotSchema);

export default Snapshot;
