import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layers3, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export default function AuthPage({ mode }) {
  const reg = mode === "register",
    [form, setForm] = useState({ name: "", email: "", password: "" }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const { authenticate } = useAuth(),
    nav = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await fetch(`${API}/auth/${reg ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.message);
      authenticate(d);
      nav("/");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-shell">
      <section className="auth-art">
        <div className="brand brand-light">
          <span className="brand-mark">
            <Layers3 />
          </span>{" "}
          taskflow
        </div>
        <div className="art-copy">
          <p className="eyebrow">YOUR WORK, IN FLOW</p>
          <h1>
            Make progress
            <br />
            feel effortless.
          </h1>
          <p>
            One clear space for your team's plans, priorities and next steps.
          </p>
          {[
            "Plan with clarity",
            "Move work forward",
            "Celebrate every win",
          ].map((x) => (
            <div className="art-check" key={x}>
              <CheckCircle2 size={18} />
              {x}
            </div>
          ))}
        </div>
        <div className="art-foot">A calmer way to get things done.</div>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <div className="mobile-brand brand">
            <span className="brand-mark">
              <Layers3 />
            </span>{" "}
            taskflow
          </div>
          <p className="eyebrow">PROJECT WORKSPACE</p>
          <h2>{reg ? "Create your account" : "Welcome back"}</h2>
          <p className="muted">
            {reg
              ? "Start organizing your work today."
              : "Sign in to continue to your workspace."}
          </p>
          {reg && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                maxLength="60"
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              required
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={change}
              required
              minLength="8"
              placeholder="At least 8 characters"
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button className="primary full" disabled={busy}>
            {busy ? "Please wait…" : reg ? "Create account" : "Sign in"}
          </button>
          <p className="switch-auth">
            {reg ? "Already have an account?" : "New to TaskFlow?"}{" "}
            <Link to={reg ? "/login" : "/register"}>
              {reg ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
