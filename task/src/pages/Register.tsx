import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import "../styles/auth.css";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) return setError("Nuuts ug 8-aas door bish temdegttei baih yostoi");
    if (password !== confirmPassword) return setError("Nuuts ug taarahgui baina");

    setSubmitting(true);
    try {
      await register(name, email, password, confirmPassword);
      nav("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err)); // jishee ni 409: email davhtsaj baina
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h2 className="auth-title">Burtguuleh</h2>
        <p className="auth-subtitle">Shine account uusgene uu</p>

        <input className="auth-input" placeholder="Ner" value={name}
          onChange={(e) => setName(e.target.value)} required maxLength={100} />
        <input className="auth-input" type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className="auth-input" type="password" placeholder="Nuuts ug (8+ temdegt)" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <input className="auth-input" type="password" placeholder="Nuuts ug dahin oruulah" value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)} required />

        {error && <p className="auth-error">{error}</p>}

        <button className="auth-btn" type="submit" disabled={submitting}>
          {submitting ? "Uusgej baina..." : "Burtguuleh"}
        </button>

        <p className="auth-footer">
          Burtgeltei yu? <Link to="/login">Nevtreh</Link>
        </p>
      </form>
    </div>
  );
}