import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../state/auth";

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        padding: "10px 12px",
        borderRadius: 10,
        textDecoration: "none",
        color: "var(--text-h)",
        background: isActive ? "var(--accent-bg)" : "transparent",
        border: `1px solid ${isActive ? "var(--accent-border)" : "transparent"}`,
      })}
    >
      {label}
    </NavLink>
  );
}

export function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 16,
          borderBottom: "1px solid var(--border)",
          background: "rgba(0,0,0,0.02)",
        }}
      >
        <Link to="/products" style={{ textDecoration: "none", color: "var(--text-h)", fontWeight: 600 }}>
          api_teste
        </Link>

        <nav style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <NavItem to="/products" label="Produtos" />
          <NavItem to="/dashboard" label="Dashboard" />
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 14, color: "var(--text)" }}>{user?.email}</div>
          <button
            type="button"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            Sair
          </button>
        </div>
      </header>

      <main style={{ padding: 18 }}>
        <Outlet />
      </main>
    </div>
  );
}

