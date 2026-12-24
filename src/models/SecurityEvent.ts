
import mongoose, { Schema, Document, Model } from "mongoose";

export type SecurityEventSeverity = "low" | "medium" | "high" | "critical";

export type SecurityEventStatus =
  | "new"
  | "investigating"
  | "resolved"
  | "dismissed";

export type SecurityEventSource =
  | "network"
  | "endpoint"
  | "system";

export type SecurityEventType =
  | "phishing_attempt"
  | "port_scan"
  | "failed_login"
  | "bandwidth_anomaly"
  | "malware_detected"
  | "suspicious_process"
  | "unknown_device"
  | "other";

export interface ISecurityEvent extends Document {
  eventId: string;
  labId: string;
  deviceId?: string;
  hostname?: string;
  source: SecurityEventSource;
  eventType: SecurityEventType;
  severity: SecurityEventSeverity;
  title: string;
  description: string;
  sourceIp?: string;
  destinationIp?: string;
  domain?: string;
  detectionDetails?: Record<string, unknown>;
  simulated: boolean;
  status: SecurityEventStatus;
  detectedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SecurityEventSchema = new Schema<ISecurityEvent>(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    labId: {
      type: String,
      required: true,
      trim: true,
    },
    deviceId: {
      type: String,
      trim: true,
    },
    hostname: {
      type: String,
      trim: true,
    },
    source: {
      type: String,
      enum: ["network", "endpoint", "system"],
      required: true,
    },
    eventType: {
      type: String,
      enum: [
        "phishing_attempt",
        "port_scan",
        "failed_login",
        "bandwidth_anomaly",
        "malware_detected",
        "suspicious_process",
        "unknown_device",
        "other",
      ],
      required: true,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    sourceIp: {
      type: String,
      trim: true,
    },
    destinationIp: {
      type: String,
      trim: true,
    },
    domain: {
      type: String,
      trim: true,
    },
    detectionDetails: {
      type: Schema.Types.Mixed,
      default: {},
    },
    simulated: {
      type: Boolean,
      required: true,
      default: true,
    },
    status: {
      type: String,
      enum: ["new", "investigating", "resolved", "dismissed"],
      default: "new",
    },
    detectedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true }
);

SecurityEventSchema.index({ labId: 1, detectedAt: -1 });
SecurityEventSchema.index({ labId: 1, severity: 1, status: 1 });

const SecurityEvent: Model<ISecurityEvent> =
  mongoose.models.SecurityEvent ||
  mongoose.model<ISecurityEvent>("SecurityEvent", SecurityEventSchema);

export default SecurityEvent;
