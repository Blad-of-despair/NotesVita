"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "../lib/api";

export default function AuthWrapper({ children }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    authApi
      .me()
      .catch((err) => {
        if (err.status === 401) {
          if (!cancelled) router.replace("/login");
        } else if (!cancelled) {
          setError(err.message || "Could not verify your session.");
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#eef4ff] via-[#fafaff] to-[#eef4ff] p-4">
        <div className="max-w-md w-full text-center bg-white/80 rounded-2xl p-10 border border-red-200">
          <h2 className="text-lg font-semibold text-[#22223b] mb-2">Session check failed</h2>
          <p className="text-sm text-[#5c6b7c] mb-6">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-[#2b59ff] text-white text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
