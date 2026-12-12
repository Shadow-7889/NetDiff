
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

const snapshots = [
  {
    id: "SNAP-004",
    name: "Current Network State",
    date: "12 Dec 2026",
    time: "10:30 AM",
    devices: 24,
    changes: 5,
    status: "Latest",
  },
  {
    id: "SNAP-003",
    name: "Weekly Network Backup",
    date: "10 Dec 2026",
    time: "04:15 PM",
    devices: 22,
    changes: 3,
    status: "Saved",
  },
  {
    id: "SNAP-002",
    name: "Initial Network Discovery",
    date: "08 Dec 2026",
    time: "11:20 AM",
    devices: 20,
    changes: 0,
    status: "Saved",
  },
  {
    id: "SNAP-001",
    name: "First Network Record",
    date: "05 Dec 2026",
    time: "09:00 AM",
    devices: 18,
    changes: 0,
    status: "Saved",
  },
];

export default function SnapshotsPage() {
  return (
    <AppLayout
      title="Network Snapshots"
      breadcrumb="Workspace / Snapshots"
    >
      <div className="space-y-7">

        {/* Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Network Snapshots</h1>
            <p className="mt-2 text-sm text-slate-400">
              Capture and manage historical network states.
            </p>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Plus size={18} />
            Create Snapshot
          </button>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Snapshots", value: "04", icon: Camera, color: "text-cyan-400" },
            { label: "Latest Devices", value: "24", icon: Network, color: "text-emerald-400" },
            { label: "Detected Changes", value: "05", icon: ArrowUpRight, color: "text-amber-400" },
            { label: "Storage Used", value: "12 MB", icon: HardDrive, color: "text-purple-400" },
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

        {/* Snapshot List */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">

          <div className="border-b border-slate-800 p-5">
            <h2 className="font-semibold">Saved Network Snapshots</h2>
            <p className="mt-1 text-xs text-slate-500">
              Historical records of network configurations.
            </p>
          </div>

          <div className="divide-y divide-slate-800">
            {snapshots.map((snapshot) => (
              <div
                key={snapshot.id}
                className="flex flex-wrap items-center justify-between gap-5 p-5 transition hover:bg-slate-800/30"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
                    <Camera size={22} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">
                        {snapshot.name}
                      </h3>

                      {snapshot.status === "Latest" && (
                        <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                          Latest
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {snapshot.id}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {snapshot.date} · {snapshot.time}
                      </span>

                      <span className="flex items-center gap-1">
                        <Network size={13} />
                        {snapshot.devices} Devices
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      Network Changes
                    </p>
                    <p className="mt-1 font-semibold text-amber-400">
                      {snapshot.changes}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400 hover:text-cyan-400"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Information */}
        <div className="flex items-start gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-5">
          <ShieldCheck size={20} className="mt-0.5 text-cyan-400" />

          <div>
            <h3 className="font-semibold text-cyan-400">
              Snapshot Protection
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Historical snapshots help identify unauthorized network
              modifications and investigate unexpected changes.
            </p>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
