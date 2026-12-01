import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import "../styles/user-menu.css";

export default function UserMenu() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    nav("/login", { replace: true });
  };

  return (
    <div className="user-menu">
      <div className="user-menu__avatar">{initials}</div>
      <div className="user-menu__info">
        <span className="user-menu__name">{user.name}</span>
        <span className="user-menu__email">{user.email}</span>
      </div>
      <button className="user-menu__logout" onClick={handleLogout}>
        Garah
      </button>
    </div>
  );
}