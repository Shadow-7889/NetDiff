
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import LogoutButton from "./LogoutButton";
import GlobalSecurityAlerts from "./GlobalSecurityAlerts";

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  breadcrumb: string;
}

export default function AppLayout({
  children,
  title,
  breadcrumb,
}: AppLayoutProps) {
  return (
    <main className="min-h-screen bg-[#080d18] text-slate-100 md:flex">
      <Sidebar />

      <section className="min-w-0 flex-1 md:ml-64">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <Topbar title={title} breadcrumb={breadcrumb} />
          </div>

          <div className="shrink-0 pr-5 md:pr-8">
            <LogoutButton />
          </div>
        </div>

        <div className="p-5 md:p-8">
          {children}
        </div>
      </section>

      {/* Global security notifications across AppLayout pages */}
      <GlobalSecurityAlerts />
    </main>
  );
}
