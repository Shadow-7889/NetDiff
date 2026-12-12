export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-5xl font-bold tracking-tight text-cyan-400">
        NetDiff
      </h1>

      <p className="mt-4 text-lg text-slate-300">
        Network Change Detection & Exposure Analysis
      </p>

      <div className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6">
        <p className="text-green-400">
          ● System Initialized
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Welcome to NetDiff Security Intelligence Platform.
        </p>
      </div>
    </main>
  );
}