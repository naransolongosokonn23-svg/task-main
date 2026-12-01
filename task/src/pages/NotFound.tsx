import { Link } from "react-router";
import "../styles/auth.css";

export default function NotFound() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <h1 className="auth-title" style={{ fontSize: 48 }}>404</h1>
        <p className="auth-subtitle">Huudas oldsongui</p>
        <Link className="auth-btn" style={{ textDecoration: "none" }} to="/dashboard">
          Dashboard ruu butsah
        </Link>
      </div>
    </div>
  );
}