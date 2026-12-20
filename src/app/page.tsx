
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppLayout from "@/Components/layout/AppLayout";
import {
  Network,
  MonitorCheck,
  ShieldAlert,
  GitCompareArrows,
} from "lucide-react";

interface Device {
  _id: string;
  hostname: string;
  ipAddress: string;
  deviceType: string;
  status: "active" | "inactive" | "unknown";
}

export default function Home() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/devices");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to retrieve device information");
        }

        setDevices(data.devices);
      } catch {
        setError("Unable to load dashboard data. Check database connection.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const totalDevices = devices.length;
  const activeDevices = devices.filter(
    (device) => device.status === "active"
  ).length;

  const inactiveDevices = devices.filter(
    (device) => device.status === "inactive"
  ).length;

  const availability =
    totalDevices > 0
      ? ((activeDevices / totalDevices) * 100).toFixed(1)
      : "0.0";

  const stats = [
    {
      label: "Total Devices",
      value: loading ? "..." : totalDevices,
      change: "Registered devices",
      icon: Network,
    },
    {
      label: "Active Devices",
      value: loading ? "..." : activeDevices,
      change: "Currently marked active",
      icon: MonitorCheck,
    },
    {
      label: "Inactive Devices",
      value: loading ? "..." : inactiveDevices,
      change: "Currently marked inactive",
      icon: ShieldAlert,
    },
    {
      label: "Network Changes",
      value: "—",
      change: "Snapshot comparison not yet connected",
      icon: GitCompareArrows,
    },
  ];

  return (
    <AppLayout title="Network Overview" breadcrumb="Dashboard">
      <div className="space-y-8">

        <div>
          <h1 className="text-2xl font-bold">Network Overview</h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor network devices, changes and security exposures.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{stat.label}</p>
                  <Icon size={20} className="text-cyan-400" />
                </div>

                <h3 className="mt-4 text-3xl font-bold">
                  {stat.value}
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  {stat.change}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-5 xl:grid-cols-3">

          <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6 xl:col-span-2">
            <h3 className="font-semibold">Network Health</h3>

            <p className="mt-1 text-xs text-slate-500">
              Based on registered device status
            </p>

            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">
                  Device Availability
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-400">
                  {loading ? "..." : `${availability}%`}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Registered Devices
                </p>
                <p className="mt-2 text-2xl font-bold text-cyan-400">
                  {loading ? "..." : totalDevices}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Unknown Status
                </p>
                <p className="mt-2 text-2xl font-bold text-amber-400">
                  {loading
                    ? "..."
                    : devices.filter((d) => d.status === "unknown").length}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="mb-2 flex justify-between text-xs text-slate-400">
                <span>Device availability</span>
                <span>{loading ? "..." : `${availability}%`}</span>
              </div>

              <div className="h-2 rounded-full bg-slate-800">
                <div
                  className="h-2 rounded-full bg-cyan-400 transition-all"
                  style={{
                    width: loading ? "0%" : `${availability}%`,
                  }}
                />
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Note: Availability represents the manually recorded device
              status, not live network monitoring.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6">
            <h3 className="font-semibold">Inventory Summary</h3>

            <p className="mt-1 text-xs text-slate-500">
              Devices grouped by status
            </p>

            <div className="mt-7 space-y-6">
              {[
                {
                  name: "Active",
                  count: activeDevices,
                  color: "bg-emerald-400",
                },
                {
                  name: "Inactive",
                  count: inactiveDevices,
                  color: "bg-red-400",
                },
                {
                  name: "Unknown",
                  count: devices.filter(
                    (d) => d.status === "unknown"
                  ).length,
                  color: "bg-amber-400",
                },
              ].map((item) => {
                const percentage =
                  totalDevices > 0
                    ? (item.count / totalDevices) * 100
                    : 0;

                return (
                  <div key={item.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-slate-400">
                        {item.name}
                      </span>
                      <span>{loading ? "..." : item.count}</span>
                    </div>

                    <div className="h-1.5 rounded-full bg-slate-800">
                      <div
                        className={`h-1.5 rounded-full ${item.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">
          <div className="flex items-center justify-between border-b border-slate-800 p-5">
            <div>
              <h3 className="font-semibold">Registered Network Devices</h3>
              <p className="mt-1 text-xs text-slate-500">
                Devices retrieved from MongoDB Atlas
              </p>
            </div>

            <Link
              href="/inventory"
              className="text-sm text-cyan-400 hover:text-cyan-300"
            >
              View Inventory →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#0c1423] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Hostname</th>
                  <th className="px-5 py-4">IP Address</th>
                  <th className="px-5 py-4">Device Type</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {!loading && devices.map((device) => (
                  <tr
                    key={device._id}
                    className="border-t border-slate-800"
                  >
                    <td className="px-5 py-4 font-medium">
                      {device.hostname}
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {device.ipAddress}
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {device.deviceType}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                        {device.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {!loading && !error && devices.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-slate-400"
                    >
                      No devices registered yet.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                      Loading devices...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
          NetDiff Security Intelligence Platform
        </footer>

      </div>
    </AppLayout>
  );
}
