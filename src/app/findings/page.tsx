
"use client";

import { useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  ShieldAlert,
  Search,
  AlertTriangle,
  ShieldCheck,
  Activity,
  Clock,
} from "lucide-react";

const findings = [
  {
    id: "FIND-001",
    title: "Unauthorized Device Detected",
    device: "Unknown Device",
    ip: "192.168.1.112",
    severity: "Critical",
    category: "Unauthorized Access",
    date: "12 Dec 2026",
    status: "Open",
    description: "An unidentified device was discovered on the network.",
    recommendation: "Verify the device identity and isolate it if unauthorized.",
  },
  {
    id: "FIND-002",
    title: "Unnecessary Open Port",
    device: "Database Server",
    ip: "192.168.1.108",
    severity: "High",
    category: "Network Exposure",
    date: "11 Dec 2026",
    status: "Open",
    description: "Database server exposes additional network services.",
    recommendation: "Restrict access to required services using firewall rules.",
  },
  {
    id: "FIND-003",
    title: "Remote Access Port Exposed",
    device: "Development PC",
    ip: "192.168.1.105",
    severity: "High",
    category: "Port Exposure",
    date: "11 Dec 2026",
    status: "Open",
    description: "Remote access service is accessible on the network.",
    recommendation: "Limit remote access to trusted devices.",
  },
  {
    id: "FIND-004",
    title: "Device Configuration Changed",
    device: "Office Laptop",
    ip: "192.168.1.104",
    severity: "High",
    category: "Configuration Change",
    date: "10 Dec 2026",
    status: "Open",
    description: "A network configuration difference was detected.",
    recommendation: "Review the configuration change and verify its legitimacy.",
  },
  {
    id: "FIND-005",
    title: "Outdated Operating System",
    device: "Office Laptop",
    ip: "192.168.1.104",
    severity: "Medium",
    category: "System Security",
    date: "10 Dec 2026",
    status: "Open",
    description: "The operating system may require security updates.",
    recommendation: "Check the system update status and apply available patches.",
  },
  {
    id: "FIND-006",
    title: "Unreviewed Network Change",
    device: "Main Router",
    ip: "192.168.1.1",
    severity: "Medium",
    category: "Network Changes",
    date: "09 Dec 2026",
    status: "Open",
    description: "A network configuration modification requires review.",
    recommendation: "Compare recent snapshots and validate the modification.",
  },
  {
    id: "FIND-007",
    title: "Inactive Device Found",
    device: "Office Laptop",
    ip: "192.168.1.104",
    severity: "Low",
    category: "Device Availability",
    date: "08 Dec 2026",
    status: "Resolved",
    description: "A previously registered device was found offline.",
    recommendation: "Check device availability periodically.",
  },
  {
    id: "FIND-008",
    title: "Device Inventory Mismatch",
    device: "Database Server",
    ip: "192.168.1.108",
    severity: "Low",
    category: "Inventory",
    date: "08 Dec 2026",
    status: "Resolved",
    description: "A difference was identified in the recorded inventory.",
    recommendation: "Keep network inventory records updated.",
  },
];

const severityStyles: Record<string, string> = {
  Critical: "bg-red-500/10 text-red-400",
  High: "bg-orange-500/10 text-orange-400",
  Medium: "bg-amber-500/10 text-amber-400",
  Low: "bg-cyan-500/10 text-cyan-400",
};

export default function FindingsPage() {
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [status, setStatus] = useState("All");

  const filteredFindings = findings.filter((finding) => {
    const matchesSearch = Object.values(finding).some((value) =>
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

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold">
            Security Findings
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Identify, investigate and manage network security risks.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Critical", value: counts.Critical, icon: ShieldAlert, color: "text-red-400" },
            { label: "High", value: counts.High, icon: AlertTriangle, color: "text-orange-400" },
            { label: "Medium", value: counts.Medium, icon: Activity, color: "text-amber-400" },
            { label: "Low", value: counts.Low, icon: ShieldCheck, color: "text-cyan-400" },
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

        {/* Findings Table */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold">All Security Findings</h2>
              <p className="mt-1 text-xs text-slate-500">
                Review detected network security issues.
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
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-800">
            {filteredFindings.length > 0 ? (
              filteredFindings.map((finding) => (
                <div key={finding.id} className="space-y-3 p-5 hover:bg-slate-800/20">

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
                      <span className={`rounded-full px-3 py-1 text-xs ${severityStyles[finding.severity]}`}>
                        {finding.severity}
                      </span>

                      <span className={`rounded-full px-3 py-1 text-xs ${
                        finding.status === "Open"
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}>
                        {finding.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-3 text-sm md:grid-cols-2">
                    <p className="text-slate-400">
                      Device: <span className="text-slate-200">{finding.device}</span>
                    </p>
                    <p className="text-slate-400">
                      IP Address: <span className="font-mono text-cyan-400">{finding.ip}</span>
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

                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={13} />
                    Detected: {finding.date}
                  </p>

                </div>
              ))
            ) : (
              <div className="p-12 text-center text-sm text-slate-500">
                No matching security findings found.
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
