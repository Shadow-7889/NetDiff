
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Device from "@/models/Device";
import { requireAdmin } from "@/lib/requireAdmin";
import { requireSameOrigin } from "@/lib/requireSameOrigin";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    await connectDB();

    const devices = await Device.find().sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: devices.length,
      devices,
    });
  } catch (error) {
    console.error("Get devices error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve devices" },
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

    const {
      hostname,
      ipAddress,
      macAddress,
      operatingSystem,
      deviceType,
      status,
    } = body;

    if (
      typeof hostname !== "string" ||
      !hostname.trim() ||
      typeof ipAddress !== "string" ||
      !ipAddress.trim() ||
      typeof deviceType !== "string" ||
      !deviceType.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Hostname, IP address and device type are required",
        },
        { status: 400 }
      );
    }

    const device = await Device.create({
      hostname: hostname.trim(),
      ipAddress: ipAddress.trim(),
      macAddress,
      operatingSystem,
      deviceType: deviceType.trim(),
      status,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Device added successfully",
        device,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create device error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add device" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const originError = requireSameOrigin(request);
  if (originError) return originError;

  try {
    await connectDB();

    const body = await request.json();
    const { id, ...updates } = body;

    if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json(
        { success: false, message: "A valid device ID is required" },
        { status: 400 }
      );
    }

    const allowedFields = [
      "hostname",
      "ipAddress",
      "macAddress",
      "operatingSystem",
      "deviceType",
      "status",
    ];

    const cleanUpdates: Record<string, string> = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        if (typeof updates[field] !== "string") {
          return NextResponse.json(
            { success: false, message: `Invalid ${field}` },
            { status: 400 }
          );
        }

        cleanUpdates[field] = updates[field].trim();
      }
    }

    if (
      cleanUpdates.status &&
      !["active", "inactive", "unknown"].includes(cleanUpdates.status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid device status" },
        { status: 400 }
      );
    }

    if (
      cleanUpdates.hostname !== undefined &&
      !cleanUpdates.hostname
    ) {
      return NextResponse.json(
        { success: false, message: "Hostname cannot be empty" },
        { status: 400 }
      );
    }

    if (
      cleanUpdates.ipAddress !== undefined &&
      !cleanUpdates.ipAddress
    ) {
      return NextResponse.json(
        { success: false, message: "IP address cannot be empty" },
        { status: 400 }
      );
    }

    if (
      cleanUpdates.deviceType !== undefined &&
      !cleanUpdates.deviceType
    ) {
      return NextResponse.json(
        { success: false, message: "Device type cannot be empty" },
        { status: 400 }
      );
    }

    if (Object.keys(cleanUpdates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields supplied" },
        { status: 400 }
      );
    }

    const device = await Device.findByIdAndUpdate(
      id,
      { $set: cleanUpdates },
      { new: true, runValidators: true }
    );

    if (!device) {
      return NextResponse.json(
        { success: false, message: "Device not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Device updated successfully",
      device,
    });
  } catch (error) {
    console.error("Update device error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update device" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const originError = requireSameOrigin(request);
  if (originError) return originError;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json(
        { success: false, message: "A valid device ID is required" },
        { status: 400 }
      );
    }

    const device = await Device.findByIdAndDelete(id);

    if (!device) {
      return NextResponse.json(
        { success: false, message: "Device not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Device deleted successfully",
    });
  } catch (error) {
    console.error("Delete device error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete device" },
      { status: 500 }
    );
  }
}
