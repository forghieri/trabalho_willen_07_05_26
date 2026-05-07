"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const promise_1 = __importDefault(require("mysql2/promise"));
function parseMysqlUrl(databaseUrl) {
    const u = new URL(databaseUrl);
    if (u.protocol !== "mysql:") {
        throw new Error(`DATABASE_URL must start with mysql:// (got ${u.protocol}//)`);
    }
    const database = u.pathname.replace(/^\//, "");
    if (!database)
        throw new Error("DATABASE_URL must include a database name at the end");
    return {
        host: u.hostname || "127.0.0.1",
        port: u.port ? Number(u.port) : 3306,
        user: decodeURIComponent(u.username || "root"),
        password: decodeURIComponent(u.password || ""),
        database,
    };
}
async function main() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl)
        throw new Error("Missing DATABASE_URL in .env");
    const cfg = parseMysqlUrl(databaseUrl);
    const conn = await promise_1.default.createConnection({
        host: cfg.host,
        port: cfg.port,
        user: cfg.user,
        password: cfg.password,
        multipleStatements: true,
    });
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${cfg.database}\`;`);
    await conn.end();
    // eslint-disable-next-line no-console
    console.log(`Database ensured: ${cfg.database} (host ${cfg.host}:${cfg.port})`);
}
main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
});
