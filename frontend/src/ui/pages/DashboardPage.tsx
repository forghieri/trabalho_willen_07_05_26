import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";

type Product = {
  id: number;
  name: string;
  sku?: string | null;
  price: string;
  quantity: number;
};

type Movement = {
  id: number;
  type: "IN" | "OUT";
  quantity: number;
  note?: string | null;
  createdAt: string;
  product: { id: number; name: string };
  user: { id: number; email: string };
};

export function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [lastMovements, setLastMovements] = useState<Movement[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [productId, setProductId] = useState<number | "">("");
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/dashboard/summary");
      setProducts(res.data.products);
      setLastMovements(res.data.lastMovements);
      setTotalItems(res.data.totals.items);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Falha ao carregar dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const selected = useMemo(() => products.find((p) => p.id === productId) ?? null, [products, productId]);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0 }}>Dashboard</h1>
          <p style={{ margin: "6px 0 0" }}>Controle de entradas e saídas de estoque.</p>
        </div>
        <button type="button" onClick={() => refresh()} disabled={loading}>
          Atualizar
        </button>
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        <div style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 14, textAlign: "left" }}>
          <div style={{ color: "var(--text)" }}>Itens em estoque (total)</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text-h)", marginTop: 6 }}>{totalItems}</div>
        </div>
        <div style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 14, textAlign: "left" }}>
          <div style={{ color: "var(--text)" }}>Produtos cadastrados</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text-h)", marginTop: 6 }}>{products.length}</div>
        </div>
      </section>

      <section style={{ padding: 14, border: "1px solid var(--border)", borderRadius: 14 }}>
        <h2 style={{ marginTop: 0 }}>Movimentação</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError(null);
            try {
              const qtyNumber = Number(quantity);
              if (!productId) throw new Error("Selecione um produto");
              await api.post("/movements", {
                productId,
                type,
                quantity: Number.isFinite(qtyNumber) ? qtyNumber : 1,
                note: note || undefined,
              });
              setQuantity("1");
              setNote("");
              await refresh();
            } catch (err: any) {
              setError(err?.response?.data?.error ?? err?.message ?? "Falha ao movimentar estoque");
            } finally {
              setBusy(false);
            }
          }}
          style={{ display: "grid", gap: 10, gridTemplateColumns: "2fr 1fr 1fr 2fr", alignItems: "end" }}
        >
          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Produto</div>
            <select value={productId} onChange={(e) => setProductId(e.target.value ? Number(e.target.value) : "")} required>
              <option value="">Selecione...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (estoque: {p.quantity})
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Tipo</div>
            <select value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="IN">Entrada</option>
              <option value="OUT">Saída</option>
            </select>
          </label>

          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Quantidade</div>
            <input value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </label>

          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Observação</div>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={selected ? `Ex: ajuste de ${selected.name}` : "Opcional"} />
          </label>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="submit" disabled={busy || loading}>
              {busy ? "Salvando..." : "Registrar"}
            </button>
          </div>
        </form>
      </section>

      {error ? (
        <div style={{ padding: 10, borderRadius: 10, background: "rgba(255,0,0,0.07)", border: "1px solid rgba(255,0,0,0.2)" }}>
          {error}
        </div>
      ) : null}

      <section style={{ display: "grid", gap: 10 }}>
        <h2 style={{ margin: 0 }}>Últimas movimentações</h2>
        {loading ? <div>Carregando...</div> : null}
        <div style={{ overflowX: "auto", border: "1px solid var(--border)", borderRadius: 14 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", background: "rgba(0,0,0,0.03)" }}>
                <th style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>Data</th>
                <th style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>Produto</th>
                <th style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>Tipo</th>
                <th style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>Qtd</th>
                <th style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>Usuário</th>
                <th style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>Obs</th>
              </tr>
            </thead>
            <tbody>
              {lastMovements.map((m) => (
                <tr key={m.id}>
                  <td style={{ padding: 12, borderBottom: "1px solid var(--border)", fontSize: 13 }}>{new Date(m.createdAt).toLocaleString()}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>{m.product.name}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>{m.type === "IN" ? "Entrada" : "Saída"}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>{m.quantity}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid var(--border)", fontSize: 13 }}>{m.user.email}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid var(--border)", fontSize: 13 }}>{m.note ?? "-"}</td>
                </tr>
              ))}
              {lastMovements.length === 0 && !loading ? (
                <tr>
                  <td style={{ padding: 12 }} colSpan={6}>
                    Nenhuma movimentação ainda.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

