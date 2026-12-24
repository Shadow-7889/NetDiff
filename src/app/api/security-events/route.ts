
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SecurityEvent, {
  SecurityEventSeverity,
  SecurityEventStatus,
  SecurityEventSource,
  SecurityEventType,
} from "@/models/SecurityEvent";
import { requireAdmin } from "@/lib/requireAdmin";
import { requireSameOrigin } from "@/lib/requireSameOrigin";
import { randomUUID } from "node:crypto";

const SEVERITIES = ["low", "medium", "high", "critical"];
const STATUSES = ["new", "investigating", "resolved", "dismissed"];
const SOURCES = ["network", "endpoint", "system"];
const EVENT_TYPES = [
  "phishing_attempt",
  "port_scan",
  "failed_login",
  "bandwidth_anomaly",
  "malware_detected",
  "suspicious_process",
  "unknown_device",
  "other",
];

export async function GET(request: NextRequest) {
  try {
    const unauthorized = await requireAdmin(request);
    if (unauthorized) return unauthorized;

    await connectDB();

    const params = request.nextUrl.searchParams;

    const labId = params.get("labId") || "COMPUTER-LAB-1";
    const severity = params.get("severity");
    const status = params.get("status");
    const source = params.get("source");
    const eventType = params.get("eventType");

    if (severity && !SEVERITIES.includes(severity)) {
      return NextResponse.json(
        { success: false, message: "Invalid severity filter." },
        { status: 400 }
      );
    }

    if (status && !STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid status filter." },
        { status: 400 }
      );
    }

    if (source && !SOURCES.includes(source)) {
      return NextResponse.json(
        { success: false, message: "Invalid source filter." },
        { status: 400 }
      );
    }

    if (eventType && !EVENT_TYPES.includes(eventType)) {
      return NextResponse.json(
        { success: false, message: "Invalid event type filter." },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = {
      labId,
    };

    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    if (source) filter.source = source;
    if (eventType) filter.eventType = eventType;

    const events = await SecurityEvent.find(filter)
      .sort({ detectedAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Security events GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve security events.",
      },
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

    const body = await request.json();

    const {
      labId,
      deviceId,
      hostname,
      source,
      eventType,
      severity,
      title,
      description,
      sourceIp,
      destinationIp,
      domain,
      detectionDetails,
    } = body;

    if (
      typeof labId !== "string" ||
      !labId.trim() ||
      labId.length > 100 ||
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 150 ||
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 2000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing or invalid required event fields.",
        },
        { status: 400 }
      );
    }

    if (
      !SOURCES.includes(source) ||
      !EVENT_TYPES.includes(eventType) ||
      !SEVERITIES.includes(severity)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid event source, type, or severity.",
        },
        { status: 400 }
      );
    }

    const optionalFields = [
      deviceId,
      hostname,
      sourceIp,
      destinationIp,
      domain,
    ];

    if (
      optionalFields.some(
        (value) =>
          value !== undefined &&
          (typeof value !== "string" || value.length > 255)
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid optional event field.",
        },
        { status: 400 }
      );
    }

    if (
      detectionDetails !== undefined &&
      (
        typeof detectionDetails !== "object" ||
        detectionDetails === null ||
        Array.isArray(detectionDetails) ||
        JSON.stringify(detectionDetails).length > 4000
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid detection details.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const event = await SecurityEvent.create({
      eventId: randomUUID(),
      labId: labId.trim(),
      deviceId,
      hostname,
      source: source as SecurityEventSource,
      eventType: eventType as SecurityEventType,
      severity: severity as SecurityEventSeverity,
      title: title.trim(),
      description: description.trim(),
      sourceIp,
      destinationIp,
      domain,
      detectionDetails: detectionDetails || {},
      simulated: true,
      status: "new" as SecurityEventStatus,
      detectedAt: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Simulated security event created.",
        event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Security events POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create security event.",
      },
      { status: 500 }
    );
  }
}
