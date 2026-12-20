
"use client";

import { useEffect, useMemo, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FileText,
  Download,
  ShieldAlert,
  Network,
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

type ApiState = {
  devices: Device[];
  snapshots: Snapshot[];
  comparisons: Comparison[];
};

const emptyData: ApiState = {
  devices: [],
  snapshots: [],
  comparisons: [],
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
    Changes: "Network Change Analysis",
    Security: "Security Findings Report",
  };

  const title = reportTitles[category] || "Network Report";

  // Report heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NetDiff", 14, 17);

  doc.setFontSize(15);
  doc.text(title, 14, 27);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Generated: ${generatedAt.toLocaleString()}`,
    14,
    34
  );

  doc.text(
    `Total records: ${rows.length}`,
    pageWidth - 14,
    34,
    { align: "right" }
  );

  // Summary section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Report Summary", 14, 44);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const summary =
    category === "Inventory"
      ? `Devices: ${statistics.devices}    |    Snapshots: ${statistics.snapshots}`
      : category === "Changes"
        ? `Comparisons: ${statistics.comparisons}    |    Detected changes: ${statistics.findings}`
        : `Total findings: ${statistics.findings}    |    Devices: ${statistics.devices}`;

  doc.text(summary, 14, 51);

  // Prepare dynamic table columns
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
      : [["No records available"]];

  // Generate report table
  autoTable(doc, {
    startY: 58,
    head: [headers],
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
    didDrawPage: () => {
      // Footer is added after all pages are generated.
    },
  });

  // Add page numbers and footer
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

  doc.save(`netdiff-${category.toLowerCase()}-report.pdf`);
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

      const [deviceResponse, snapshotResponse, comparisonResponse] =
        await Promise.all([
          fetch("/api/devices"),
          fetch("/api/snapshots"),
          fetch("/api/comparisons"),
        ]);

      if (
        !deviceResponse.ok ||
        !snapshotResponse.ok ||
        !comparisonResponse.ok
      ) {
        throw new Error("Unable to load report data from the server.");
      }

      const [deviceData, snapshotData, comparisonData] =
        await Promise.all([
          deviceResponse.json(),
          snapshotResponse.json(),
          comparisonResponse.json(),
        ]);

      if (
        !deviceData.success ||
        !snapshotData.success ||
        !comparisonData.success
      ) {
        throw new Error("The server returned an unsuccessful response.");
      }

      setData({
        devices: deviceData.devices || [],
        snapshots: snapshotData.snapshots || [],
        comparisons: comparisonData.comparisons || [],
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
        ipAddress: change.ipAddress || change.previousIpAddress || "Unknown",
        changeType: change.changeType,
        severity: "Medium",
        details: change.details || "Device configuration change detected.",
        date: comparison.createdAt,
      }))
    );
  }, [data.comparisons]);

  const reportItems = [
    {
      id: "RPT-INVENTORY",
      name: "Network Inventory Report",
      description: "Current devices, IP addresses, operating systems and statuses.",
      category: "Inventory",
      icon: Network,
      color: "text-cyan-400",
    },
    {
      id: "RPT-CHANGES",
      name: "Network Change Analysis",
      description: "Changes detected between saved network snapshots.",
      category: "Changes",
      icon: Activity,
      color: "text-amber-400",
    },
    {
      id: "RPT-SECURITY",
      name: "Security Findings Report",
      description: "Device changes derived from saved comparisons.",
      category: "Security",
      icon: ShieldAlert,
      color: "text-red-400",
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

  function getReportRows(category: string): Record<string, unknown>[] {
    if (category === "Inventory") {
      return data.devices.map((device) => ({
        hostname: device.hostname,
        ipAddress: device.ipAddress,
        macAddress: device.macAddress || "",
        operatingSystem: device.operatingSystem || "",
        deviceType: device.deviceType,
        status: device.status,
        lastSeen: device.lastSeen || "",
      }));
    }

    if (category === "Changes") {
      return data.comparisons.flatMap((comparison) =>
        (comparison.changes || []).map((change) => ({
          comparisonId: comparison.comparisonId,
          date: comparison.createdAt,
          hostname: change.hostname,
          changeType: change.changeType,
          previousIpAddress: change.previousIpAddress || "",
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
      date: finding.date,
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
    <AppLayout title="Reports" breadcrumb="Workspace / Reports">
      <div className="space-y-7">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Security Reports</h1>
            <p className="mt-2 text-sm text-slate-400">
              Generate reports using your actual network inventory,
              snapshots and comparison data.
            </p>
          </div>

          <div className="flex gap-3">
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
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <Icon size={20} className={item.color} />
                </div>

                <h2 className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {loading ? "—" : item.value}
                </h2>
              </div>
            );
          })}
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Report Categories</h2>

          <div className="grid gap-4 md:grid-cols-3">
            {reportItems.map((item) => {
              const Icon = item.icon;
              const count = getReportRows(item.category).length;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
                >
                  <Icon size={25} className={item.color} />

                  <h3 className="mt-4 font-semibold">{item.name}</h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {item.description}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    {loading ? "Loading records..." : `${count} records available`}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      disabled={loading}
                      onClick={() => downloadReport(item.category, "json")}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10 disabled:opacity-50"
                    >
                      <Download size={15} />
                      JSON
                    </button>

                    <button
                      disabled={loading}
                      onClick={() => downloadReport(item.category, "csv")}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-50"
                    >
                      <FileSpreadsheet size={15} />
                      CSV
                    </button>

                    <button
                      disabled={loading}
                      onClick={() => downloadReport(item.category, "pdf")}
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
              <h2 className="font-semibold">Available Reports</h2>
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
                        <Icon size={23} className={report.color} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold">{report.name}</h3>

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
                        onClick={() => downloadReport(report.category, "json")}
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10"
                      >
                        <Download size={16} />
                        JSON
                      </button>

                      <button
                        onClick={() => downloadReport(report.category, "csv")}
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10"
                      >
                        <FileSpreadsheet size={16} />
                        CSV
                      </button>

                      <button
                        onClick={() => downloadReport(report.category, "pdf")}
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
          <Clock size={20} className="mt-1 shrink-0 text-amber-400" />

          <div>
            <h3 className="font-semibold text-amber-400">
              Report Information
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Reports are generated from the current database records.
              Security findings represent detected configuration changes;
              they are not confirmed vulnerabilities or proof of an attack.
              Generated report history is not stored separately yet.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
