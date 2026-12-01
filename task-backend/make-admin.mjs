import fs from "node:fs";
import mysql from "mysql2/promise";

// .env-iig unshina
const env = Object.fromEntries(
  fs
    .readFileSync(".env", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    }),
);
const pick = (...keys) => keys.map((k) => env[k]).find((v) => v !== undefined);

const conn = await mysql.createConnection(
  env.DATABASE_URL ?? {
    host: pick("DB_HOST", "MYSQL_HOST") ?? "localhost",
    port: Number(pick("DB_PORT", "MYSQL_PORT") ?? 3306),
    user: pick("DB_USER", "DB_USERNAME", "MYSQL_USER") ?? "root",
    password: pick("DB_PASSWORD", "DB_PASS", "MYSQL_PASSWORD") ?? "",
    database: pick("DB_NAME", "DB_DATABASE", "MYSQL_DATABASE"),
  },
);

const [res] = await conn.execute("UPDATE users SET role = 'ADMIN' WHERE id = ?", [3]);
console.log("Uurchlugdsun mor:", res.affectedRows);

const [rows] = await conn.query("SELECT id, name, email, role FROM users");
console.table(rows);

await conn.end();