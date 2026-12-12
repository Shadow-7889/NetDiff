
import { Bell, ShieldCheck } from "lucide-react";

interface TopbarProps {
  title?: string;
  breadcrumb?: string;
}

export default function Topbar({
  title = "Security Dashboard",
  breadcrumb = "Workspace / Overview",
}: TopbarProps) {
  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-800 bg-[#0c1423] px-5 py-4 md:px-8">
      <div>
        <p className="text-xs text-slate-500">{breadcrumb}</p>
        <h2 className="mt-1 text-lg font-semibold">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        <span className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400 sm:flex">
          <ShieldCheck size={15} />
          All Systems Operational
        </span>

        <button type="button" aria-label="Notifications" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800">
          <Bell size={19} />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800 font-semibold text-cyan-400">
          U
        </div>
      </div>
    </header>
  );
}
