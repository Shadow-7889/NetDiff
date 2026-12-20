
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Snapshot from "@/models/Snapshot";
import Comparison from "@/models/Comparison";
import { requireAdmin } from "@/lib/requireAdmin";
import { requireSameOrigin } from "@/lib/requireSameOrigin";

function getDeviceKey(device: {
  macAddress?: string;
  hostname: string;
}) {
  return (
    device.macAddress?.trim().toLowerCase() ||
    device.hostname.trim().toLowerCase()
  );
}

export async function GET(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    await connectDB();

    const comparisons = await Comparison.find()
      .sort({ createdAt: -1 })
      .populate("baselineSnapshot", "snapshotId name")
      .populate("currentSnapshot", "snapshotId name")
      .lean();

    return NextResponse.json({
      success: true,
      count: comparisons.length,
      comparisons,
    });
  } catch (error) {
    console.error("Get comparisons error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve comparisons" },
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
    const { baselineSnapshotId, currentSnapshotId } = body;

    if (!baselineSnapshotId || !currentSnapshotId) {
      return NextResponse.json(
        {
          success: false,
          message: "Both snapshot IDs are required",
        },
        { status: 400 }
      );
    }

    if (baselineSnapshotId === currentSnapshotId) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select two different snapshots",
        },
        { status: 400 }
      );
    }

    const [baseline, current] = await Promise.all([
      Snapshot.findById(baselineSnapshotId).lean(),
      Snapshot.findById(currentSnapshotId).lean(),
    ]);

    if (!baseline || !current) {
      return NextResponse.json(
        {
          success: false,
          message: "One or both snapshots were not found",
        },
        { status: 404 }
      );
    }

    const oldDevices = new Map(
      baseline.devices.map((device) => [
        getDeviceKey(device),
        device,
      ])
    );

    const newDevices = new Map(
      current.devices.map((device) => [
        getDeviceKey(device),
        device,
      ])
    );

    const changes = [];

    let addedDevices = 0;
    let removedDevices = 0;
    let modifiedDevices = 0;

    for (const [key, device] of newDevices) {
      const previous = oldDevices.get(key);

      if (!previous) {
        addedDevices++;

        changes.push({
          hostname: device.hostname,
          changeType: "added" as const,
          ipAddress: device.ipAddress,
          details: "New device discovered in the network",
        });

        continue;
      }

      const changedFields: string[] = [];

      const fields = [
        "hostname",
        "ipAddress",
        "macAddress",
        "operatingSystem",
        "deviceType",
        "status",
      ] as const;

      for (const field of fields) {
        if ((previous[field] || "") !== (device[field] || "")) {
          changedFields.push(field);
        }
      }

      if (changedFields.length > 0) {
        modifiedDevices++;

        changes.push({
          hostname: device.hostname,
          changeType: "modified" as const,
          ipAddress: device.ipAddress,
          previousIpAddress: previous.ipAddress,
          changedFields,
          details: `Changed properties: ${changedFields.join(", ")}`,
        });
      }
    }

    for (const [key, device] of oldDevices) {
      if (!newDevices.has(key)) {
        removedDevices++;

        changes.push({
          hostname: device.hostname,
          changeType: "removed" as const,
          ipAddress: device.ipAddress,
          details: "Device missing from the newer snapshot",
        });
      }
    }

    const comparison = await Comparison.create({
      comparisonId: `COMP-${Date.now()}`,
      name: `${baseline.name} vs ${current.name}`,
      baselineSnapshot: baseline._id,
      currentSnapshot: current._id,
      addedDevices,
      removedDevices,
      modifiedDevices,
      changes,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Network comparison completed",
        comparison,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Comparison error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to compare snapshots",
      },
      { status: 500 }
    );
  }
}
