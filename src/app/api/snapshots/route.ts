
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Device from "@/models/Device";
import Snapshot from "@/models/Snapshot";
import { requireAdmin } from "@/lib/requireAdmin";
import { requireSameOrigin } from "@/lib/requireSameOrigin";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    await connectDB();

    const snapshots = await Snapshot.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: snapshots.length,
      snapshots,
    });
  } catch (error) {
    console.error("Get snapshots error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve snapshots" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const originError = requireSameOrigin(request);
  if (originError) return originError;

  try {
    await connectDB();

    const body = await request.json();
    const name =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : "Network Snapshot";

    if (name.length > 100) {
      return NextResponse.json(
        { success: false, message: "Snapshot name is too long" },
        { status: 400 }
      );
    }

    const devices = await Device.find().lean();

    const snapshot = await Snapshot.create({
      snapshotId: `SNAP-${Date.now()}`,
      name,
      devices: devices.map((device) => ({
        hostname: device.hostname,
        ipAddress: device.ipAddress,
        macAddress: device.macAddress,
        operatingSystem: device.operatingSystem,
        deviceType: device.deviceType,
        status: device.status,
      })),
      deviceCount: devices.length,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Network snapshot created successfully",
        snapshot,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create snapshot error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create snapshot" },
      { status: 500 }
    );
  }
}
