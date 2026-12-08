import { PrismaClient } from "@prisma/client";
import { config } from "./config.ts";

export const database = new PrismaClient({ datasourceUrl: config.databaseUrl });