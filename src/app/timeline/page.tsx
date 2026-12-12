
"use client";

import { useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  Activity,
  Search,
  Network,
  Plus,
  Minus,
  RefreshCw,
  ShieldAlert,
  Settings,
  Clock,
  Filter,
} from "lucide-react";

const events = [
  {
    id: "EVT-001",
    title: "Unknown Device Discovered",
    description: "A previously unidentified device joined the network.",
    device: "Unknown Device",
    ip: "192.168.1.112",
    type: "Device Added",
    severity: "Critical",
    date: "12 Dec 2026",
    time: "10:30 AM",
  },
  {
    id: "EVT-002",
    title: "Database Server Detected",
    description: "A new database server was identified in the network inventory.",
    device: "Database Server",
    ip: "192.168.1.108",
    type: "Device Added",
    severity: "Medium",
    date: "11 Dec 2026",
    time: "03:45 PM",
  },
  {
    id: "EVT-003",
    title: "Network Port Exposure Changed",
    description: "A change in exposed network services was recorded.",
    device: "Database Server",
    ip: "192.168.1.108",
    type: "Port Change",
    severity: "High",
    date: "11 Dec 2026",
    time: "01:20 PM",
  },
  {
    id: "EVT-004",
    title: "Device IP Address Changed",
    description: "The network address assigned to a workstation changed.",
    device: "Development PC",
    ip: "192.168.1.105",
    type: "IP Change",
    severity: "Medium",
    date: "10 Dec 2026",
    time: "11:10 AM",
  },
  {
    id: "EVT-005",
    title: "Network Configuration Updated",
    description: "A router configuration modification was detected.",
    device: "Main Router",
    ip: "192.168.1.1",
    type: "Configuration",
    severity: "High",
    date: "09 Dec 2026",
    time: "04:30 PM",
  },
  {
    id: "EVT-006",
    title: "Office Laptop Disconnected",
    description: "A previously registered device became unavailable.",
    device: "Office Laptop",
    ip: "192.168.1.104",
    type: "Device Removed",
    severity: "Low",
    date: "08 Dec 2026",
    time: "02:15 PM",
  },
  {
    id: "EVT-007",
    title: "Initial Network Discovery",
    description: "Initial network inventory collection was completed.",
    device: "Network",
    ip: "192.168.1.0/24",
    type: "Scan",
    severity: "Low",
    date: "08 Dec 2026",
    time: "09:00 AM",
  },
];

const typeStyles: Record<string, string> = {
  "Device Added": "text-emerald-400 bg-emerald-500/10",
  "Device Removed": "text-red-400 bg-red-500/10",
  "IP Change": "text-cyan-400 bg-cyan-500/10",
  "Port Change": "text-orange-400 bg-orange-500/10",
  Configuration: "text-purple-400 bg-purple-500/10",
  Scan: "text-slate-400 bg-slate-500/10",
};

const severityStyles: Record<string, string> = {
  Critical: "text-red-400 bg-red-500/10",
  High: "text-orange-400 bg-orange-500/10",
  Medium: "text-amber-400 bg-amber-500/10",
  Low: "text-cyan-400 bg-cyan-500/10",
};

const eventIcons: Record<string, any> = {
  "Device Added": Plus,
  "Device Removed": Minus,
  "IP Change": RefreshCw,
  "Port Change": ShieldAlert,
  Configuration: Settings,
  Scan: Network,
};

export default function TimelinePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredEvents = events.filter((event) => {
    const matchesSearch = Object.values(event).some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );

    const matchesFilter =
      filter === "All" || event.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <AppLayout
      title="Change Timeline"
      breadcrumb="Workspace / Change Timeline"
    >
      <div className="space-y-7">

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold">
            Change Timeline
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Track and investigate historical network modifications.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Events",
              value: events.length,
              icon: Activity,
              color: "text-cyan-400",
            },
            {
              label: "Device Additions",
              value: events.filter(e => e.type === "Device Added").length,
              icon: Plus,
              color: "text-emerald-400",
            },
            {
              label: "Configuration Changes",
              value: events.filter(e => e.type === "Configuration").length,
              icon: Settings,
              color: "text-purple-400",
            },
            {
              label: "High Risk Events",
              value: events.filter(
                e => e.severity === "Critical" || e.severity === "High"
              ).length,
              icon: ShieldAlert,
              color: "text-red-400",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">
                    {item.label}
                  </p>
                  <Icon size={20} className={item.color} />
                </div>

                <h3 className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {item.value.toString().padStart(2, "0")}
                </h3>
              </div>
            );
          })}
        </div>

        {/* Timeline Events */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">

          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">

            <div>
              <h2 className="font-semibold">
                Network Activity History
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Chronological record of detected network events.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">

              <div className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2">
                <Search size={16} className="text-slate-500" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events..."
                  className="w-36 bg-transparent text-sm outline-none"
                />
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2">
                <Filter size={15} className="text-slate-500" />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-300 outline-none"
                >
                  <option value="All">All Events</option>
                  <option value="Device Added">Device Added</option>
                  <option value="Device Removed">Device Removed</option>
                  <option value="IP Change">IP Change</option>
                  <option value="Port Change">Port Change</option>
                  <option value="Configuration">Configuration</option>
                  <option value="Scan">Scan</option>
                </select>
              </div>

            </div>
          </div>

          {/* Event List */}
          <div className="p-5">

            {filteredEvents.length > 0 ? (
              <div className="relative space-y-6">

                <div className="absolute bottom-5 left-[19px] top-5 w-px bg-slate-700" />

                {filteredEvents.map((event) => {
                  const Icon = eventIcons[event.type];

                  return (
                    <div
                      key={event.id}
                      className="relative flex gap-4"
                    >

                      <div className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#101a2b]">
                        <Icon size={18} className="text-cyan-400" />
                      </div>

                      <div className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-[#0c1423] p-4">

                        <div className="flex flex-wrap items-start justify-between gap-3">

                          <div>
                            <h3 className="font-semibold">
                              {event.title}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                              {event.id}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">

                            <span className={`rounded-full px-3 py-1 text-xs ${typeStyles[event.type]}`}>
                              {event.type}
                            </span>

                            <span className={`rounded-full px-3 py-1 text-xs ${severityStyles[event.severity]}`}>
                              {event.severity}
                            </span>

                          </div>
                        </div>

                        <p className="mt-3 text-sm text-slate-400">
                          {event.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">

                          <span className="flex items-center gap-1">
                            <Network size={13} />
                            {event.device}
                          </span>

                          <span>
                            IP: <span className="font-mono text-cyan-400">{event.ip}</span>
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {event.date} · {event.time}
                          </span>

                        </div>

                      </div>
                    </div>
                  );
                })}

              </div>
            ) : (
              <div className="p-12 text-center text-sm text-slate-500">
                No matching network events found.
              </div>
            )}

          </div>

          <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
            Showing {filteredEvents.length} of {events.length} network events
          </div>

        </div>

      </div>
    </AppLayout>
  );
}
