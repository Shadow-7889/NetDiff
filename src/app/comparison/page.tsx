
"use client";

import { useEffect, useState } from "react";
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
  AlertCircle,
} from "lucide-react";

interface Snapshot {
  _id: string;
  snapshotId: string;
  name: string;
  deviceCount: number;
  devices: {
    hostname: string;
    ipAddress: string;
    previousIpAddress?: string;
    macAddress?: string;
    status?: string;
  }[];
  createdAt: string;
}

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
  baselineSnapshot: {
    _id: string;
    snapshotId: string;
    name: string;
  };
  currentSnapshot: {
    _id: string;
    snapshotId: string;
    name: string;
  };
  addedDevices: number;
  removedDevices: number;
  modifiedDevices: number;
  changes: DeviceChange[];
  createdAt: string;
}

export default function ComparisonPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [comparisons, setComparisons] = useState<Comparison[]>([]);
  const [oldSnapshot, setOldSnapshot] = useState("");
  const [newSnapshot, setNewSnapshot] = useState("");
  const [selectedComparison, setSelectedComparison] =
    useState<Comparison | null>(null);

  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [snapshotResponse, comparisonResponse] =
        await Promise.all([
          fetch("/api/snapshots"),
          fetch("/api/comparisons"),
        ]);

      const snapshotData = await snapshotResponse.json();
      const comparisonData = await comparisonResponse.json();

      if (!snapshotResponse.ok || !snapshotData.success) {
        throw new Error("Unable to load snapshots.");
      }

      if (!comparisonResponse.ok || !comparisonData.success) {
        throw new Error("Unable to load comparison history.");
      }

      const snapshotList: Snapshot[] = snapshotData.snapshots || [];
      const comparisonList: Comparison[] =
        comparisonData.comparisons || [];

      setSnapshots(snapshotList);
      setComparisons(comparisonList);

      if (snapshotList.length >= 2) {
        setOldSnapshot((previous) =>
          previous || snapshotList[snapshotList.length - 1]._id
        );
        setNewSnapshot((previous) =>
          previous || snapshotList[0]._id
        );
      }

      if (comparisonList.length > 0) {
        setSelectedComparison(comparisonList[0]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCompare = async () => {
    if (!oldSnapshot || !newSnapshot) {
      setError("Please select two snapshots.");
      return;
    }

    if (oldSnapshot === newSnapshot) {
      setError("Please select two different snapshots.");
      return;
    }

    try {
      setComparing(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/comparisons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          baselineSnapshotId: oldSnapshot,
          currentSnapshotId: newSnapshot,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Comparison could not be completed."
        );
      }

      setSuccess("Network comparison completed successfully.");

      await loadData();

      if (data.comparison) {
        setSelectedComparison(data.comparison);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Comparison failed."
      );
    } finally {
      setComparing(false);
    }
  };

  const currentSnapshot = snapshots.find(
    (snapshot) =>
      snapshot._id === selectedComparison?.currentSnapshot?._id
  );

  const unchangedDevices = currentSnapshot
    ? Math.max(
        0,
        currentSnapshot.deviceCount -
          (selectedComparison?.addedDevices || 0) -
          (selectedComparison?.modifiedDevices || 0)
      )
    : 0;

  const formatDate = (date: string) =>
    new Date(date).toLocaleString();

  return (
    <AppLayout
      title="Network Comparison"
      breadcrumb="Workspace / Comparison"
    >
      <div className="space-y-7">
        <div>
          <h1 className="text-2xl font-bold">
            Network Comparison
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Compare historical network snapshots and identify changes.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            {success}
          </div>
        )}

        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6">
          <div className="mb-6 flex items-center gap-2">
            <GitCompareArrows className="text-cyan-400" size={21} />
            <h2 className="font-semibold">
              Select Snapshots to Compare
            </h2>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">
              Loading snapshots...
            </p>
          ) : snapshots.length < 2 ? (
            <p className="text-sm text-amber-400">
              At least two snapshots are required to perform a comparison.
            </p>
          ) : (
            <>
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
                      <option key={snapshot._id} value={snapshot._id}>
                        {snapshot.name} ({snapshot.snapshotId})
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
                      <option key={snapshot._id} value={snapshot._id}>
                        {snapshot.name} ({snapshot.snapshotId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleCompare}
                disabled={comparing || loading}
                className="mt-6 flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {comparing ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <GitCompareArrows size={17} />
                )}
                {comparing ? "Comparing..." : "Compare Snapshots"}
              </button>
            </>
          )}
        </div>

        {selectedComparison && (
          <>
            <div>
              <h2 className="mb-2 text-lg font-semibold">
                Comparison Summary
              </h2>
              <p className="mb-4 text-sm text-slate-400">
                {selectedComparison.name}
              </p>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <Network className="text-cyan-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Total Current Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-cyan-400">
                    {currentSnapshot?.deviceCount ?? "—"}
                  </h3>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <Plus className="text-emerald-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Added Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-emerald-400">
                    {selectedComparison.addedDevices}
                  </h3>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <Minus className="text-red-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Removed Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-red-400">
                    {selectedComparison.removedDevices}
                  </h3>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <RefreshCw className="text-amber-400" size={21} />
                  <p className="mt-4 text-sm text-slate-400">
                    Modified Devices
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-amber-400">
                    {selectedComparison.modifiedDevices}
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#101a2b]">
              <div className="flex items-center gap-2 border-b border-slate-800 p-5">
                <ShieldAlert className="text-amber-400" size={20} />
                <h2 className="font-semibold">
                  Detected Network Changes
                </h2>
              </div>

              <div className="p-5">
                {selectedComparison.changes.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No network changes detected between these snapshots.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {selectedComparison.changes.map((change, index) => (
                      <div
                        key={`${change.hostname}-${index}`}
                        className="rounded-lg border border-slate-700 bg-[#0c1423] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">
                              {change.hostname}
                            </h3>
                            <p className="mt-1 text-sm text-slate-400">
                              {change.details}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              change.changeType === "added"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : change.changeType === "removed"
                                ? "bg-red-500/10 text-red-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            {change.changeType.toUpperCase()}
                          </span>
                        </div>

                        {change.changeType === "modified" && (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg bg-slate-800/50 p-3">
                              <p className="text-xs text-slate-400">
                                Previous IP Address
                              </p>
                              <p className="mt-1 text-sm">
                                {change.previousIpAddress || "—"}
                              </p>
                            </div>
                            <div className="rounded-lg bg-slate-800/50 p-3">
                              <p className="text-xs text-slate-400">
                                Current IP Address
                              </p>
                              <p className="mt-1 text-sm">
                                {change.ipAddress || "—"}
                              </p>
                            </div>
                          </div>
                        )}

                        {change.changeType !== "modified" && (
                          <p className="mt-3 text-sm text-slate-300">
                            IP Address: {change.ipAddress}
                          </p>
                        )}

                        {change.changedFields &&
                          change.changedFields.length > 0 && (
                            <p className="mt-3 text-xs text-slate-400">
                              Changed fields:{" "}
                              {change.changedFields.join(", ")}
                            </p>
                          )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
              <h3 className="font-semibold">
                Security Analysis
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {selectedComparison.addedDevices > 0
                  ? `${selectedComparison.addedDevices} newly discovered device(s) require identity verification.`
                  : selectedComparison.modifiedDevices > 0
                  ? `${selectedComparison.modifiedDevices} device(s) have modified network properties. Review these changes.`
                  : selectedComparison.removedDevices > 0
                  ? `${selectedComparison.removedDevices} device(s) are no longer present in the current snapshot.`
                  : "No device additions, removals, or modifications were detected."}
              </p>
            </div>
          </>
        )}

        <div className="rounded-xl border border-slate-800 bg-[#101a2b]">
          <div className="border-b border-slate-800 p-5">
            <h2 className="font-semibold">
              Comparison History
            </h2>
          </div>

          <div className="p-5">
            {comparisons.length === 0 ? (
              <p className="text-sm text-slate-400">
                No saved comparisons yet.
              </p>
            ) : (
              <div className="space-y-3">
                {comparisons.map((comparison) => (
                  <button
                    key={comparison._id}
                    onClick={() => setSelectedComparison(comparison)}
                    className={`w-full rounded-lg border p-4 text-left transition ${
                      selectedComparison?._id === comparison._id
                        ? "border-cyan-500/50 bg-cyan-500/5"
                        : "border-slate-700 bg-[#0c1423] hover:border-slate-500"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">
                          {comparison.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {comparison.comparisonId} ·{" "}
                          {formatDate(comparison.createdAt)}
                        </p>
                      </div>

                      <div className="flex gap-3 text-xs">
                        <span className="text-emerald-400">
                          +{comparison.addedDevices}
                        </span>
                        <span className="text-red-400">
                          -{comparison.removedDevices}
                        </span>
                        <span className="text-amber-400">
                          ~{comparison.modifiedDevices}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
           </div>
      </div>
      </div>
    </AppLayout>
  );
}