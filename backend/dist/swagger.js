"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openapiSpec = void 0;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
exports.openapiSpec = (0, swagger_jsdoc_1.default)({
    definition: {
        openapi: "3.0.3",
        info: {
            title: "api_teste",
            version: "1.0.0",
            description: "API para login, produtos e movimentações de estoque.",
        },
        servers: [{ url: "http://localhost:4000/api" }],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
            schemas: {
                Error: {
                    type: "object",
                    properties: { error: { type: "string" } },
                    required: ["error"],
                },
                RegisterRequest: {
                    type: "object",
                    properties: {
                        email: { type: "string", format: "email" },
                        password: { type: "string", minLength: 6 },
                        name: { type: "string" },
                    },
                    required: ["email", "password"],
                },
                LoginRequest: {
                    type: "object",
                    properties: {
                        email: { type: "string", format: "email" },
                        password: { type: "string" },
                    },
                    required: ["email", "password"],
                },
                Product: {
                    type: "object",
                    properties: {
                        id: { type: "integer" },
                        name: { type: "string" },
                        sku: { type: "string", nullable: true },
                        price: { type: "string" },
                        quantity: { type: "integer" },
                    },
                    required: ["id", "name", "price", "quantity"],
                },
                CreateProductRequest: {
                    type: "object",
                    properties: {
                        name: { type: "string" },
                        sku: { type: "string" },
                        price: { type: "number" },
                        quantity: { type: "integer" },
                    },
                    required: ["name", "price"],
                },
                MovementRequest: {
                    type: "object",
                    properties: {
                        productId: { type: "integer" },
                        type: { type: "string", enum: ["IN", "OUT"] },
                        quantity: { type: "integer" },
                        note: { type: "string" },
                    },
                    required: ["productId", "type", "quantity"],
                },
            },
        },
        security: [{ bearerAuth: [] }],
        paths: {
            "/health": {
                get: {
                    summary: "Health check",
                    security: [],
                    responses: {
                        200: {
                            description: "OK",
                            content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" } } } } },
                        },
                    },
                },
            },
            "/auth/register": {
                post: {
                    summary: "Cadastrar usuário",
                    security: [],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } } },
                    },
                    responses: {
                        201: { description: "Criado" },
                        409: { description: "Email já cadastrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
                    },
                },
            },
            "/auth/login": {
                post: {
                    summary: "Login",
                    security: [],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
                    },
                    responses: {
                        200: { description: "Token JWT" },
                        401: { description: "Credenciais inválidas", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
                    },
                },
            },
            "/me": {
                get: {
                    summary: "Dados do usuário logado",
                    responses: {
                        200: { description: "OK" },
                        401: { description: "Unauthorized", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
                    },
                },
            },
            "/products": {
                get: {
                    summary: "Listar produtos",
                    responses: {
                        200: {
                            description: "OK",
                            content: {
                                "application/json": {
                                    schema: {
                                        type: "object",
                                        properties: { products: { type: "array", items: { $ref: "#/components/schemas/Product" } } },
                                    },
                                },
                            },
                        },
                    },
                },
                post: {
                    summary: "Criar produto",
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateProductRequest" } } },
                    },
                    responses: {
                        201: { description: "Criado" },
                    },
                },
            },
            "/movements": {
                post: {
                    summary: "Registrar entrada/saída",
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/MovementRequest" } } },
                    },
                    responses: {
                        201: { description: "Criado" },
                        400: { description: "Erro (ex: estoque insuficiente)", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
                    },
                },
            },
            "/dashboard/summary": {
                get: {
                    summary: "Resumo do dashboard",
                    responses: {
                        200: { description: "OK" },
                    },
                },
            },
        },
    },
    apis: [],
});
