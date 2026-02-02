// Prismaクライアント（将来の拡張用）
// 現在はセッションベースのため未使用
// MongoDBを使用する際は以下のコメントを解除してください

/*
import { PrismaClient } from "../../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  // @ts-expect-error Prisma 7 API
  new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
*/

export {};
