
"use client";
import SecurityIncidentReport from "@/Components/reports/SecurityIncidentReport";
import { useCallback, useEffect, useMemo, useState } from "react";

interface SecurityEvent {
  _id: string;
  eventId: string;
  deviceId?: string;
  hostname?: string;
  source: string;
  eventType: string;
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  domain?: string;
  sourceIp?: string;
  destinationIp?: string;
  detectedAt: string;
  status: string;
  simulated: boolean;
}

const severityStyles: Record<string, string> = {
  low: "border-blue-500/40 bg-blue-500/10 text-blue-300",
  medium: "border-yellow-500/40 bg-yellow-500/10 text-yellow-300",
  high: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  critical: "border-red-500/40 bg-red-500/10 text-red-300",
};

export default function SecurityHistoryPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchEvents = useCallback(async () => {
    try {
      const response = await fetch(
        "/api/security-events?labId=COMPUTER-LAB-1",
        {
          cache: "no-store",
          credentials: "same-origin",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load security history.");
      }

      setEvents(Array.isArray(data.events) ? data.events : []);
      setLastUpdated(new Date().toLocaleTimeString());
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load security history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();

    const interval = window.setInterval(fetchEvents, 15000);

    return () => window.clearInterval(interval);
  }, [fetchEvents]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        [
          event.title,
          event.description,
          event.hostname,
          event.deviceId,
          event.sourceIp,
          event.domain,
          event.eventId,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(searchText));

      const matchesSeverity =
        severity === "all" || event.severity === severity;

      const matchesStatus =
        status === "all" || event.status === status;

      const eventDate = new Date(event.detectedAt);

      const matchesFrom =
        !dateFrom ||
        eventDate >= new Date(`${dateFrom}T00:00:00`);

      const matchesTo =
        !dateTo ||
        eventDate <= new Date(`${dateTo}T23:59:59.999`);

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [events, search, severity, status, dateFrom, dateTo]);

  const countBySeverity = (level: string) =>
    events.filter((event) => event.severity === level).length;

  const unresolvedCount = events.filter(
    (event) => event.status === "new" || event.status === "investigating"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setSeverity("all");
    setStatus("all");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
              NetDiff Security Center
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Security Incident History
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Centralized record of detected security events and incidents.
            </p>
          </div>

          <button
            onClick={fetchEvents}
            disabled={loading}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            ↻ Refresh History
          </button>
        </div>

        {/* Simulation notice */}
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="font-semibold text-amber-300">
            Data Source Transparency
          </p>

          <p className="mt-1 text-sm text-slate-300">
            Each event is individually labelled as simulated or non-simulated.
            A non-simulated event is not automatically proof of a verified attack.
          </p>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            {
              label: "Total Incidents",
              value: events.length,
              color: "text-white",
            },
            {
              label: "Critical",
              value: countBySeverity("critical"),
              color: "text-red-400",
            },
            {
              label: "High",
              value: countBySeverity("high"),
              color: "text-orange-400",
            },
            {
              label: "Medium",
              value: countBySeverity("medium"),
              color: "text-yellow-400",
            },
            {
              label: "Unresolved",
              value: unresolvedCount,
              color: "text-blue-400",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Search and Filter Incidents
            </h2>

            <button
              onClick={clearFilters}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              Clear Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs text-slate-400">
                Search incidents
              </label>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search device, IP, event..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-slate-400">
                Severity
              </label>

              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-slate-400">
                Incident Status
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-slate-400">
                From Date
              </label>

              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-slate-400">
                To Date
              </label>

              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                min={dateFrom || undefined}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm"
              />
            </div>
          </div>
        </div>

        {/* History list */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Incident Records</h2>

          <p className="text-xs text-slate-400">
            Showing {filteredEvents.length} of {events.length} incidents
            {lastUpdated && ` · Updated ${lastUpdated}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            Loading incident history...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-12 text-center">
            <div className="text-4xl">🛡️</div>

            <h3 className="mt-4 text-lg font-semibold">
              No Matching Incidents
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Try changing your filters or wait for new events.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <article
                key={event.eventId || event._id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-600"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {event.title}
                    </h3>

                    <p className="mt-1 text-xs capitalize text-slate-400">
                      {event.eventType.replaceAll("_", " ")}
                    </p>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${
                      severityStyles[event.severity] || severityStyles.low
                    }`}
                  >
                    {event.severity}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-300">
                  {event.description}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-800 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500">Device</p>
                    <p className="mt-1">
                      {event.hostname || event.deviceId || "Unknown"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Source</p>
                    <p className="mt-1 capitalize">{event.source}</p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Status</p>
                    <p className="mt-1 capitalize">{event.status}</p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Detected At</p>
                    <p className="mt-1">
                      {new Date(event.detectedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {(event.sourceIp || event.destinationIp || event.domain) && (
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
                    {event.sourceIp && (
                      <span>Source IP: {event.sourceIp}</span>
                    )}

                    {event.destinationIp && (
                      <span>Destination IP: {event.destinationIp}</span>
                    )}

                    {event.domain && (
                      <span className="break-all">Domain: {event.domain}</span>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
                  <span className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-300">
                    {event.simulated ? "SIMULATED EVENT" : "NON-SIMULATED EVENT"}
                  </span>

                  <span className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-400">
                    ID: {event.eventId}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-500">
          NetDiff Security Incident Management · Persistent Event Records
        </div>
      </div>
    </main>
  );
}
