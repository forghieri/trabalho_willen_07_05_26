import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "./prisma";
import { requireAuth, type AuthedRequest } from "./auth";
import swaggerUi from "swagger-ui-express";
import { openapiSpec } from "./swagger";

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/", (_req, res) => res.redirect("/api/docs"));
app.get("/api/openapi.json", (_req, res) => res.json(openapiSpec));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec, { explorer: true }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/auth/register", async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(1).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid payload",
      details: parsed.error.flatten(),
    });
  }

  const { email, password, name } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash, name } });

  return res.status(201).json({ id: user.id, email: user.email, name: user.name });
});

app.post("/api/auth/login", async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid payload",
      details: parsed.error.flatten(),
    });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ error: "Server misconfigured" });

  const token = jwt.sign({ userId: user.id }, secret, { expiresIn: "7d" });
  return res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

app.get("/api/me", requireAuth, async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, email: true, name: true, createdAt: true },
  });
  return res.json({ user });
});

app.get("/api/products", requireAuth, async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return res.json({ products });
});

app.post("/api/products", requireAuth, async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    sku: z.string().min(1).optional(),
    price: z.number().nonnegative(),
    quantity: z.number().int().nonnegative().default(0),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid payload",
      details: parsed.error.flatten(),
    });
  }

  const created = await prisma.product.create({
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku,
      price: parsed.data.price,
      quantity: parsed.data.quantity,
    },
  });
  return res.status(201).json({ product: created });
});

app.put("/api/products/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

  const schema = z.object({
    name: z.string().min(1),
    sku: z.string().min(1).optional().nullable(),
    price: z.number().nonnegative(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid payload",
      details: parsed.error.flatten(),
    });
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku ?? undefined,
      price: parsed.data.price,
    },
  });
  return res.json({ product: updated });
});

app.delete("/api/products/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

  await prisma.product.delete({ where: { id } });
  return res.status(204).send();
});

app.post("/api/movements", requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    productId: z.number().int().positive(),
    type: z.enum(["IN", "OUT"]),
    quantity: z.number().int().positive(),
    note: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid payload",
      details: parsed.error.flatten(),
    });
  }

  const { productId, type, quantity, note } = parsed.data;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return res.status(404).json({ error: "Product not found" });

  const nextQty = type === "IN" ? product.quantity + quantity : product.quantity - quantity;
  if (nextQty < 0) return res.status(400).json({ error: "Insufficient stock" });

  const result = await prisma.$transaction(async (tx) => {
    const movement = await tx.stockMovement.create({
      data: {
        productId,
        userId: req.user!.userId,
        type,
        quantity,
        note,
      },
    });

    const updated = await tx.product.update({
      where: { id: productId },
      data: { quantity: nextQty },
    });

    return { movement, product: updated };
  });

  return res.status(201).json(result);
});

app.get("/api/dashboard/summary", requireAuth, async (_req, res) => {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true, price: true, quantity: true },
    orderBy: { name: "asc" },
  });

  const totals = products.reduce(
    (acc, p) => {
      acc.items += p.quantity;
      return acc;
    },
    { items: 0 }
  );

  const lastMovements = await prisma.stockMovement.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { product: { select: { id: true, name: true } }, user: { select: { id: true, email: true } } },
  });

  return res.json({ totals, products, lastMovements });
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (res.headersSent) return;
  const message = err instanceof Error ? err.message : "Unexpected error";
  return res.status(500).json({ error: "Internal Server Error", message });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${port}`);
});

