import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const addSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.number().int().min(1),
})

// GET /api/cart — authenticated user
export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: { id: true, name: true, price: true, imageUrl: true, category: true },
      },
    },
    orderBy: { id: "asc" },
  })

  return NextResponse.json(items)
}

// POST /api/cart — add item
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  try {
    const body = await req.json()
    const { productId, quantity } = addSchema.parse(body)

    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product || !product.isAvailable) {
      return NextResponse.json(
        { error: "Product unavailable" },
        { status: 400 }
      )
    }

    // Upsert: increment if already in cart
    const item = await prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId, productId, quantity },
      include: { product: true },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors.map((e) => e.message).join(", ") }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
