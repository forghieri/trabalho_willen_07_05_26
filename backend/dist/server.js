"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const prisma_1 = require("./prisma");
const auth_1 = require("./auth");
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./swagger");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: true, credentials: true }));
app.use(express_1.default.json());
app.get("/", (_req, res) => res.redirect("/api/docs"));
app.get("/api/openapi.json", (_req, res) => res.json(swagger_1.openapiSpec));
app.use("/api/docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.openapiSpec, { explorer: true }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.post("/api/auth/register", async (req, res) => {
    const schema = zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(6),
        name: zod_1.z.string().min(1).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Invalid payload",
            details: parsed.error.flatten(),
        });
    }
    const { email, password, name } = parsed.data;
    const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existing)
        return res.status(409).json({ error: "Email already registered" });
    const passwordHash = await bcrypt_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({ data: { email, passwordHash, name } });
    return res.status(201).json({ id: user.id, email: user.email, name: user.name });
});
app.post("/api/auth/login", async (req, res) => {
    const schema = zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Invalid payload",
            details: parsed.error.flatten(),
        });
    }
    const { email, password } = parsed.data;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt_1.default.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ error: "Invalid credentials" });
    const secret = process.env.JWT_SECRET;
    if (!secret)
        return res.status(500).json({ error: "Server misconfigured" });
    const token = jsonwebtoken_1.default.sign({ userId: user.id }, secret, { expiresIn: "7d" });
    return res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});
app.get("/api/me", auth_1.requireAuth, async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: req.user.userId },
        select: { id: true, email: true, name: true, createdAt: true },
    });
    return res.json({ user });
});
app.get("/api/products", auth_1.requireAuth, async (_req, res) => {
    const products = await prisma_1.prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    return res.json({ products });
});
app.post("/api/products", auth_1.requireAuth, async (req, res) => {
    const schema = zod_1.z.object({
        name: zod_1.z.string().min(1),
        sku: zod_1.z.string().min(1).optional(),
        price: zod_1.z.number().nonnegative(),
        quantity: zod_1.z.number().int().nonnegative().default(0),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Invalid payload",
            details: parsed.error.flatten(),
        });
    }
    const created = await prisma_1.prisma.product.create({
        data: {
            name: parsed.data.name,
            sku: parsed.data.sku,
            price: parsed.data.price,
            quantity: parsed.data.quantity,
        },
    });
    return res.status(201).json({ product: created });
});
app.put("/api/products/:id", auth_1.requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id))
        return res.status(400).json({ error: "Invalid id" });
    const schema = zod_1.z.object({
        name: zod_1.z.string().min(1),
        sku: zod_1.z.string().min(1).optional().nullable(),
        price: zod_1.z.number().nonnegative(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Invalid payload",
            details: parsed.error.flatten(),
        });
    }
    const updated = await prisma_1.prisma.product.update({
        where: { id },
        data: {
            name: parsed.data.name,
            sku: parsed.data.sku ?? undefined,
            price: parsed.data.price,
        },
    });
    return res.json({ product: updated });
});
app.delete("/api/products/:id", auth_1.requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id))
        return res.status(400).json({ error: "Invalid id" });
    await prisma_1.prisma.product.delete({ where: { id } });
    return res.status(204).send();
});
app.post("/api/movements", auth_1.requireAuth, async (req, res) => {
    const schema = zod_1.z.object({
        productId: zod_1.z.number().int().positive(),
        type: zod_1.z.enum(["IN", "OUT"]),
        quantity: zod_1.z.number().int().positive(),
        note: zod_1.z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Invalid payload",
            details: parsed.error.flatten(),
        });
    }
    const { productId, type, quantity, note } = parsed.data;
    const product = await prisma_1.prisma.product.findUnique({ where: { id: productId } });
    if (!product)
        return res.status(404).json({ error: "Product not found" });
    const nextQty = type === "IN" ? product.quantity + quantity : product.quantity - quantity;
    if (nextQty < 0)
        return res.status(400).json({ error: "Insufficient stock" });
    const result = await prisma_1.prisma.$transaction(async (tx) => {
        const movement = await tx.stockMovement.create({
            data: {
                productId,
                userId: req.user.userId,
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
app.get("/api/dashboard/summary", auth_1.requireAuth, async (_req, res) => {
    const products = await prisma_1.prisma.product.findMany({
        select: { id: true, name: true, sku: true, price: true, quantity: true },
        orderBy: { name: "asc" },
    });
    const totals = products.reduce((acc, p) => {
        acc.items += p.quantity;
        return acc;
    }, { items: 0 });
    const lastMovements = await prisma_1.prisma.stockMovement.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { product: { select: { id: true, name: true } }, user: { select: { id: true, email: true } } },
    });
    return res.json({ totals, products, lastMovements });
});
app.use((err, _req, res, _next) => {
    if (res.headersSent)
        return;
    const message = err instanceof Error ? err.message : "Unexpected error";
    return res.status(500).json({ error: "Internal Server Error", message });
});
const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`API running on http://localhost:${port}`);
});
