import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";

type Product = {
  id: number;
  name: string;
  sku?: string | null;
  price: string;
  quantity: number;
};

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("0");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/products");
      setProducts(res.data.products);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Falha ao carregar produtos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const sorted = useMemo(() => {
    return [...products].sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0 }}>Produtos</h1>
          <p style={{ margin: "6px 0 0" }}>Cadastro e visualização em grid.</p>
        </div>
        <button type="button" onClick={() => refresh()} disabled={loading}>
          Atualizar
        </button>
      </div>

      <section style={{ padding: 14, border: "1px solid var(--border)", borderRadius: 14 }}>
        <h2 style={{ marginTop: 0 }}>Cadastrar produto</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError(null);
            try {
              const priceNumber = Number(price.replace(",", "."));
              const qtyNumber = Number(quantity);
              await api.post("/products", {
                name,
                sku: sku || undefined,
                price: Number.isFinite(priceNumber) ? priceNumber : 0,
                quantity: Number.isFinite(qtyNumber) ? qtyNumber : 0,
              });
              setName("");
              setSku("");
              setPrice("");
              setQuantity("0");
              await refresh();
            } catch (err: any) {
              setError(err?.response?.data?.error ?? "Falha ao cadastrar produto");
            } finally {
              setBusy(false);
            }
          }}
          style={{ display: "grid", gap: 10, gridTemplateColumns: "2fr 1fr 1fr 1fr", alignItems: "end" }}
        >
          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Nome</div>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Café" required />
          </label>

          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>SKU</div>
            <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Opcional" />
          </label>

          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Preço</div>
            <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ex: 19,90" required />
          </label>

          <label style={{ display: "grid", gap: 6, textAlign: "left" }}>
            <div>Qtd inicial</div>
            <input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" />
          </label>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="submit" disabled={busy}>
              {busy ? "Salvando..." : "Salvar"}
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
        {loading ? <div>Carregando...</div> : null}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          {sorted.map((p) => (
            <div key={p.id} style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 14, textAlign: "left" }}>
              <div style={{ fontWeight: 700, color: "var(--text-h)" }}>{p.name}</div>
              <div style={{ fontSize: 13, marginTop: 4, color: "var(--text)" }}>SKU: {p.sku ?? "-"}</div>
              <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, color: "var(--text)" }}>Preço</div>
                  <div style={{ fontWeight: 600 }}>{Number(p.price).toFixed(2)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--text)" }}>Estoque</div>
                  <div style={{ fontWeight: 600 }}>{p.quantity}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

