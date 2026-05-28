import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const result = await prisma.user.deleteMany({ where: { role: "CUSTOMER" } })
  console.log(`Deleted ${result.count} customer account(s)`)
}

main().finally(() => prisma.$disconnect())
