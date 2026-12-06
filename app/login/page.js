"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "../../lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    authApi
      .me()
      .then(() => {
        if (!cancelled) router.replace("/notes");
      })
      .catch((err) => {
        if (!cancelled && err.status !== 401) setError("Could not check your session — refresh to retry.");
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await authApi.login({ email, password });
      router.push("/notes");
    } catch (err) {
      setError(err.message || "Login failed");
    }
  }

  if (checking) {
    return (
      <main className="auth-page">
        <div className="loading-spinner" aria-label="Checking your session" />
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="login-heading">
        <a className="auth-brand" href="/" aria-label="NotesVita v2 home">
          <span className="auth-brand-mark" aria-hidden="true">n.</span>
          <span>NotesVita v2</span>
        </a>
        <div className="auth-intro">
          <p className="auth-eyebrow">YOUR PERSONAL WORKSPACE</p>
          <h1 id="login-heading">Welcome back.</h1>
          <p>Pick up where your thoughts left off.</p>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={254}
            />
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              maxLength={128}
            />
          </div>
          <button type="submit" className="auth-submit">Sign in <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">
          New to NotesVita v2? <a href="/register">Create an account</a>
        </p>
        <p className="auth-footnote">A little space for everything on your mind.</p>
      </section>
    </main>
  );
}
