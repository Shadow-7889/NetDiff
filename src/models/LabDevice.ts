
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILabDevice extends Document {
  labId: string;
  deviceId: string;
  hostname: string;
  ipAddress: string;
  macAddress?: string;
  operatingSystem?: string;
  deviceType: string;
  status: "active" | "inactive" | "unknown";
  source: "simulation" | "agent";
  lastSeen?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LabDeviceSchema = new Schema<ILabDevice>(
  {
    labId: {
      type: String,
      required: true,
      trim: true,
    },
    deviceId: {
      type: String,
      required: true,
      trim: true,
    },
    hostname: {
      type: String,
      required: true,
      trim: true,
    },
    ipAddress: {
      type: String,
      required: true,
      trim: true,
    },
    macAddress: {
      type: String,
      trim: true,
    },
    operatingSystem: {
      type: String,
      trim: true,
    },
    deviceType: {
      type: String,
      required: true,
      default: "Workstation",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "unknown"],
      default: "unknown",
    },
    source: {
      type: String,
      enum: ["simulation", "agent"],
      required: true,
      default: "simulation",
    },
    lastSeen: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

LabDeviceSchema.index(
  { labId: 1, deviceId: 1 },
  { unique: true }
);

const LabDevice: Model<ILabDevice> =
  mongoose.models.LabDevice ||
  mongoose.model<ILabDevice>("LabDevice", LabDeviceSchema);

export default LabDevice;
