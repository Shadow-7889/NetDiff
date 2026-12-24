
"use client";

import { useEffect, useMemo, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import SecurityIncidentReport from "@/Components/reports/SecurityIncidentReport";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FileText,
  Download,
  ShieldAlert,
  Network,
  Camera,
  Activity,
  Search,
  FileSpreadsheet,
  Clock,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  FileBarChart,
} from "lucide-react";

type Device = {
  _id: string;
  hostname: string;
  ipAddress: string;
  macAddress?: string;
  operatingSystem?: string;
  deviceType: string;
  status: string;
  createdAt?: string;
  lastSeen?: string;
};

type Snapshot = {
  _id: string;
  snapshotId: string;
  name: string;
  deviceCount: number;
  devices: Device[];
  createdAt: string;
};

type DeviceChange = {
  hostname: string;
  changeType: "added" | "removed" | "modified";
  ipAddress?: string;
  previousIpAddress?: string;
  changedFields?: string[];
  details?: string;
};

type Comparison = {
  _id: string;
  comparisonId: string;
  name: string;
  baselineSnapshot?: { snapshotId: string; name: string };
  currentSnapshot?: { snapshotId: string; name: string };
  addedDevices: number;
  removedDevices: number;
  modifiedDevices: number;
  changes: DeviceChange[];
  createdAt: string;
};

type SecurityEvent = {
  _id: string;
  eventId: string;
  labId?: string;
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
  simulated?: boolean;
};

type ApiState = {
  devices: Device[];
  snapshots: Snapshot[];
  comparisons: Comparison[];
  securityEvents: SecurityEvent[];
};

const emptyData: ApiState = {
  devices: [],
  snapshots: [],
  comparisons: [],
  securityEvents: [],
};

function formatDate(date?: string) {
  if (!date) return "Unknown date";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return parsed.toLocaleString();
}

function downloadFile(
  filename: string,
  content: string,
  type: string
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function toCSV(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return "No records available";

  const headers = Array.from(
    new Set(rows.flatMap((row) => Object.keys(row)))
  );

  const escapeCSV = (value: unknown) => {
    const text =
      value === null || value === undefined
        ? ""
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);

    return `"${text.replace(/"/g, '""')}"`;
  };

  return [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCSV(row[header])).join(",")
    ),
  ].join("\n");
}

function generatePDF(
  category: string,
  rows: Record<string, unknown>[],
  statistics: {
    devices: number;
    snapshots: number;
    comparisons: number;
    findings: number;
  }
) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const generatedAt = new Date();

  const reportTitles: Record<string, string> = {
    Inventory: "Network Inventory Report",
    Snapshots: "Network Snapshot Report",
    Changes: "Network Change Analysis",
    Security: "Security Findings Report",
    Incidents: "Security Incident Report",
  };

  const title = reportTitles[category] || "Network Report";

  doc.setFillColor(10, 25, 43);
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("NetDiff", 14, 17);

  doc.setFontSize(14);
  doc.text(title, 14, 29);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);

  doc.text(
    `Generated: ${generatedAt.toLocaleString()}`,
    14,
    47
  );

  doc.text(
    `Total records: ${rows.length}`,
    pageWidth - 14,
    47,
    { align: "right" }
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text("Report Summary", 14, 58);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const summary =
    category === "Inventory"
      ? `Devices: ${statistics.devices} | Snapshots: ${statistics.snapshots}`
      : category === "Changes"
        ? `Comparisons: ${statistics.comparisons} | Detected changes: ${statistics.findings}`
        : category === "Snapshots"
          ? `Saved snapshots: ${statistics.snapshots} | Devices: ${statistics.devices}`
          : category === "Incidents"
            ? `Security incidents: ${rows.length} | Devices: ${statistics.devices}`
            : `Total findings: ${statistics.findings} | Devices: ${statistics.devices}`;

  doc.text(summary, 14, 65);

  const headers =
    rows.length > 0
      ? Array.from(
          new Set(rows.flatMap((row) => Object.keys(row)))
        )
      : ["Information"];

  const body =
    rows.length > 0
      ? rows.map((row) =>
          headers.map((header) => {
            const value = row[header];

            if (value === null || value === undefined) return "";
            if (Array.isArray(value)) return value.join(", ");
            if (typeof value === "object") return JSON.stringify(value);

            return String(value);
          })
        )
      : [["No records available"]];

  autoTable(doc, {
    startY: 73,
    head: [
      [
        headers.map((header) =>
          header.replace(/([A-Z])/g, " $1")
        ),
      ],
    ],
    body,
    theme: "grid",
    margin: {
      top: 12,
      right: 14,
      bottom: 18,
      left: 14,
    },
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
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
  });

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      "NetDiff | Network Security Reporting",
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

  doc.save(
    `netdiff-${category.toLowerCase()}-report.pdf`
  );
}

