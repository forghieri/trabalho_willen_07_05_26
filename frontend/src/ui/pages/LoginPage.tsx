import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../state/auth";

export function LoginPage() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", padding: 18 }}>
      <h1 style={{ margin: "0 0 16px" }}>Login</h1>
      <p style={{ marginBottom: 18 }}>Entre para controlar produtos, entradas e saídas.</p>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await login(email, password);
            nav("/products");
          } catch (err: any) {
            setError(err?.response?.data?.error ?? "Falha no login");
          } finally {
            setBusy(false);
          }
        }}
        style={{ display: "grid", gap: 10 }}
      >
        <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
          <div>Email</div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" />
        </label>

        <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
          <div>Senha</div>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error ? (
          <div style={{ padding: 10, borderRadius: 10, background: "rgba(255,0,0,0.07)", border: "1px solid rgba(255,0,0,0.2)" }}>
            {error}
          </div>
        ) : null}

        <button type="submit" disabled={busy}>
          {busy ? "Entrando..." : "Entrar"}
        </button>

        <div style={{ fontSize: 14 }}>
          Não tem conta? <Link to="/register">Criar cadastro</Link>
        </div>
      </form>
    </div>
  );
}

