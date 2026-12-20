
"use client";

import { useEffect, useMemo, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  Activity,
  Search,
  Network,
  Plus,
  Minus,
  RefreshCw,
  Settings,
  Clock,
  Filter,
  Camera,
  GitCompareArrows,
  AlertCircle,
} from "lucide-react";

type Snapshot = {
  _id: string;
  snapshotId: string;
  name: string;
  deviceCount: number;
  createdAt: string;
};

type DeviceChange = {
  hostname?: string;
  changeType: "added" | "removed" | "modified";
  ipAddress?: string;
  previousIpAddress?: string;
  changedFields?: string[];
  details?: string;
};

type Comparison = {
  _id: string;
  comparisonId: string;
  name?: string;
  createdAt: string;
  baselineSnapshot?: { snapshotId?: string; name?: string };
  currentSnapshot?: { snapshotId?: string; name?: string };
  addedDevices: number;
  removedDevices: number;
  modifiedDevices: number;
  changes: DeviceChange[];
};

type TimelineEvent = {
  id: string;
  title: string;
  description: string;
  device: string;
  ip: string;
  type: string;
  date: string;
  timestamp: number;
};

const typeStyles: Record<string, string> = {
  Snapshot: "text-cyan-400 bg-cyan-500/10",
  Comparison: "text-purple-400 bg-purple-500/10",
  "Device Added": "text-emerald-400 bg-emerald-500/10",
  "Device Removed": "text-red-400 bg-red-500/10",
  "IP Change": "text-cyan-400 bg-cyan-500/10",
  Configuration: "text-amber-400 bg-amber-500/10",
};

const eventIcons: Record<string, any> = {
  Snapshot: Camera,
  Comparison: GitCompareArrows,
  "Device Added": Plus,
  "Device Removed": Minus,
  "IP Change": RefreshCw,
  Configuration: Settings,
};