export default function ReportsPage() {
  const [data, setData] = useState<ApiState>(emptyData);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    try {
      setLoading(true);
      setError("");

      const [
        deviceResponse,
        snapshotResponse,
        comparisonResponse,
        securityResponse,
      ] = await Promise.all([
        fetch("/api/devices", { cache: "no-store" }),
        fetch("/api/snapshots", { cache: "no-store" }),
        fetch("/api/comparisons", { cache: "no-store" }),
        fetch(
          "/api/security-events?labId=COMPUTER-LAB-1",
          {
            cache: "no-store",
            credentials: "same-origin",
          }
        ),
      ]);

      if (
        !deviceResponse.ok ||
        !snapshotResponse.ok ||
        !comparisonResponse.ok ||
        !securityResponse.ok
      ) {
        throw new Error(
          "Unable to load report data from the server."
        );
      }

      const [
        deviceData,
        snapshotData,
        comparisonData,
        securityData,
      ] = await Promise.all([
        deviceResponse.json(),
        snapshotResponse.json(),
        comparisonResponse.json(),
        securityResponse.json(),
      ]);

      if (
        !deviceData.success ||
        !snapshotData.success ||
        !comparisonData.success ||
        !securityData.success
      ) {
        throw new Error(
          "The server returned an unsuccessful response."
        );
      }

      setData({
        devices: deviceData.devices || [],
        snapshots: snapshotData.snapshots || [],
        comparisons: comparisonData.comparisons || [],
        securityEvents: securityData.events || [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading reports."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const findings = useMemo(() => {
    return data.comparisons.flatMap((comparison) =>
      (comparison.changes || []).map((change, index) => ({
        findingId: `${comparison.comparisonId}-${index + 1}`,
        comparisonId: comparison.comparisonId,
        hostname: change.hostname,
        ipAddress:
          change.ipAddress ||
          change.previousIpAddress ||
          "Unknown",
        changeType: change.changeType,
        severity: "Medium",
        details:
          change.details ||
          "Device configuration change detected.",
        date: comparison.createdAt,
      }))
    );
  }, [data.comparisons]);

  const reportItems = [
    {
      id: "RPT-INVENTORY",
      name: "Network Inventory Report",
      description:
        "Current devices, IP addresses, operating systems and statuses.",
      category: "Inventory",
      icon: Network,
      color: "text-cyan-400",
    },
    {
      id: "RPT-SNAPSHOTS",
      name: "Network Snapshot Report",
      description:
        "Saved network snapshots and device counts at capture time.",
      category: "Snapshots",
      icon: Camera,
      color: "text-emerald-400",
    },
    {
      id: "RPT-CHANGES",
      name: "Network Change Analysis",
      description:
        "Changes detected between saved network snapshots.",
      category: "Changes",
      icon: Activity,
      color: "text-amber-400",
    },
    {
      id: "RPT-SECURITY",
      name: "Security Findings Report",
      description:
        "Device changes derived from saved comparisons.",
      category: "Security",
      icon: ShieldAlert,
      color: "text-red-400",
    },
    {
      id: "RPT-INCIDENTS",
      name: "Security Incident Report",
      description:
        "Recorded security alerts, severity, status and event details.",
      category: "Incidents",
      icon: ShieldAlert,
      color: "text-rose-400",
    },
  ];

  const filteredReports = reportItems.filter((report) => {
    const matchesSearch =
      report.name.toLowerCase().includes(search.toLowerCase()) ||
      report.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || report.category === filter;

    return matchesSearch && matchesFilter;
  });

  function getReportRows(
    category: string
  ): Record<string, unknown>[] {
    if (category === "Inventory") {
      return data.devices.map((device) => ({
        hostname: device.hostname,
        ipAddress: device.ipAddress,
        macAddress: device.macAddress || "",
        operatingSystem: device.operatingSystem || "",
        deviceType: device.deviceType,
        status: device.status,
        lastSeen: formatDate(device.lastSeen),
      }));
    }

    if (category === "Snapshots") {
      return data.snapshots.map((snapshot) => ({
        snapshotId: snapshot.snapshotId,
        name: snapshot.name,
        deviceCount:
          snapshot.deviceCount ??
          snapshot.devices?.length ??
          0,
        createdAt: formatDate(snapshot.createdAt),
      }));
    }

    if (category === "Incidents") {
      return data.securityEvents.map((event) => ({
        eventId: event.eventId,
        title: event.title,
        description: event.description,
        severity: event.severity,
        status: event.status,
        hostname:
          event.hostname || event.deviceId || "Unknown",
        source: event.source,
        eventType: event.eventType,
        sourceIp: event.sourceIp || "",
        destinationIp: event.destinationIp || "",
        domain: event.domain || "",
        detectedAt: formatDate(event.detectedAt),
        simulated: event.simulated ? "Yes" : "No",
      }));
    }

    if (category === "Changes") {
      return data.comparisons.flatMap((comparison) =>
        (comparison.changes || []).map((change) => ({
          comparisonId: comparison.comparisonId,
          date: formatDate(comparison.createdAt),
          hostname: change.hostname,
          changeType: change.changeType,
          previousIpAddress:
            change.previousIpAddress || "",
          currentIpAddress: change.ipAddress || "",
          changedFields: change.changedFields || [],
          details: change.details || "",
        }))
      );
    }

    return findings.map((finding) => ({
      findingId: finding.findingId,
      comparisonId: finding.comparisonId,
      hostname: finding.hostname,
      ipAddress: finding.ipAddress,
      changeType: finding.changeType,
      severity: finding.severity,
      details: finding.details,
      date: formatDate(finding.date),
    }));
  }

  function downloadReport(
    category: string,
    format: "json" | "csv" | "pdf"
  ) {
    const rows = getReportRows(category);

    if (format === "pdf") {
      generatePDF(category, rows, {
        devices: data.devices.length,
        snapshots: data.snapshots.length,
        comparisons: data.comparisons.length,
        findings: findings.length,
      });

      return;
    }

    const report = {
      application: "NetDiff",
      reportType: category,
      generatedAt: new Date().toISOString(),
      recordCount: rows.length,
      data: rows,
    };

    if (format === "json") {
      downloadFile(
        `netdiff-${category.toLowerCase()}-report.json`,
        JSON.stringify(report, null, 2),
        "application/json"
      );
    } else {
      downloadFile(
        `netdiff-${category.toLowerCase()}-report.csv`,
        toCSV(rows),
        "text/csv;charset=utf-8"
      );
    }
  }

  // Generate one consolidated PDF containing every report category.
  function downloadAllReportsPDF() {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const generatedAt = new Date();

    const sections = [
      {
        title: "Network Inventory",
        description: "Current registered network devices",
        rows: getReportRows("Inventory"),
      },
      {
        title: "Saved Network Snapshots",
        description: "Historical network snapshots",
        rows: getReportRows("Snapshots"),
      },
      {
        title: "Network Change Analysis",
        description: "Changes recorded between snapshots",
        rows: getReportRows("Changes"),
      },
      {
        title: "Security Findings",
        description:
          "Findings derived from network comparisons; not confirmed vulnerabilities",
        rows: getReportRows("Security"),
      },
      {
        title: "Security Incidents",
        description:
          "Security events retrieved from the incident API",
        rows: getReportRows("Incidents"),
      },
    ];

    const totalRecords = sections.reduce(
      (sum, section) => sum + section.rows.length,
      0
    );

    const criticalCount = data.securityEvents.filter(
      (event) => event.severity === "critical"
    ).length;

    const highCount = data.securityEvents.filter(
      (event) => event.severity === "high"
    ).length;

    // Cover page
    doc.setFillColor(10, 25, 43);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    doc.setFillColor(12, 190, 220);
    doc.rect(14, 17, 3, 34, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.text("NetDiff", 24, 30);

    doc.setFontSize(19);
    doc.text(
      "Consolidated Network & Security Report",
      24,
      43
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(178, 194, 211);

    doc.text(
      `Generated: ${generatedAt.toLocaleString()}`,
      24,
      57
    );

    doc.text(
      "Reporting scope: COMPUTER-LAB-1 security events and available network records",
      24,
      64
    );

    const cards = [
      { label: "DEVICES", value: data.devices.length },
      { label: "SNAPSHOTS", value: data.snapshots.length },
      { label: "COMPARISONS", value: data.comparisons.length },
      { label: "INCIDENTS", value: data.securityEvents.length },
      { label: "TOTAL RECORDS", value: totalRecords },
    ];

    const cardGap = 5;
    const cardWidth =
      (pageWidth - 48 - cardGap * (cards.length - 1)) /
      cards.length;

    cards.forEach((card, index) => {
      const x = 24 + index * (cardWidth + cardGap);

      doc.setFillColor(22, 43, 65);
      doc.roundedRect(x, 82, cardWidth, 27, 2, 2, "F");

      doc.setTextColor(154, 176, 198);
      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      doc.text(card.label, x + 5, 91);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(17);
      doc.text(String(card.value), x + 5, 103);
    });

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Security Overview", 24, 128);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(190, 205, 220);

    doc.text(
      `Critical incidents: ${criticalCount}     High incidents: ${highCount}     Detected configuration changes: ${findings.length}`,
      24,
      137
    );

    doc.text(
      "This document combines the records currently returned by NetDiff. Security incident retrieval is limited by the API response limit.",
      24,
      146,
      { maxWidth: pageWidth - 48 }
    );

    doc.setFontSize(8);
    doc.setTextColor(125, 148, 171);

    doc.text(
      "CONFIDENTIAL | NetDiff Network Security Intelligence",
      24,
      pageHeight - 14
    );

    // Individual report sections
    sections.forEach((section, sectionIndex) => {
      doc.addPage();

      doc.setFillColor(10, 25, 43);
      doc.rect(0, 0, pageWidth, 27, "F");

      doc.setFillColor(12, 190, 220);
      doc.rect(14, 8, 2, 12, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text(section.title, 21, 17);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(section.description, 14, 34);

      doc.setTextColor(45, 65, 85);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);

      doc.text(
        `Records included: ${section.rows.length}`,
        14,
        42
      );

      const headers =
        section.rows.length > 0
          ? Array.from(
              new Set(
                section.rows.flatMap((row) =>
                  Object.keys(row)
                )
              )
            )
          : ["Information"];

      const body =
        section.rows.length > 0
          ? section.rows.map((row) =>
              headers.map((header) => {
                const value = row[header];

                if (value === null || value === undefined) {
                  return "";
                }

                if (Array.isArray(value)) {
                  return value.join(", ");
                }

                if (typeof value === "object") {
                  return JSON.stringify(value);
                }

                return String(value);
              })
            )
          : [["No records available for this section."]];

      const displayHeaders = headers.map((header) =>
        header
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (letter) => letter.toUpperCase())
      );

      autoTable(doc, {
        startY: 49,
        head: [displayHeaders],
        body,
        theme: "grid",
        margin: {
          top: 12,
          right: 14,
          bottom: 18,
          left: 14,
        },
        styles: {
          font: "helvetica",
          fontSize: 7,
          cellPadding: 2.5,
          overflow: "linebreak",
          valign: "middle",
          textColor: [45, 55, 72],
        },
        headStyles: {
          fillColor: [15, 65, 95],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [240, 246, 250],
        },
        didDrawPage: () => {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7);
          doc.setTextColor(100, 116, 139);

          doc.text(
            `Section ${sectionIndex + 1} of ${sections.length}`,
            14,
            pageHeight - 8
          );
        },
      });
    });

    // Page numbers and consistent footer
    const pageCount = doc.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
      doc.setPage(page);

      if (page > 1) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);

        doc.text(
          "NetDiff | Consolidated Network & Security Report",
          14,
          pageHeight - 8
        );
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);

      doc.text(
        `Page ${page} of ${pageCount}`,
        pageWidth - 14,
        pageHeight - 8,
        { align: "right" }
      );
    }

    doc.save(
      `netdiff-consolidated-report-${generatedAt
        .toISOString()
        .slice(0, 10)}.pdf`
    );
  }

  const statistics = [
    {
      label: "Total Devices",
      value: data.devices.length,
      icon: Network,
      color: "text-cyan-400",
    },
    {
      label: "Saved Snapshots",
      value: data.snapshots.length,
      icon: FileText,
      color: "text-emerald-400",
    },
    {
      label: "Comparisons",
      value: data.comparisons.length,
      icon: Activity,
      color: "text-amber-400",
    },
    {
      label: "Detected Changes",
      value: findings.length,
      icon: ShieldAlert,
      color: "text-red-400",
    },
  ];

  return (
    <AppLayout
      title="Reports"
      breadcrumb="Workspace / Reports"
    >
      <div className="space-y-7">
        <SecurityIncidentReport />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Security Reports
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Generate professional reports from network inventory,
              saved snapshots, comparisons, security findings and
              recorded security incidents.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={downloadAllReportsPDF}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              <FileBarChart size={17} />
              Download All Reports PDF
            </button>

            <button
              onClick={loadReports}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <FileText size={18} />
              Print Page
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
              >
                <div className="flex justify-between">
                  <p className="text-sm text-slate-400">
                    {item.label}
                  </p>
                  <Icon size={20} className={item.color} />
                </div>

                <h2
                  className={`mt-4 text-3xl font-bold ${item.color}`}
                >
                  {loading ? "—" : item.value}
                </h2>
              </div>
            );
          })}
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">
            Report Categories
          </h2>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reportItems.map((item) => {
              const Icon = item.icon;
              const count = getReportRows(item.category).length;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
                >
                  <Icon size={25} className={item.color} />

                  <h3 className="mt-4 font-semibold">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {item.description}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    {loading
                      ? "Loading records..."
                      : `${count} records available`}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      disabled={loading}
                      onClick={() =>
                        downloadReport(item.category, "json")
                      }
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10 disabled:opacity-50"
                    >
                      <Download size={15} />
                      JSON
                    </button>

                    <button
                      disabled={loading}
                      onClick={() =>
                        downloadReport(item.category, "csv")
                      }
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-50"
                    >
                      <FileSpreadsheet size={15} />
                      CSV
                    </button>

                    <button
                      disabled={loading}
                      onClick={() =>
                        downloadReport(item.category, "pdf")
                      }
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <FileBarChart size={15} />
                      PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold">
                Available Reports
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Choose a report category and export its current data.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2">
                <Search size={16} className="text-slate-500" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reports..."
                  className="w-36 bg-transparent text-sm outline-none"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0c1423] px-3 py-2 text-sm text-slate-300 outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Security">Security</option>
                <option value="Inventory">Inventory</option>
                <option value="Changes">Changes</option>
                <option value="Snapshots">Snapshots</option>
                <option value="Incidents">Incidents</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-800">
            {loading ? (
              <div className="p-12 text-center text-sm text-slate-400">
                Loading report data...
              </div>
            ) : filteredReports.length > 0 ? (
              filteredReports.map((report) => {
                const Icon = report.icon;
                const count = getReportRows(report.category).length;

                return (
                  <div
                    key={report.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-slate-800/20"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10">
                        <Icon
                          size={23}
                          className={report.color}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold">
                          {report.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {report.id} · {report.description}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          {count} records · Live database data
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                        <CheckCircle size={13} />
                        Available
                      </span>

                      <button
                        onClick={() =>
                          downloadReport(report.category, "json")
                        }
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10"
                      >
                        <Download size={16} />
                        JSON
                      </button>

                      <button
                        onClick={() =>
                          downloadReport(report.category, "csv")
                        }
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10"
                      >
                        <FileSpreadsheet size={16} />
                        CSV
                      </button>

                      <button
                        onClick={() =>
                          downloadReport(report.category, "pdf")
                        }
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        <FileBarChart size={16} />
                        PDF
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-12 text-center text-sm text-slate-500">
                No reports found.
              </div>
            )}
          </div>

          <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
            Showing {filteredReports.length} of {reportItems.length} report categories
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
          <Clock
            size={20}
            className="mt-1 shrink-0 text-amber-400"
          />

          <div>
            <h3 className="font-semibold text-amber-400">
              Report Information
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              The consolidated PDF contains five sections: Network
              Inventory, Saved Snapshots, Network Change Analysis,
              Security Findings and Security Incidents. Security
              findings represent detected configuration changes;
              they are not confirmed vulnerabilities or proof of an
              attack. Incident data reflects the records returned by
              the security-events API, currently limited to the 100
              latest events. Generated report history is not stored
              separately.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
