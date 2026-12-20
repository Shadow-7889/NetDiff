
import mongoose, { Schema, Document } from "mongoose";

export interface ILoginRateLimit extends Document {
  key: string;
  attempts: number;
  windowStartedAt: Date;
  blockedUntil: Date | null;
}

const LoginRateLimitSchema = new Schema<ILoginRateLimit>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    windowStartedAt: {
      type: Date,
      required: true,
    },
    blockedUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically delete rate-limit records after 15 minutes.
LoginRateLimitSchema.index(
  { windowStartedAt: 1 },
  { expireAfterSeconds: 900 }
);

const LoginRateLimit =
  mongoose.models.LoginRateLimit ||
  mongoose.model<ILoginRateLimit>(
    "LoginRateLimit",
    LoginRateLimitSchema
  );

export default LoginRateLimit;
