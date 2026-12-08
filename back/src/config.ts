import "dotenv/config";

const jwtSecret = process.env.JWT_SECRET;
const databaseUrl = process.env.DATABASE_URL;
const port = Number(process.env.PORT ?? "4000");
const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";

if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET deve conter pelo menos 32 bytes.");
}
if (!databaseUrl) {
  throw new Error("DATABASE_URL deve ser definida.");
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT deve ser uma porta válida entre 1 e 65535.");
}

export const config = { jwtSecret, databaseUrl, port, corsOrigin };