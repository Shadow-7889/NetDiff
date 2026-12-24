
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import LabDevice from "@/models/LabDevice";
import { requireAdmin } from "@/lib/requireAdmin";
import { requireSameOrigin } from "@/lib/requireSameOrigin";

export async function GET(request: NextRequest) {
  try {
    const unauthorized = await requireAdmin(request);
    if (unauthorized) return unauthorized;

    await connectDB();

    const labId = request.nextUrl.searchParams.get("labId");

    const filter = labId ? { labId } : {};

    const devices = await LabDevice.find(filter)
      .sort({ deviceId: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: devices.length,
      devices,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to fetch lab devices" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const unauthorized = await requireAdmin(request);
    if (unauthorized) return unauthorized;

    const originError = requireSameOrigin(request);
    if (originError) return originError;

    await connectDB();

    const body = await request.json();
    const { labId, devices } = body;

    if (
      typeof labId !== "string" ||
      !labId.trim() ||
      !Array.isArray(devices) ||
      devices.length === 0 ||
      devices.length > 100
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid lab device data" },
        { status: 400 }
      );
    }

    for (const device of devices) {
      if (
        typeof device.device_id !== "string" ||
        typeof device.hostname !== "string" ||
        typeof device.ip_address !== "string" ||
        !device.device_id.trim() ||
        !device.hostname.trim() ||
        !device.ip_address.trim()
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid device fields" },
          { status: 400 }
        );
      }
    }

    const operations = devices.map((device) => ({
      updateOne: {
        filter: {
          labId: labId.trim(),
          deviceId: device.device_id.trim(),
        },
        update: {
          $set: {
            hostname: device.hostname.trim(),
            ipAddress: device.ip_address.trim(),
            macAddress: device.mac_address,
            operatingSystem: device.operating_system,
            deviceType: "Workstation",
            status:
              device.status === "online"
                ? "active"
                : device.status === "offline"
                  ? "inactive"
                  : "unknown",
            source: "simulation",
            lastSeen: new Date(),
          },
          $setOnInsert: {
            labId: labId.trim(),
            deviceId: device.device_id.trim(),
          },
        },
        upsert: true,
      },
    }));

    const result = await LabDevice.bulkWrite(operations);

    return NextResponse.json({
      success: true,
      message: "Lab devices processed successfully",
      inserted: result.upsertedCount,
      updated: result.modifiedCount,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to save lab devices" },
      { status: 500 }
    );
  }
}
