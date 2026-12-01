import { NestFactory } from "@nestjs/core";
import { DataSource } from "typeorm";
import { AppModule } from "./dist/app.module.js";

const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
const ds = app.get(DataSource);

const id = Number(process.argv[2] ?? 3);
await ds.query("UPDATE users SET role = 'ADMIN' WHERE id = ?", [id]);
console.table(await ds.query("SELECT id, name, email, role FROM users"));

await app.close();
