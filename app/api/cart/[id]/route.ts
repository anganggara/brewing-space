import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// PUT /api/cart/[id] — update quantity
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const { quantity } = z.object({ quantity: z.number().int().min(1) }).parse(
    await req.json()
  )

  const item = await prisma.cartItem.findUnique({ where: { id: params.id } })
  if (!item || item.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const updated = await prisma.cartItem.update({
    where: { id: params.id },
    data: { quantity },
  })
  return NextResponse.json(updated)
}

// DELETE /api/cart/[id] — remove item
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const item = await prisma.cartItem.findUnique({ where: { id: params.id } })
  if (!item || item.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.cartItem.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