function formatDate(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TimelinePage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [comparisons, setComparisons] = useState<Comparison[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTimeline() {
    try {
      setLoading(true);
      setError("");

      const [snapshotResponse, comparisonResponse] = await Promise.all([
        fetch("/api/snapshots", { cache: "no-store" }),
        fetch("/api/comparisons", { cache: "no-store" }),
      ]);

      if (!snapshotResponse.ok || !comparisonResponse.ok) {
        throw new Error("Could not load timeline data from the server.");
      }

      const snapshotData = await snapshotResponse.json();
      const comparisonData = await comparisonResponse.json();

      setSnapshots(snapshotData.snapshots || []);
      setComparisons(comparisonData.comparisons || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTimeline();
  }, []);

  const events = useMemo<TimelineEvent[]>(() => {
    const snapshotEvents: TimelineEvent[] = snapshots.map((snapshot) => ({
      id: snapshot.snapshotId,
      title: "Network Snapshot Created",
      description: `${snapshot.name} — ${snapshot.deviceCount} device(s) recorded.`,
      device: "Network",
      ip: "—",
      type: "Snapshot",
      date: formatDate(snapshot.createdAt),
      timestamp: new Date(snapshot.createdAt).getTime(),
    }));

    const comparisonEvents: TimelineEvent[] = comparisons.flatMap(
      (comparison) => {
        const createdAt = comparison.createdAt;
        const timestamp = new Date(createdAt).getTime();

        const summaryEvent: TimelineEvent = {
          id: `${comparison.comparisonId}-summary`,
          title: "Network Comparison Generated",
          description: `Compared ${
            comparison.baselineSnapshot?.snapshotId || "baseline snapshot"
          } with ${
            comparison.currentSnapshot?.snapshotId || "current snapshot"
          }. ${comparison.addedDevices} added, ${
            comparison.removedDevices
          } removed, and ${comparison.modifiedDevices} modified device(s).`,
          device: "Network",
          ip: "—",
          type: "Comparison",
          date: formatDate(createdAt),
          timestamp,
        };

        const changeEvents: TimelineEvent[] = (
          comparison.changes || []
        ).map((change, index) => {
          let type = "Configuration";
          let title = "Device Configuration Changed";

          if (change.changeType === "added") {
            type = "Device Added";
            title = "Device Added to Network";
          } else if (change.changeType === "removed") {
            type = "Device Removed";
            title = "Device Removed from Network";
          } else if (
            change.changedFields?.includes("ipAddress")
          ) {
            type = "IP Change";
            title = "Device IP Address Changed";
          }

          const description =
            change.details ||
            (change.changeType === "added"
              ? "A device was present in the newer network snapshot."
              : change.changeType === "removed"
                ? "A device was present in the earlier snapshot but not the newer one."
                : "A device property changed between the two snapshots.");

          return {
            id: `${comparison.comparisonId}-change-${index}`,
            title,
            description,
            device: change.hostname || "Unknown Device",
            ip: change.ipAddress || change.previousIpAddress || "—",
            type,
            date: formatDate(createdAt),
            timestamp,
          };
        });

        return [summaryEvent, ...changeEvents];
      }
    );

    return [...snapshotEvents, ...comparisonEvents].sort(
      (a, b) => b.timestamp - a.timestamp
    );
  }, [snapshots, comparisons]);

  const filteredEvents = events.filter((event) => {
    const matchesSearch = [
      event.id,
      event.title,
      event.description,
      event.device,
      event.ip,
      event.type,
      event.date,
    ].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );

    const matchesFilter = filter === "All" || event.type === filter;

    return matchesSearch && matchesFilter;
  });

  const deviceChangeCount = events.filter((event) =>
    ["Device Added", "Device Removed", "IP Change", "Configuration"].includes(
      event.type
    )
  ).length;

  const statistics = [
    {
      label: "Total Events",
      value: events.length,
      icon: Activity,
      color: "text-cyan-400",
    },
    {
      label: "Snapshots",
      value: snapshots.length,
      icon: Camera,
      color: "text-emerald-400",
    },
    {
      label: "Comparisons",
      value: comparisons.length,
      icon: GitCompareArrows,
      color: "text-purple-400",
    },
    {
      label: "Device Changes",
      value: deviceChangeCount,
      icon: RefreshCw,
      color: "text-amber-400",
    },
  ];

  return (
    <AppLayout
      title="Change Timeline"
      breadcrumb="Workspace / Change Timeline"
    >
      <div className="space-y-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Change Timeline</h1>
            <p className="mt-2 text-sm text-slate-400">
              Track historical snapshots, comparisons, and recorded network changes.
            </p>
          </div>

          <button
            onClick={loadTimeline}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={18} />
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
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <Icon size={20} className={item.color} />
                </div>

                <h3 className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {item.value.toString().padStart(2, "0")}
                </h3>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold">Network Activity History</h2>
              <p className="mt-1 text-xs text-slate-500">
                Events generated from saved snapshots and comparisons.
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
                  <option value="Snapshot">Snapshot</option>
                  <option value="Comparison">Comparison</option>
                  <option value="Device Added">Device Added</option>
                  <option value="Device Removed">Device Removed</option>
                  <option value="IP Change">IP Change</option>
                  <option value="Configuration">Configuration</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-5">
            {loading ? (
              <div className="p-12 text-center text-sm text-slate-400">
                Loading network activity...
              </div>
            ) : filteredEvents.length > 0 ? (
              <div className="relative space-y-6">
                <div className="absolute bottom-5 left-[19px] top-5 w-px bg-slate-700" />

                {filteredEvents.map((event) => {
                  const Icon = eventIcons[event.type] || Network;

                  return (
                    <div key={event.id} className="relative flex gap-4">
                      <div className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#101a2b]">
                        <Icon size={18} className="text-cyan-400" />
                      </div>

                      <div className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-[#0c1423] p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">{event.title}</h3>
                            <p className="mt-1 text-xs text-slate-500">
                              {event.id}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              typeStyles[event.type] ||
                              "text-slate-400 bg-slate-500/10"
                            }`}
                          >
                            {event.type}
                          </span>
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
                            IP:{" "}
                            <span className="font-mono text-cyan-400">
                              {event.ip}
                            </span>
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {event.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center text-sm text-slate-500">
                {error
                  ? "Timeline data could not be loaded."
                  : "No matching network events found."}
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
