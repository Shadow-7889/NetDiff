
"use client";

import { useEffect, useMemo, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  ShieldAlert,
  Search,
  AlertTriangle,
  ShieldCheck,
  Activity,
  Clock,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface DeviceChange {
  hostname: string;
  changeType: "added" | "removed" | "modified";
  ipAddress: string;
  previousIpAddress?: string;
  changedFields?: string[];
  details: string;
}

interface Comparison {
  _id: string;
  comparisonId: string;
  name: string;
  changes: DeviceChange[];
  createdAt: string;
}

interface Finding {
  id: string;
  title: string;
  device: string;
  ip: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  category: string;
  date: string;
  status: "Open";
  description: string;
  recommendation: string;
  comparisonId: string;
}

const severityStyles: Record<string, string> = {
  Critical: "bg-red-500/10 text-red-400",
  High: "bg-orange-500/10 text-orange-400",
  Medium: "bg-amber-500/10 text-amber-400",
  Low: "bg-cyan-500/10 text-cyan-400",
};

export default function FindingsPage() {
  const [comparisons, setComparisons] = useState<Comparison[]>([]);
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFindings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/comparisons");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load comparisons.");
      }

      setComparisons(data.comparisons || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load security findings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFindings();
  }, []);

  const findings = useMemo<Finding[]>(() => {
    return comparisons.flatMap((comparison) =>
      (comparison.changes || []).map((change, index) => {
        let title = "";
        let category = "";
        let recommendation = "";

        if (change.changeType === "added") {
          title = "New Device Detected";
          category = "New Device";
          recommendation =
            "Verify the device identity and confirm that it is authorized to access the network.";
        } else if (change.changeType === "removed") {
          title = "Previously Recorded Device Removed";
          category = "Device Availability";
          recommendation =
            "Check whether the device was intentionally disconnected or removed from the network.";
        } else {
          title = "Device Configuration Changed";
          category = "Configuration Change";
          recommendation =
            "Review the modified properties and verify that the changes were authorized.";
        }

        return {
          id: `${comparison.comparisonId}-${index}`,
          title,
          device: change.hostname,
          ip: change.ipAddress || "Unknown",
          severity: "Medium" as const,
          category,
          date: comparison.createdAt,
          status: "Open" as const,
          description: change.details,
          recommendation,
          comparisonId: comparison.comparisonId,
        };
      })
    );
  }, [comparisons]);

  const filteredFindings = findings.filter((finding) => {
    const matchesSearch = [
      finding.title,
      finding.device,
      finding.ip,
      finding.category,
      finding.description,
      finding.comparisonId,
    ].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );

    const matchesSeverity =
      severity === "All" || finding.severity === severity;

    const matchesStatus =
      status === "All" || finding.status === status;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const counts = {
    Critical: findings.filter((f) => f.severity === "Critical").length,
    High: findings.filter((f) => f.severity === "High").length,
    Medium: findings.filter((f) => f.severity === "Medium").length,
    Low: findings.filter((f) => f.severity === "Low").length,
  };

  return (
    <AppLayout
      title="Security Findings"
      breadcrumb="Workspace / Security Findings"
    >
      <div className="space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Security Findings
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Identify and review security-relevant network changes.
            </p>
          </div>

          <button
            onClick={loadFindings}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-cyan-400 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Critical",
              value: counts.Critical,
              icon: ShieldAlert,
              color: "text-red-400",
            },
            {
              label: "High",
              value: counts.High,
              icon: AlertTriangle,
              color: "text-orange-400",
            },
            {
              label: "Medium",
              value: counts.Medium,
              icon: Activity,
              color: "text-amber-400",
            },
            {
              label: "Low",
              value: counts.Low,
              icon: ShieldCheck,
              color: "text-cyan-400",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
              >
                <div className="flex justify-between">
                  <p className="text-sm text-slate-400">
                    {item.label} Findings
                  </p>
                  <Icon size={20} className={item.color} />
                </div>

                <p className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {item.value.toString().padStart(2, "0")}
                </p>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold">
                All Security Findings
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Findings generated from saved network comparisons.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2">
                <Search size={16} className="text-slate-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search findings..."
                  className="w-36 bg-transparent text-sm outline-none"
                />
              </div>

              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0c1423] px-3 py-2 text-sm outline-none"
              >
                <option value="All">All Severity</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0c1423] px-3 py-2 text-sm outline-none"
              >
                <option value="All">All Status</option>
                <option value="Open">Open</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-800">
            {loading ? (
              <div className="p-12 text-center text-sm text-slate-400">
                Loading security findings...
              </div>
            ) : filteredFindings.length > 0 ? (
              filteredFindings.map((finding) => (
                <div
                  key={finding.id}
                  className="space-y-3 p-5 hover:bg-slate-800/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {finding.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {finding.id} · {finding.category}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${severityStyles[finding.severity]}`}
                      >
                        {finding.severity}
                      </span>

                      <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                        {finding.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-3 text-sm md:grid-cols-2">
                    <p className="text-slate-400">
                      Device:{" "}
                      <span className="text-slate-200">
                        {finding.device}
                      </span>
                    </p>

                    <p className="text-slate-400">
                      IP Address:{" "}
                      <span className="font-mono text-cyan-400">
                        {finding.ip}
                      </span>
                    </p>
                  </div>

                  <p className="text-sm text-slate-400">
                    {finding.description}
                  </p>

                  <div className="rounded-lg border border-cyan-500/10 bg-cyan-500/5 p-3">
                    <p className="text-xs font-semibold text-cyan-400">
                      Recommended Remediation
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {finding.recommendation}
                    </p>
                  </div>

                  <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Clock size={13} />
                    Detected: {new Date(finding.date).toLocaleString()}
                    <span>· Comparison: {finding.comparisonId}</span>
                  </p>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <ShieldCheck
                  size={32}
                  className="mx-auto mb-3 text-slate-500"
                />
                <p className="text-sm text-slate-400">
                  {findings.length === 0
                    ? "No security findings yet. Create a network comparison to detect changes."
                    : "No matching security findings found."}
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
            Showing {filteredFindings.length} of {findings.length} findings
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
