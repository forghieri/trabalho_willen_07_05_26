import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

export function RegisterPage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", padding: 18 }}>
      <h1 style={{ margin: "0 0 16px" }}>Cadastro</h1>
      <p style={{ marginBottom: 18 }}>Crie seu usuário para acessar o sistema.</p>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await api.post("/auth/register", { name: name || undefined, email, password });
            nav("/login");
          } catch (err: any) {
            const data = err?.response?.data;
            const fieldErrors = data?.details?.fieldErrors;
            const msg =
              (fieldErrors?.email?.[0] as string | undefined) ??
              (fieldErrors?.password?.[0] as string | undefined) ??
              data?.message ??
              data?.error ??
              "Falha ao cadastrar";
            setError(msg);
          } finally {
            setBusy(false);
          }
        }}
        style={{ display: "grid", gap: 10 }}
      >
        <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
          <div>Nome</div>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" />
        </label>

        <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
          <div>Email</div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" />
        </label>

        <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
          <div>Senha (mín 6)</div>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error ? (
          <div style={{ padding: 10, borderRadius: 10, background: "rgba(255,0,0,0.07)", border: "1px solid rgba(255,0,0,0.2)" }}>
            {error}
          </div>
        ) : null}

        <button type="submit" disabled={busy}>
          {busy ? "Criando..." : "Criar conta"}
        </button>

        <div style={{ fontSize: 14 }}>
          Já tem conta? <Link to="/login">Voltar ao login</Link>
        </div>
      </form>
    </div>
  );
}

