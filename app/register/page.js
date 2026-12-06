"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "../../lib/api";

export default function RegisterPage() {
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
      await authApi.register({ email, password });
      router.push("/login");
    } catch (err) {
      setError(err.message || "Registration failed");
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
      <section className="auth-panel" aria-labelledby="register-heading">
        <a className="auth-brand" href="/" aria-label="NotesVita v2 home">
          <span className="auth-brand-mark" aria-hidden="true">n.</span>
          <span>NotesVita v2</span>
        </a>
        <div className="auth-intro">
          <p className="auth-eyebrow">A CLEARER PLACE TO THINK</p>
          <h1 id="register-heading">Make room for ideas.</h1>
          <p>Create your workspace and start with a blank page.</p>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="register-email">Email address</label>
            <input
              id="register-email"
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
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              maxLength={128}
            />
          </div>
          <button type="submit" className="auth-submit">Create account <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">
          Already have an account? <a href="/login">Sign in</a>
        </p>
        <p className="auth-footnote">A little space for everything on your mind.</p>
      </section>
    </main>
  );
}
