import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";
import { config } from "./config.ts";

export interface RequestContext {
  userId: string | null;
}

export function createRequestContext(request: Request): RequestContext {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!match?.[1]) return { userId: null };

  try {
    const payload = jwt.verify(match[1], config.jwtSecret, { algorithms: ["HS256"] });
    return { userId: typeof payload !== "string" && typeof payload.sub === "string" ? payload.sub : null };
  } catch {
    return { userId: null };
  }
}

export function requireUserId(context: RequestContext): string {
  if (!context.userId) throw new GraphQLError("Autenticação necessária.", { extensions: { code: "UNAUTHENTICATED" } });
  return context.userId;
}

export function createAccessToken(userId: string): string {
  return jwt.sign({}, config.jwtSecret, { subject: userId, algorithm: "HS256", expiresIn: "7d" });
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}