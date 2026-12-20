
"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";

interface Device {
  _id: string;
  hostname: string;
  ipAddress: string;
  macAddress?: string;
  operatingSystem?: string;
  deviceType: string;
  status: "active" | "inactive" | "unknown";
}

export default function InventoryPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    hostname: "",
    ipAddress: "",
    macAddress: "",
    operatingSystem: "",
    deviceType: "Router",
    status: "active",
  });

  async function fetchDevices() {
    try {
      const response = await fetch("/api/devices");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Failed to load devices");
      }

      setDevices(data.devices);
      setError("");
    } catch {
      setError("Unable to load devices from the database.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDevices();
  }, []);

  async function handleAddDevice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/devices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to add device");
      }

      setDevices((previous) => [data.device, ...previous]);

      setForm({
        hostname: "",
        ipAddress: "",
        macAddress: "",
        operatingSystem: "",
        deviceType: "Router",
        status: "active",
      });

      setMessage("Device added successfully!");
      setShowForm(false);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredDevices = devices.filter((device) =>
    [
      device.hostname,
      device.ipAddress,
      device.deviceType,
      device.operatingSystem || "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inputClass =
    "w-full rounded-lg border border-slate-600 bg-[#080d18] px-4 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <AppLayout title="Device Inventory" breadcrumb="Inventory">
      <div className="space-y-6">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Device Inventory
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage and monitor your network devices.
            </p>
          </div>

          <button
            onClick={() => {
              setMessage("");
              setShowForm(!showForm);
            }}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            {showForm ? "Cancel" : "+ Add Device"}
          </button>
        </div>

        {message && (
          <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-sm text-blue-300">
            {message}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleAddDevice}
            className="space-y-4 rounded-xl border border-slate-700 bg-[#111827] p-5"
          >
            <h2 className="text-lg font-semibold text-white">
              Add New Network Device
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Hostname *
                </label>
                <input
                  required
                  value={form.hostname}
                  onChange={(e) =>
                    setForm({ ...form, hostname: e.target.value })
                  }
                  placeholder="e.g. office-router"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  IP Address *
                </label>
                <input
                  required
                  value={form.ipAddress}
                  onChange={(e) =>
                    setForm({ ...form, ipAddress: e.target.value })
                  }
                  placeholder="e.g. 192.168.1.2"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  MAC Address
                </label>
                <input
                  value={form.macAddress}
                  onChange={(e) =>
                    setForm({ ...form, macAddress: e.target.value })
                  }
                  placeholder="e.g. AA:BB:CC:DD:EE:02"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Operating System
                </label>
                <input
                  value={form.operatingSystem}
                  onChange={(e) =>
                    setForm({ ...form, operatingSystem: e.target.value })
                  }
                  placeholder="e.g. Linux"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Device Type *
                </label>
                <select
                  value={form.deviceType}
                  onChange={(e) =>
                    setForm({ ...form, deviceType: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="Router">Router</option>
                  <option value="Switch">Switch</option>
                  <option value="Server">Server</option>
                  <option value="Firewall">Firewall</option>
                  <option value="Workstation">Workstation</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Device"}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">Total Devices</p>
            <h2 className="mt-2 text-3xl font-bold text-white">
              {devices.length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">Active Devices</p>
            <h2 className="mt-2 text-3xl font-bold text-white">
              {devices.filter((d) => d.status === "active").length}
            </h2>
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
          <input
            type="text"
            placeholder="Search hostname, IP, type or OS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-700 bg-[#111827]">
          {loading ? (
            <p className="p-6 text-sm text-slate-400">
              Loading devices...
            </p>
          ) : error ? (
            <p className="p-6 text-sm text-red-400">{error}</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-700 bg-[#182235]">
                <tr>
                  <th className="px-5 py-4 text-slate-300">Hostname</th>
                  <th className="px-5 py-4 text-slate-300">IP Address</th>
                  <th className="px-5 py-4 text-slate-300">Device Type</th>
                  <th className="px-5 py-4 text-slate-300">Operating System</th>
                  <th className="px-5 py-4 text-slate-300">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredDevices.map((device) => (
                  <tr
                    key={device._id}
                    className="border-b border-slate-700 last:border-0"
                  >
                    <td className="px-5 py-4 font-medium text-white">
                      {device.hostname}
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {device.ipAddress}
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {device.deviceType}
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {device.operatingSystem || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        device.status === "active"
                          ? "bg-green-500/15 text-green-400"
                          : device.status === "inactive"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-slate-500/15 text-slate-400"
                      }`}>
                        {device.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredDevices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                      No devices found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
