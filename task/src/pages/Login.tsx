import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import "../styles/auth.css";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      nav("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h2 className="auth-title">Nevtreh</h2>
        <p className="auth-subtitle">Hereglegchiin medeelleeree nevtrene uu</p>

        <input className="auth-input" type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className="auth-input" type="password" placeholder="Nuuts ug" value={password}
          onChange={(e) => setPassword(e.target.value)} required />

        {error && <p className="auth-error">{error}</p>}

        <button className="auth-btn" type="submit" disabled={submitting}>
          {submitting ? "Nevtrej baina..." : "Nevtreh"}
        </button>

        <p className="auth-footer">
          Burtgelgui yu? <Link to="/register">Burtguuleh</Link>
        </p>
      </form>
    </div>
  );
}