
"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  Camera,
  Clock,
  Network,
  HardDrive,
  ArrowUpRight,
  ShieldCheck,
  Plus,
} from "lucide-react";

interface Snapshot {
  _id: string;
  snapshotId: string;
  name: string;
  deviceCount: number;
  createdAt: string;
  devices: unknown[];
}

export default function SnapshotsPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadSnapshots() {
    try {
      const response = await fetch("/api/snapshots");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Unable to load snapshots");
      }

      setSnapshots(data.snapshots);
    } catch {
      setError("Failed to load snapshots.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSnapshots();
  }, []);

  async function createSnapshot() {
    setCreating(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/snapshots", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `Network Snapshot ${new Date().toLocaleString()}`,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Snapshot creation failed");
      }

      setMessage("Network snapshot created successfully!");
      await loadSnapshots();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setCreating(false);
    }
  }

  const latest = snapshots[0];

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <AppLayout title="Network Snapshots" breadcrumb="Workspace / Snapshots">
      <div className="space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Network Snapshots</h1>
            <p className="mt-2 text-sm text-slate-400">
              Capture and manage historical network states.
            </p>
          </div>

          <button
            onClick={createSnapshot}
            disabled={creating}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            <Plus size={18} />
            {creating ? "Creating..." : "Create Snapshot"}
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            {message}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Snapshots",
              value: loading ? "..." : snapshots.length,
              icon: Camera,
              color: "text-cyan-400",
            },
            {
              label: "Latest Devices",
              value: loading ? "..." : latest?.deviceCount ?? 0,
              icon: Network,
              color: "text-emerald-400",
            },
            {
              label: "Detected Changes",
              value: "—",
              icon: ArrowUpRight,
              color: "text-amber-400",
            },
            {
              label: "Storage Used",
              value: "—",
              icon: HardDrive,
              color: "text-purple-400",
            },
          ].map((item) => {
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
                  {item.value}
                </h3>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">
          <div className="border-b border-slate-800 p-5">
            <h2 className="font-semibold">Saved Network Snapshots</h2>
            <p className="mt-1 text-xs text-slate-500">
              Historical records retrieved from MongoDB.
            </p>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-400">
              Loading snapshots...
            </p>
          ) : snapshots.length === 0 ? (
            <p className="p-8 text-center text-slate-400">
              No snapshots yet. Click Create Snapshot to save your first
              network state.
            </p>
          ) : (
            <div className="divide-y divide-slate-800">
              {snapshots.map((snapshot, index) => (
                <div
                  key={snapshot._id}
                  className="flex flex-wrap items-center justify-between gap-5 p-5 transition hover:bg-slate-800/30"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
                      <Camera size={22} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{snapshot.name}</h3>
                        {index === 0 && (
                          <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                            Latest
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        {snapshot.snapshotId}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock size={13} />
                          {formatDate(snapshot.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Network size={13} />
                          {snapshot.deviceCount} Devices
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      Captured Devices
                    </p>
                    <p className="mt-1 font-semibold text-cyan-400">
                      {snapshot.deviceCount}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-5">
          <ShieldCheck size={20} className="mt-0.5 text-cyan-400" />
          <div>
            <h3 className="font-semibold text-cyan-400">
              Snapshot Protection
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Historical snapshots preserve device information for later
              comparison and security investigations.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
