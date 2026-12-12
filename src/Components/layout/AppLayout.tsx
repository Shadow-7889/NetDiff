
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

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
        <Topbar title={title} breadcrumb={breadcrumb} />

        <div className="p-5 md:p-8">
          {children}
        </div>
      </section>
    </main>
  );
}
