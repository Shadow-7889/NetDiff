
"use client";

import { useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  GitCompareArrows,
  Plus,
  Minus,
  RefreshCw,
  ShieldAlert,
  Network,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

const snapshots = [
  { id: "SNAP-001", name: "First Network Record" },
  { id: "SNAP-002", name: "Initial Network Discovery" },
  { id: "SNAP-003", name: "Weekly Network Backup" },
  { id: "SNAP-004", name: "Current Network State" },
];

const comparisonData: Record<string, any> = {
  "SNAP-001": {
    devices: ["Main Router", "Development PC", "Office Laptop"],
  },
  "SNAP-002": {
    devices: [
      "Main Router",
      "Development PC",
      "Office Laptop",
      "Database Server",
    ],
  },
  "SNAP-003": {
    devices: [
      "Main Router",
      "Development PC",
      "Database Server",
      "Unknown Device",
    ],
  },
  "SNAP-004": {
    devices: [
      "Main Router",
      "Development PC",
      "Database Server",
      "Unknown Device",
      "Office Laptop",
    ],
  },
};

export default function ComparisonPage() {
  const [oldSnapshot, setOldSnapshot] = useState("SNAP-002");
  const [newSnapshot, setNewSnapshot] = useState("SNAP-004");
  const [compared, setCompared] = useState(true);

  const oldDevices = comparisonData[oldSnapshot].devices;
  const newDevices = comparisonData[newSnapshot].devices;

  const added = newDevices.filter(
    (device: string) => !oldDevices.includes(device)
  );

  const removed = oldDevices.filter(
    (device: string) => !newDevices.includes(device)
  );

  const unchanged = newDevices.filter(
    (device: string) => oldDevices.includes(device)
  );

  const handleCompare = () => {
    if (oldSnapshot === newSnapshot) {
      alert("Please select two different snapshots.");
      return;
    }

    setCompared(true);
  };

  return (
    <AppLayout
      title="Network Comparison"
      breadcrumb="Workspace / Comparison"
    >
      <div className="space-y-7">

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold">
            Network Comparison
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Compare historical network states and identify security changes.
          </p>
        </div>

        {/* Snapshot Selection */}
        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6">

          <div className="mb-6 flex items-center gap-2">
            <GitCompareArrows className="text-cyan-400" size={21} />
            <h2 className="font-semibold">
              Select Snapshots to Compare
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-[1fr_auto_1fr] md:items-end">

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Previous Snapshot
              </label>

              <select
                value={oldSnapshot}
                onChange={(e) => setOldSnapshot(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0c1423] p-3 text-sm text-white outline-none focus:border-cyan-400"
              >
                {snapshots.map((snapshot) => (
                  <option key={snapshot.id} value={snapshot.id}>
                    {snapshot.name} ({snapshot.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden pb-3 text-cyan-400 md:block">
              <ArrowRight size={24} />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Current Snapshot
              </label>

              <select
                value={newSnapshot}
                onChange={(e) => setNewSnapshot(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0c1423] p-3 text-sm text-white outline-none focus:border-cyan-400"
              >
                {snapshots.map((snapshot) => (
                  <option key={snapshot.id} value={snapshot.id}>
                    {snapshot.name} ({snapshot.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleCompare}
            className="mt-6 flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <GitCompareArrows size={17} />
            Compare Snapshots
          </button>
        </div>

        {/* Comparison Results */}
        {compared && (
          <>
            {/* Summary */}
            <div>
              <h2 className="mb-4 text-lg font-semibold">
                Comparison Summary
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <Network className="text-cyan-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Total Current Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-cyan-400">
                    {newDevices.length}
                  </h3>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <Plus className="text-emerald-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Added Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-emerald-400">
                    {added.length}
                  </h3>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <Minus className="text-red-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Removed Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-red-400">
                    {removed.length}
                  </h3>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <CheckCircle className="text-cyan-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Unchanged Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-cyan-400">
                    {unchanged.length}
                  </h3>
                </div>

              </div>
            </div>

            {/* Added Devices */}
            <div className="rounded-xl border border-emerald-500/20 bg-[#101a2b]">
              <div className="flex items-center gap-2 border-b border-slate-800 p-5">
                <Plus className="text-emerald-400" size={20} />
                <h2 className="font-semibold text-emerald-400">
                  Newly Added Devices
                </h2>
              </div>

              <div className="p-5">
                {added.length > 0 ? added.map((device: string) => (
                  <div key={device} className="flex items-center justify-between border-b border-slate-800 py-3 last:border-0">
                    <span>{device}</span>
                    <span className="text-xs text-emerald-400">New Device</span>
                  </div>
                )) : (
                  <p className="text-sm text-slate-500">
                    No new devices detected.
                  </p>
                )}
              </div>
            </div>

            {/* Removed Devices */}
            <div className="rounded-xl border border-red-500/20 bg-[#101a2b]">
              <div className="flex items-center gap-2 border-b border-slate-800 p-5">
                <Minus className="text-red-400" size={20} />
                <h2 className="font-semibold text-red-400">
                  Removed Devices
                </h2>
              </div>

              <div className="p-5">
                {removed.length > 0 ? removed.map((device: string) => (
                  <div key={device} className="flex items-center justify-between border-b border-slate-800 py-3 last:border-0">
                    <span>{device}</span>
                    <span className="text-xs text-red-400">Removed</span>
                  </div>
                )) : (
                  <p className="text-sm text-slate-500">
                    No removed devices detected.
                  </p>
                )}
              </div>
            </div>

            {/* Unchanged Devices */}
            <div className="rounded-xl border border-slate-800 bg-[#101a2b]">
              <div className="flex items-center gap-2 border-b border-slate-800 p-5">
                <CheckCircle className="text-cyan-400" size={20} />
                <h2 className="font-semibold">
                  Unchanged Devices
                </h2>
              </div>

              <div className="p-5">
                {unchanged.map((device: string) => (
                  <div key={device} className="flex items-center justify-between border-b border-slate-800 py-3 last:border-0">
                    <span>{device}</span>
                    <span className="text-xs text-cyan-400">Unchanged</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Security Notice */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
              <ShieldAlert className="mt-0.5 text-amber-400" size={21} />

              <div>
                <h3 className="font-semibold text-amber-400">
                  Security Analysis
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {added.length > 0
                    ? `${added.length} newly discovered device(s) require identity verification.`
                    : "No newly added devices were detected in this comparison."}
                </p>
              </div>
            </div>
          </>
        )}

      </div>
    </AppLayout>
  );
}
