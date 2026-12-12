
"use client";

import { useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";
import {
  Search,
  Network,
  Monitor,
  Router,
  Server,
  Wifi,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

const devices = [
  {
    name: "Main Router",
    ip: "192.168.1.1",
    mac: "A4:5E:60:12:AB:90",
    type: "Router",
    os: "Linux",
    status: "Online",
    ports: "22, 80, 443",
  },
  {
    name: "Development PC",
    ip: "192.168.1.105",
    mac: "B8:27:EB:44:91:20",
    type: "Workstation",
    os: "Windows 11",
    status: "Online",
    ports: "22, 3389",
  },
  {
    name: "Database Server",
    ip: "192.168.1.108",
    mac: "00:1A:2B:3C:4D:5E",
    type: "Server",
    os: "Ubuntu Linux",
    status: "Online",
    ports: "22, 3306, 8080",
  },
  {
    name: "Unknown Device",
    ip: "192.168.1.112",
    mac: "D4:6A:6A:10:BC:22",
    type: "Unknown",
    os: "Unknown",
    status: "Unverified",
    ports: "80",
  },
  {
    name: "Office Laptop",
    ip: "192.168.1.104",
    mac: "F0:9F:C2:81:12:45",
    type: "Workstation",
    os: "Windows 10",
    status: "Offline",
    ports: "None",
  },
];

const deviceIcons: Record<string, React.ElementType> = {
  Router,
  Workstation: Monitor,
  Server,
  Unknown: Network,
};

export default function InventoryPage() {
  const [search, setSearch] = useState("");

  const filteredDevices = devices.filter((device) =>
    Object.values(device).some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <AppLayout
      title="Network Inventory"
      breadcrumb="Workspace / Network Inventory"
    >
      <div className="space-y-7">

        {/* Page Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Network Inventory</h1>
            <p className="mt-2 text-sm text-slate-400">
              Discover and manage devices connected to your network.
            </p>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <RefreshCw size={17} />
            Scan Network
          </button>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Devices", value: "24", color: "text-cyan-400", icon: Network },
            { label: "Online Devices", value: "21", color: "text-emerald-400", icon: Wifi },
            { label: "Offline Devices", value: "02", color: "text-slate-400", icon: Monitor },
            { label: "Unverified Devices", value: "01", color: "text-amber-400", icon: ShieldCheck },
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

                <p className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Device Table */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold">Discovered Devices</h2>
              <p className="mt-1 text-xs text-slate-500">
                Device details and network exposure
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0c1423] px-3 py-2">
              <Search size={16} className="text-slate-500" />

              <input
                type="text"
                placeholder="Search devices..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#0c1423] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Device</th>
                  <th className="px-5 py-4">IP Address</th>
                  <th className="px-5 py-4">MAC Address</th>
                  <th className="px-5 py-4">Operating System</th>
                  <th className="px-5 py-4">Open Ports</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredDevices.length > 0 ? (
                  filteredDevices.map((device) => {
                    const Icon = deviceIcons[device.type];

                    return (
                      <tr
                        key={device.ip}
                        className="border-t border-slate-800 transition hover:bg-slate-800/30"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-400">
                              <Icon size={18} />
                            </div>

                            <div>
                              <p className="font-medium">{device.name}</p>
                              <p className="mt-1 text-xs text-slate-500">
                                {device.type}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-mono text-cyan-400">
                          {device.ip}
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-slate-400">
                          {device.mac}
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {device.os}
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-slate-400">
                          {device.ports}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              device.status === "Online"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : device.status === "Offline"
                                ? "bg-slate-500/10 text-slate-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            {device.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No devices found matching "{search}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-800 px-5 py-4 text-xs text-slate-500">
            Showing {filteredDevices.length} of {devices.length} sample devices
          </div>
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
          <ShieldCheck size={20} className="mt-0.5 text-amber-400" />

          <div>
            <h3 className="text-sm font-semibold text-amber-400">
              Network Security Notice
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              One unverified device has been detected. Review its identity
              before granting network access.
            </p>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
