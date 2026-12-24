
"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/Components/layout/AppLayout";

interface LabDevice {
  _id: string;
  deviceId: string;
  hostname: string;
  ipAddress: string;
  operatingSystem?: string;
  status: "active" | "inactive" | "unknown";
  source: string;
}

interface SimulationData {
  lab_name: string;
  total_devices: number;
  devices: Array<{
    device_id: string;
    hostname: string;
    ip_address: string;
    mac_address?: string;
    operating_system?: string;
    status: string;
    simulated: boolean;
  }>;
}

export default function LabMonitoringPage() {
  const [devices, setDevices] = useState<LabDevice[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const labId = "COMPUTER-LAB-1";

  async function fetchDevices() {
    try {
      const response = await fetch(
        `/api/lab-devices?labId=${encodeURIComponent(labId)}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Failed to load lab devices");
      }

      setDevices(data.devices);
      setError("");
    } catch {
      setError("Unable to load lab devices.");
    } finally {
      setLoading(false);
    }
  }

  // Initial load, 15-second refresh, and 30-second simulation.
  useEffect(() => {
    fetchDevices();

    // Refresh dashboard data every 15 seconds.
    const refreshInterval = window.setInterval(() => {
      fetchDevices();
    }, 15000);

    // Change simulated device statuses every 30 seconds.
    const simulationInterval = window.setInterval(async () => {
      try {
        const response = await fetch(
          `/api/lab-devices/simulate-status?labId=${encodeURIComponent(labId)}`,
          {
            method: "POST",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          console.error(
            "Simulation update failed:",
            result.message
          );
          return;
        }

        console.log(
          `Simulation updated ${result.changed} devices.`
        );

        // Immediately fetch the updated device statuses.
        await fetchDevices();
      } catch (error) {
        console.error("Simulation request failed:", error);
      }
    }, 30000);

    return () => {
      window.clearInterval(refreshInterval);
      window.clearInterval(simulationInterval);
    };
  }, []);

  async function handleUpload() {
    if (!file) {
      setMessage("Please select a simulation JSON file.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const text = await file.text();
      const data: SimulationData = JSON.parse(text);

      if (
        !data.lab_name ||
        !Array.isArray(data.devices) ||
        data.devices.length === 0 ||
        data.devices.length > 100 ||
        !data.devices.every(
          (device) =>
            device.simulated === true &&
            typeof device.device_id === "string" &&
            typeof device.hostname === "string" &&
            typeof device.ip_address === "string"
        )
      ) {
        throw new Error("Invalid simulation file.");
      }

      const response = await fetch("/api/lab-devices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          labId: data.lab_name,
          devices: data.devices,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Upload failed.");
      }

      setMessage(
        `Successfully processed ${data.devices.length} simulated devices.`
      );

      setFile(null);

      const input = document.getElementById(
        "simulation-file"
      ) as HTMLInputElement | null;

      if (input) input.value = "";

      await fetchDevices();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process simulation file."
      );
    } finally {
      setUploading(false);
    }
  }

  const activeDevices = devices.filter(
    (device) => device.status === "active"
  ).length;

  const offlineDevices = devices.filter(
    (device) => device.status === "inactive"
  ).length;

  const inputClass =
    "w-full rounded-lg border border-slate-600 bg-[#080d18] px-4 py-2.5 text-sm text-white";

  return (
    <AppLayout
      title="Lab Monitoring"
      breadcrumb="Lab Monitoring"
    >
      <div className="space-y-6">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Computer Lab Monitoring
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Monitor simulated computer lab devices independently
            from the main Network Inventory.
          </p>

          <p className="mt-2 text-xs text-cyan-400">
            Dashboard refresh: Every 15 seconds | Simulation: Every 30 seconds
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="text-sm font-semibold text-amber-300">
            Simulation Mode
          </p>

          <p className="mt-1 text-sm text-slate-300">
            All devices on this page are simulated. No college
            network is being scanned or monitored.
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
          <h2 className="text-lg font-semibold text-white">
            Import Simulated Devices
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Select the simulated_devices.json file generated
            by your Python simulator.
          </p>

          <div className="mt-4 space-y-4">
            <input
              id="simulation-file"
              type="file"
              accept=".json,application/json"
              onChange={(event) =>
                setFile(event.target.files?.[0] || null)
              }
              className={inputClass}
            />

            {file && (
              <p className="text-sm text-slate-300">
                Selected: {file.name}
              </p>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "Importing..." : "Import Simulation"}
            </button>
          </div>
        </div>

        {message && (
          <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">
              Total Devices
            </p>

            <h2 className="mt-2 text-3xl font-bold text-white">
              {devices.length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">
              Active Devices
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-400">
              {activeDevices}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-700 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">
              Inactive Devices
            </p>

            <h2 className="mt-2 text-3xl font-bold text-red-400">
              {offlineDevices}
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-700 bg-[#111827]">
          <div className="border-b border-slate-700 p-5">
            <h2 className="text-lg font-semibold text-white">
              Lab Device Inventory
            </h2>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-slate-400">
              Loading lab devices...
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-700 bg-[#182235]">
                <tr>
                  <th className="px-5 py-4 text-slate-300">
                    Device ID
                  </th>

                  <th className="px-5 py-4 text-slate-300">
                    Hostname
                  </th>

                  <th className="px-5 py-4 text-slate-300">
                    IP Address
                  </th>

                  <th className="px-5 py-4 text-slate-300">
                    Operating System
                  </th>

                  <th className="px-5 py-4 text-slate-300">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {devices.map((device) => (
                  <tr
                    key={device._id}
                    className="border-b border-slate-700 last:border-0"
                  >
                    <td className="px-5 py-4 text-slate-300">
                      {device.deviceId}
                    </td>

                    <td className="px-5 py-4 font-medium text-white">
                      {device.hostname}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {device.ipAddress}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {device.operatingSystem || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          device.status === "active"
                            ? "bg-green-500/15 text-green-400"
                            : device.status === "inactive"
                              ? "bg-red-500/15 text-red-400"
                              : "bg-slate-500/15 text-slate-400"
                        }`}
                      >
                        {device.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {!devices.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-slate-400"
                    >
                      No lab devices imported yet.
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
