"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Network,
  Camera,
  GitCompareArrows,
  ShieldAlert,
  Activity,
  FileText,
  ShieldCheck,
  Monitor,
  BellRing,
} from "lucide-react";

const navigation = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Network Inventory", href: "/inventory", icon: Network },
  { name: "Lab Monitoring", href: "/lab-monitoring", icon: Monitor },
  { name: "Snapshots", href: "/snapshots", icon: Camera },
  { name: "Comparison", href: "/comparison", icon: GitCompareArrows },
  { name: "Security Findings", href: "/findings", icon: ShieldAlert },
  { name: "Security Alerts", href: "/security-history", icon: BellRing },
  { name: "Change Timeline", href: "/timeline", icon: Activity },
  { name: "Reports", href: "/reports", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full border-b border-slate-800 bg-[#0c1423] md:fixed md:inset-y-0 md:left-0 md:z-40 md:w-64 md:overflow-y-auto md:border-b-0 md:border-r">
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-xl font-bold text-cyan-400">
          N
        </div>
        <div>
          <h1 className="text-xl font-bold">NetDiff</h1>
          <p className="text-xs text-slate-500">Security Intelligence</p>
        </div>
      </div>

      <div className="flex min-h-[calc(100%-5rem)] flex-col p-5">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                  isActive
                    ? "border border-cyan-400/20 bg-cyan-400/10 font-medium text-cyan-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden rounded-xl border border-slate-800 bg-[#111c2e] p-4 md:mt-8 md:block">
          <div className="flex items-center gap-2 text-sm font-medium">
            <ShieldCheck size={16} className="text-emerald-400" />
            System Status
          </div>
          <p className="mt-2 text-xs text-slate-500">
            NetDiff platform is operational.
          </p>
        </div>
      </div>
    </aside>
  );
}