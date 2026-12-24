
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ShieldAlert,
  Download,
  RefreshCw,
  AlertCircle,
  FileBarChart,
  FileText,
} from "lucide-react";

interface SecurityEvent {
  _id: string;
  eventId: string;
  labId: string;
  deviceId?: string;
  hostname?: string;
  source: string;
  eventType: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "new" | "investigating" | "resolved" | "dismissed";
  title: string;
  description: string;
  sourceIp?: string;
  destinationIp?: string;
  domain?: string;
  detectedAt: string;
  simulated: boolean;
}

const severityLevels = ["critical", "high", "medium", "low"] as const;

function formatDate(value?: string) {
  if (!value) return "Unknown";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleString();
}

function addPDFHeader(
  doc: jsPDF,
  title: string,
  subtitle: string
) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(9, 24, 43);
  doc.rect(0, 0, pageWidth, 43, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.text("NetDiff", 14, 17);

  doc.setFontSize(14);
  doc.text(title, 14, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(190, 205, 220);
  doc.text(subtitle, 14, 36);
}

function addPDFFooter(doc: jsPDF) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      "NetDiff | Network Security Intelligence",
      14,
      pageHeight - 8
    );

    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - 14,
      pageHeight - 8,
      { align: "right" }
    );
  }
}

function generateSingleIncidentPDF(event: SecurityEvent) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedAt = new Date();

  addPDFHeader(
    doc,
    "Individual Security Incident Report",
    `Generated: ${generatedAt.toLocaleString()}`
  );

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);

  const titleLines = doc.splitTextToSize(
    event.title || "Security Incident",
    pageWidth - 28
  );

  doc.text(titleLines, 14, 56);

  const titleHeight = titleLines.length * 7;
  const detailsStartY = 62 + titleHeight;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);

  doc.text(
    `Event ID: ${event.eventId || event._id}`,
    14,
    detailsStartY
  );

  const rows = [
    ["Severity", event.severity.toUpperCase()],
    ["Status", event.status.toUpperCase()],
    ["Event Type", event.eventType.replaceAll("_", " ")],
    ["Lab", event.labId || "COMPUTER-LAB-1"],
    ["Device", event.hostname || event.deviceId || "Unknown"],
    ["Device ID", event.deviceId || "Not available"],
    ["Source", event.source || "Unknown"],
    ["Source IP", event.sourceIp || "Not available"],
    ["Destination IP", event.destinationIp || "Not available"],
    ["Domain", event.domain || "Not available"],
    ["Detected At", formatDate(event.detectedAt)],
    [
      "Classification",
      event.simulated
        ? "Simulated event"
        : "Non-simulated record; not independently verified",
    ],
    [
      "Description",
      event.description || "No description provided.",
    ],
  ];

  autoTable(doc, {
    startY: detailsStartY + 8,
    head: [["Incident Field", "Recorded Details"]],
    body: rows,
    theme: "grid",
    margin: {
      left: 14,
      right: 14,
      bottom: 20,
    },
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 4,
      overflow: "linebreak",
      valign: "top",
    },
    headStyles: {
      fillColor: [15, 65, 95],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    columnStyles: {
      0: {
        cellWidth: 43,
        fontStyle: "bold",
      },
      1: {
        cellWidth: "auto",
      },
    },
    alternateRowStyles: {
      fillColor: [240, 246, 250],
    },
  });

  addPDFFooter(doc);

  const safeId = (event.eventId || event._id).replace(
    /[^a-zA-Z0-9-_]/g,
    "-"
  );

  doc.save(`netdiff-incident-${safeId}.pdf`);
}

