
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDevice extends Document {
  hostname: string;
  ipAddress: string;
  macAddress?: string;
  operatingSystem?: string;
  deviceType: string;
  status: "active" | "inactive" | "unknown";
  lastSeen?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceSchema = new Schema<IDevice>(
  {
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
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "unknown"],
      default: "unknown",
    },
    lastSeen: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Device: Model<IDevice> =
  mongoose.models.Device ||
  mongoose.model<IDevice>("Device", DeviceSchema);

export default Device;
