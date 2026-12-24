
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import LabDevice from "@/models/LabDevice";
import { requireAdmin } from "@/lib/requireAdmin";
import { requireSameOrigin } from "@/lib/requireSameOrigin";

export async function POST(request: NextRequest) {
  try {
    const unauthorized = await requireAdmin(request);
    if (unauthorized) return unauthorized;

    const originError = requireSameOrigin(request);
    if (originError) return originError;

    await connectDB();

    const labId =
      request.nextUrl.searchParams.get("labId") ||
      "COMPUTER-LAB-1";

    // Fetch only simulated devices.
    const devices = await LabDevice.find({
      labId,
      source: "simulation",
    })
      .select("_id status")
      .lean();

    if (devices.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No simulated devices found.",
        changed: 0,
      });
    }

    // Approximately 10% of devices change status.
    const selectedDevices = devices.filter(
      () => Math.random() < 0.10
    );

    // Ensure at least one device changes per cycle.
    if (selectedDevices.length === 0) {
      const randomIndex = Math.floor(
        Math.random() * devices.length
      );

      selectedDevices.push(devices[randomIndex]);
    }

    let changed = 0;

    // Update devices individually to keep TypeScript types safe.
    for (const device of selectedDevices) {
      const newStatus: "active" | "inactive" =
        device.status === "active" ? "inactive" : "active";

      const filter = {
        _id: device._id,
        source: "simulation" as const,
      };

      let result;

      if (newStatus === "active") {
        result = await LabDevice.updateOne(filter, {
          $set: {
            status: newStatus,
            lastSeen: new Date(),
          },
        });
      } else {
        result = await LabDevice.updateOne(filter, {
          $set: {
            status: newStatus,
          },
        });
      }

      changed += result.modifiedCount;
    }

    return NextResponse.json({
      success: true,
      message: "Simulated device statuses updated.",
      totalDevices: devices.length,
      changed,
    });
  } catch (error) {
    console.error("Simulation status update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update simulated device statuses.",
      },
      { status: 500 }
    );
  }
}