export default function SecurityIncidentReport() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [severity, setSeverity] = useState("All");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/security-events?labId=COMPUTER-LAB-1",
        {
          cache: "no-store",
          credentials: "same-origin",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load security incidents."
        );
      }

      setEvents(
        Array.isArray(data.events) ? data.events : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load security incidents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSeverity =
        severity === "All" || event.severity === severity;

      const matchesStatus =
        status === "All" || event.status === status;

      return matchesSeverity && matchesStatus;
    });
  }, [events, severity, status]);

  const criticalCount = events.filter(
    (event) => event.severity === "critical"
  ).length;

  function generateIncidentPDF() {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const generatedAt = new Date();

    const countSeverity = (level: string) =>
      filteredEvents.filter(
        (event) => event.severity === level
      ).length;

    addPDFHeader(
      doc,
      "Security Incident Report",
      `Generated: ${generatedAt.toLocaleString()}`
    );

    doc.setTextColor(90, 100, 115);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text("Lab: COMPUTER-LAB-1", 14, 51);

    doc.text(
      `Included: ${filteredEvents.length} of ${events.length} retrieved incidents`,
      pageWidth - 14,
      51,
      { align: "right" }
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text("Incident Summary", 14, 63);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    const summary = [
      `Total: ${filteredEvents.length}`,
      `Critical: ${countSeverity("critical")}`,
      `High: ${countSeverity("high")}`,
      `Medium: ${countSeverity("medium")}`,
      `Low: ${countSeverity("low")}`,
    ].join("   |   ");

    doc.text(summary, 14, 70);

    doc.text(
      `Filters: Severity = ${severity}; Status = ${status}`,
      14,
      77
    );

    const body = filteredEvents.map((event) => [
      event.eventId || event._id,
      `${event.title}\n${event.description}`,
      event.severity.toUpperCase(),
      event.status.toUpperCase(),
      event.hostname || event.deviceId || "Unknown",
      event.source,
      event.sourceIp || "Unknown",
      event.destinationIp || "Unknown",
      event.domain || "—",
      formatDate(event.detectedAt),
      event.simulated ? "Yes" : "No",
    ]);

    autoTable(doc, {
      startY: 84,
      head: [[
        "Event ID",
        "Incident / Description",
        "Severity",
        "Status",
        "Device",
        "Source",
        "Source IP",
        "Destination IP",
        "Domain",
        "Detected At",
        "Simulated",
      ]],
      body: body.length
        ? body
        : [[
            "—",
            "No incidents match the selected filters.",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
          ]],
      theme: "grid",
      margin: {
        top: 12,
        right: 10,
        bottom: 18,
        left: 10,
      },
      styles: {
        font: "helvetica",
        fontSize: 6.5,
        cellPadding: 2,
        overflow: "linebreak",
        valign: "middle",
      },
      headStyles: {
        fillColor: [15, 65, 95],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [240, 246, 250],
      },
      columnStyles: {
        0: { cellWidth: 23 },
        1: { cellWidth: 48 },
        2: { cellWidth: 14 },
        3: { cellWidth: 17 },
        4: { cellWidth: 22 },
        5: { cellWidth: 15 },
        6: { cellWidth: 21 },
        7: { cellWidth: 21 },
        8: { cellWidth: 20 },
        9: { cellWidth: 30 },
        10: { cellWidth: 13 },
      },
    });

    addPDFFooter(doc);

    doc.save(
      `netdiff-security-incidents-${generatedAt
        .toISOString()
        .slice(0, 10)}.pdf`
    );
  }

  const severityStyle: Record<string, string> = {
    low: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
    high: "border-orange-500/30 bg-orange-500/10 text-orange-300",
    critical: "border-red-500/30 bg-red-500/10 text-red-300",
  };

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-[#101a2b] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldAlert className="text-red-400" size={26} />

          <div>
            <h2 className="text-lg font-semibold">
              Security Incident Report
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Export all incidents together or download an individual alert.
            </p>
          </div>
        </div>

        <button
          onClick={loadEvents}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-[#0c1423] p-4">
          <p className="text-xs text-slate-400">
            Retrieved Incidents
          </p>
          <p className="mt-2 text-2xl font-bold">
            {loading ? "—" : events.length}
          </p>
        </div>

        <div className="rounded-lg bg-[#0c1423] p-4">
          <p className="text-xs text-slate-400">
            Filtered Incidents
          </p>
          <p className="mt-2 text-2xl font-bold text-cyan-400">
            {loading ? "—" : filteredEvents.length}
          </p>
        </div>

        <div className="rounded-lg bg-[#0c1423] p-4">
          <p className="text-xs text-slate-400">
            Critical Incidents
          </p>
          <p className="mt-2 text-2xl font-bold text-red-400">
            {loading ? "—" : criticalCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-2 block text-xs text-slate-400">
            Severity
          </label>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0c1423] px-4 py-2 text-sm"
          >
            <option value="All">All Severities</option>

            {severityLevels.map((level) => (
              <option key={level} value={level}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs text-slate-400">
            Status
          </label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#0c1423] px-4 py-2 text-sm"
          >
            <option value="All">All Statuses</option>
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>

        <button
          onClick={generateIncidentPDF}
          disabled={loading || !!error}
          className="flex items-center gap-2 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-50"
        >
          <FileBarChart size={17} />
          <Download size={16} />
          Export All Incident PDFs
        </button>
      </div>

      <div className="border-t border-slate-800 pt-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="font-semibold">
            Individual Security Alerts
          </h3>

          <span className="text-xs text-slate-500">
            {filteredEvents.length} alerts
          </span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-slate-400">
            Loading security incidents...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#0c1423] p-8 text-center text-sm text-slate-500">
            No security incidents match the selected filters.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEvents.map((event) => (
              <article
                key={event.eventId || event._id}
                className="rounded-xl border border-slate-800 bg-[#0c1423] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2 py-1 text-xs font-bold uppercase ${
                          severityStyle[event.severity] ||
                          severityStyle.low
                        }`}
                      >
                        {event.severity}
                      </span>

                      <span className="rounded-md bg-slate-800 px-2 py-1 text-xs capitalize text-slate-300">
                        {event.status}
                      </span>
                    </div>

                    <h4 className="mt-3 font-semibold text-white">
                      {event.title}
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {event.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span>
                        Device: {event.hostname || event.deviceId || "Unknown"}
                      </span>

                      <span>
                        Source IP: {event.sourceIp || "Unknown"}
                      </span>

                      <span>
                        Detected: {formatDate(event.detectedAt)}
                      </span>
                    </div>

                    <p className="mt-2 break-all text-xs text-slate-600">
                      Event ID: {event.eventId || event._id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => generateSingleIncidentPDF(event)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                  >
                    <FileText size={15} />
                    Download Alert PDF
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500">
        The API currently returns at most the latest 100 incidents.
        Individual PDFs contain one selected incident; the combined
        PDF contains all retrieved incidents matching the selected filters.
      </p>
    </section>
  );
}
