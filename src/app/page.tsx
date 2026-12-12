
import Sidebar from "@/Components/layout/Sidebar";
import Topbar from "@/Components/layout/Topbar";
import {
  Network,
  MonitorCheck,
  ShieldAlert,
  GitCompareArrows,
} from "lucide-react";

const stats = [
  {
    label: "Total Devices",
    value: "24",
    change: "+3 this week",
    icon: Network,
  },
  {
    label: "Active Devices",
    value: "21",
    change: "87.5% online",
    icon: MonitorCheck,
  },
  {
    label: "Open Findings",
    value: "08",
    change: "3 require attention",
    icon: ShieldAlert,
  },
  {
    label: "Network Changes",
    value: "12",
    change: "Last 7 days",
    icon: GitCompareArrows,
  },
];

const findings = [
  { title: "New SSH Service Detected", device: "192.168.1.105", severity: "High", time: "12 min ago" },
  { title: "Unknown Device Discovered", device: "192.168.1.112", severity: "Medium", time: "35 min ago" },
  { title: "HTTP Port Exposure Changed", device: "192.168.1.108", severity: "High", time: "1 hour ago" },
  { title: "Device Removed From Network", device: "192.168.1.104", severity: "Low", time: "3 hours ago" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080d18] text-slate-100 md:flex">
      <Sidebar />

      <section className="min-w-0 flex-1 md:ml-64">
        <Topbar />

        <div className="space-y-8 p-5 md:p-8">

          <div>
            <h2 className="text-2xl font-bold">Network Overview</h2>
            <p className="mt-2 text-sm text-slate-400">
              Monitor network changes, devices and security exposures.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">{stat.label}</p>
                    <Icon size={20} className="text-cyan-400" />
                  </div>
                  <h3 className="mt-4 text-3xl font-bold">{stat.value}</h3>
                  <p className="mt-2 text-xs text-slate-500">{stat.change}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-5 xl:grid-cols-3">

            <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6 xl:col-span-2">
              <h3 className="font-semibold">Network Health</h3>
              <p className="mt-1 text-xs text-slate-500">
                Current network overview
              </p>

              <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Device Availability</p>
                  <p className="mt-2 text-2xl font-bold text-emerald-400">87.5%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Security Score</p>
                  <p className="mt-2 text-2xl font-bold text-cyan-400">82/100</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Unreviewed Changes</p>
                  <p className="mt-2 text-2xl font-bold text-amber-400">05</p>
                </div>
              </div>

              <div className="mt-8">
                <div className="mb-2 flex justify-between text-xs text-slate-400">
                  <span>Device availability</span>
                  <span>87.5%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800">
                  <div className="h-2 w-[87.5%] rounded-full bg-cyan-400" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6">
              <h3 className="font-semibold">Security Summary</h3>
              <p className="mt-1 text-xs text-slate-500">Findings by severity</p>

              <div className="mt-7 space-y-5">
                {[
                  { name: "Critical", count: 1, width: "12.5%", color: "bg-red-500" },
                  { name: "High", count: 3, width: "37.5%", color: "bg-orange-400" },
                  { name: "Medium", count: 2, width: "25%", color: "bg-amber-400" },
                  { name: "Low", count: 2, width: "25%", color: "bg-cyan-400" },
                ].map((item) => (
                  <div key={item.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-slate-400">{item.name}</span>
                      <span>{item.count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800">
                      <div className={`h-1.5 rounded-full ${item.color}`} style={{ width: item.width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101a2b]">
            <div className="border-b border-slate-800 p-5">
              <h3 className="font-semibold">Recent Security Findings</h3>
              <p className="mt-1 text-xs text-slate-500">
                Latest detected network changes
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-[#0c1423] text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Finding</th>
                    <th className="px-5 py-4">Device</th>
                    <th className="px-5 py-4">Severity</th>
                    <th className="px-5 py-4">Detected</th>
                  </tr>
                </thead>
                <tbody>
                  {findings.map((finding) => (
                    <tr key={finding.title} className="border-t border-slate-800">
                      <td className="px-5 py-4 font-medium">{finding.title}</td>
                      <td className="px-5 py-4 text-slate-400">{finding.device}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-md px-2 py-1 text-xs ${
                          finding.severity === "High"
                            ? "bg-orange-500/10 text-orange-400"
                            : finding.severity === "Medium"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-cyan-500/10 text-cyan-400"
                        }`}>
                          {finding.severity}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{finding.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <footer className="border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
            NetDiff Security Intelligence Platform · Development Build
          </footer>
        </div>
      </section>
    </main>
  );
}
