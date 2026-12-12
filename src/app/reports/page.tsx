
"use client";

import { useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  FileText,
  Download,
  ShieldAlert,
  Network,
  Activity,
  Calendar,
  Search,
  FileSpreadsheet,
  FileBarChart,
  Clock,
  CheckCircle,
} from "lucide-react";

const reports = [
  {
    id: "RPT-001",
    name: "Network Security Assessment",
    description: "Complete analysis of network devices and security exposures.",
    type: "Security",
    date: "12 Dec 2026",
    status: "Completed",
    size: "2.4 MB",
  },
  {
    id: "RPT-002",
    name: "Network Inventory Report",
    description: "Detailed inventory of discovered network devices.",
    type: "Inventory",
    date: "11 Dec 2026",
    status: "Completed",
    size: "1.2 MB",
  },
  {
    id: "RPT-003",
    name: "Network Change Analysis",
    description: "Comparison of network snapshots and detected modifications.",
    type: "Changes",
    date: "10 Dec 2026",
    status: "Completed",
    size: "1.8 MB",
  },
  {
    id: "RPT-004",
    name: "Security Findings Report",
    description: "Overview of vulnerabilities and security findings.",
    type: "Security",
    date: "09 Dec 2026",
    status: "Completed",
    size: "950 KB",
  },
];

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.name.toLowerCase().includes(search.toLowerCase()) ||
      report.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || report.type === filter;

    return matchesSearch && matchesFilter;
  });

  function downloadReport(report: typeof reports[number]) {
    const content = [
      "NETDIFF SECURITY INTELLIGENCE",
      "Report: " + report.name,
      "Report ID: " + report.id,
      "Date: " + report.date,
      "Category: " + report.type,
      "Status: " + report.status,
      "",
      report.description,
      "",
      "Note: This is a demonstration report generated from sample data.",
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = report.id + ".txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <AppLayout
      title="Reports"
      breadcrumb="Workspace / Reports"
    >
      <div className="space-y-7">

        {/* Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Security Reports
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Generate, manage and download network security reports.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <FileText size={18} />
            Print Reports
          </button>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              label: "Total Reports",
              value: "04",
              icon: FileText,
              color: "text-cyan-400",
            },
            {
              label: "Security Reports",
              value: "02",
              icon: ShieldAlert,
              color: "text-red-400",
            },
            {
              label: "Inventory Reports",
              value: "01",
              icon: Network,
              color: "text-emerald-400",
            },
            {
              label: "Completed Reports",
              value: "04",
              icon: CheckCircle,
              color: "text-purple-400",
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
                    {item.label}
                  </p>
                  <Icon size={20} className={item.color} />
                </div>

                <h2 className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {item.value}
                </h2>
              </div>
            );
          })}

        </div>

        {/* Report Categories */}
        <div>
          <h2 className="mb-4 text-lg font-semibold">
            Report Categories
          </h2>

          <div className="grid gap-4 md:grid-cols-3">

            {[
              {
                title: "Security Assessment",
                description: "Analyze security findings and network exposure.",
                icon: ShieldAlert,
                color: "text-red-400",
              },
              {
                title: "Network Inventory",
                description: "Review devices, IP addresses and open ports.",
                icon: Network,
                color: "text-cyan-400",
              },
              {
                title: "Change Analysis",
                description: "Review network configuration changes.",
                icon: Activity,
                color: "text-amber-400",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
                >
                  <Icon size={25} className={item.color} />

                  <h3 className="mt-4 font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>

        {/* Reports History */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">

            <div>
              <h2 className="font-semibold">
                Generated Reports
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Access and download previously generated reports.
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

            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (

                <div
                  key={report.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-slate-800/20"
                >

                  <div className="flex min-w-0 items-center gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10">
                      <FileBarChart
                        size={23}
                        className="text-cyan-400"
                      />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        {report.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {report.id} · {report.description}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar size={13} />
                          {report.date}
                        </span>

                        <span className="flex items-center gap-1">
                          <FileSpreadsheet size={13} />
                          {report.size}
                        </span>
                      </div>
                    </div>

                  </div>

                  <div className="flex items-center gap-4">

                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                      <CheckCircle size={13} />
                      {report.status}
                    </span>

                    <button
                      onClick={() => downloadReport(report)}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10"
                    >
                      <Download size={16} />
                      Download
                    </button>

                  </div>

                </div>

              ))
            ) : (
              <div className="p-12 text-center text-sm text-slate-500">
                No reports found.
              </div>
            )}

          </div>

          <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
            Showing {filteredReports.length} of {reports.length} reports
          </div>

        </div>

        {/* Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
          <Clock size={20} className="mt-1 shrink-0 text-amber-400" />

          <div>
            <h3 className="font-semibold text-amber-400">
              Report Generation Notice
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Current reports use demonstration data. Automated
              report generation using actual network snapshots,
              security findings and backend analysis will be
              implemented in a later milestone.
            </p>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
