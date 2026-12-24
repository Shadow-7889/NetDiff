
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual, randomUUID } from "node:crypto";
import connectDB from "@/lib/mongodb";
import SecurityEvent from "@/models/SecurityEvent";

const ALLOWED_SOURCES = ["network", "endpoint", "system"];
const ALLOWED_TYPES = [
  "phishing_attempt",
  "port_scan",
  "failed_login",
  "bandwidth_anomaly",
  "malware_detected",
  "suspicious_process",
  "unknown_device",
  "other",
];
const ALLOWED_SEVERITIES = ["low", "medium", "high", "critical"];

function validToken(candidate: string, expected: string): boolean {
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);

  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  );
}

function validText(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

export async function POST(request: NextRequest) {
  try {
    const expectedToken = process.env.NETDIFF_SIMULATOR_TOKEN;

    if (!expectedToken) {
      return NextResponse.json(
        { success: false, message: "Simulator API is not configured." },
        { status: 503 }
      );
    }

    const authorization = request.headers.get("authorization") || "";
    const candidateToken = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!candidateToken || !validToken(candidateToken, expectedToken)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized simulator." },
        { status: 401 }
      );
    }

    const rawBody = await request.text();

    if (Buffer.byteLength(rawBody, "utf8") > 32 * 1024) {
      return NextResponse.json(
        { success: false, message: "Request body is too large." },
        { status: 413 }
      );
    }

    let body: { events?: unknown };

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.events) || body.events.length < 1 || body.events.length > 10) {
      return NextResponse.json(
        { success: false, message: "Send between 1 and 10 events." },
        { status: 400 }
      );
    }

    const preparedEvents = [];

    for (const event of body.events) {
      if (!event || typeof event !== "object" || Array.isArray(event)) {
        return NextResponse.json(
          { success: false, message: "Invalid event format." },
          { status: 400 }
        );
      }

      const item = event as Record<string, unknown>;

      if (
        item.labId !== "COMPUTER-LAB-1" ||
        !ALLOWED_SOURCES.includes(item.source as string) ||
        !ALLOWED_TYPES.includes(item.eventType as string) ||
        !ALLOWED_SEVERITIES.includes(item.severity as string) ||
        !validText(item.title, 150) ||
        !validText(item.description, 2000)
      ) {
        return NextResponse.json(
          { success: false, message: "An event contains invalid or unsupported fields." },
          { status: 400 }
        );
      }

      const optionalFields = [
        ["deviceId", 100],
        ["hostname", 150],
        ["sourceIp", 100],
        ["destinationIp", 100],
        ["domain", 253],
      ] as const;

      for (const [field, maxLength] of optionalFields) {
        if (
          item[field] !== undefined &&
          item[field] !== null &&
          (typeof item[field] !== "string" ||
            (item[field] as string).length > maxLength)
        ) {
          return NextResponse.json(
            { success: false, message: `Invalid ${field} field.` },
            { status: 400 }
          );
        }
      }

      if (
        item.detectionDetails !== undefined &&
        (
          !item.detectionDetails ||
          typeof item.detectionDetails !== "object" ||
          Array.isArray(item.detectionDetails) ||
          Buffer.byteLength(JSON.stringify(item.detectionDetails), "utf8") > 4096
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid detectionDetails field." },
          { status: 400 }
        );
      }

      preparedEvents.push({
        eventId: randomUUID(),
        labId: "COMPUTER-LAB-1",
        deviceId: item.deviceId,
        hostname: item.hostname,
        source: item.source,
        eventType: item.eventType,
        severity: item.severity,
        title: item.title,
        description: item.description,
        sourceIp: item.sourceIp,
        destinationIp: item.destinationIp,
        domain: item.domain,
        detectionDetails: item.detectionDetails || {},
        simulated: true,
        status: "new",
        detectedAt: new Date(),
      });
    }

    await connectDB();

    const savedEvents = await SecurityEvent.insertMany(preparedEvents);

    return NextResponse.json(
      {
        success: true,
        message: "Simulated security events received successfully.",
        count: savedEvents.length,
        events: savedEvents.map((event) => ({
          eventId: event.eventId,
          title: event.title,
          severity: event.severity,
          hostname: event.hostname,
        })),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Simulator event ingestion error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to process simulator events." },
      { status: 500 }
    );
  }
}
