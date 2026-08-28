import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.join(__dirname, "mimsan.sqlite");

export const db = new DatabaseSync(dbPath);

const schema = readFileSync(path.join(__dirname, "schema.sql"), "utf8");
db.exec(schema);
