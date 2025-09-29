// @ts-check
import { PrismaClient } from "@prisma/client";

/**
 * @type {PrismaClient | undefined}
 */
let prismaGlobal;

if (process.env.NODE_ENV !== "production") {
  if (!global.prismaGlobal) {
    // @ts-ignore
    global.prismaGlobal = new PrismaClient();
  }
}

// @ts-ignore
const prisma = global.prismaGlobal ?? new PrismaClient();

/** @type {PrismaClient} */
export default prisma;