
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, User, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Login failed.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080f1d] px-5 py-10 text-white">
      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10">
            <ShieldCheck size={34} className="text-cyan-400" />
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-wide">
            NETDIFF
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Network Security Intelligence Platform
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#101a2b] p-7 shadow-2xl">
          <div className="mb-7">
            <h2 className="text-xl font-semibold">
              Administrator Login
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Sign in to access your secure network workspace.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Administrator Username
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-[#0c1423] px-3">
                <User size={18} className="text-slate-500" />

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  maxLength={100}
                  required
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-[#0c1423] px-3">
                <Lock size={18} className="text-slate-500" />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  maxLength={200}
                  required
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock size={17} />
              {loading ? "Authenticating..." : "Secure Login"}
            </button>

          </form>

          <div className="mt-6 border-t border-slate-800 pt-5 text-center">
            <p className="text-xs text-slate-500">
              <ShieldCheck size={14} className="mr-1 inline text-emerald-400" />
              Restricted administrator access
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          NETDIFF · Secure Network Monitoring
        </p>
      </div>
    </main>
  );
}
