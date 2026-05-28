import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  imageUrl: z.string().url(),
  category: z.string().min(1),
  isAvailable: z.boolean().optional().default(true),
})

// GET /api/products — public (available only) or all for admin (?all=true)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get("category")
  const all = searchParams.get("all") === "true"

  // Only admins can fetch unavailable products
  if (all) {
    const session = await getServerSession(authOptions)
    const user = session?.user as { role?: string } | undefined
    if (user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
  }

  const products = await prisma.product.findMany({
    where: {
      ...(all ? {} : { isAvailable: true }),
      ...(category && category !== "All" ? { category } : {}),
    },
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      imageUrl: true,
      category: true,
      isAvailable: true,
    },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(products)
}

// POST /api/products — admin only
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const user = session?.user as { role?: string } | undefined
  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const body = await req.json()
    const data = createSchema.parse(body)
    const product = await prisma.product.create({ data })
    return NextResponse.json(product, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors.map((e) => e.message).join(", ") }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
