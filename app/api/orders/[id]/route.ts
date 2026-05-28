import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// GET /api/orders/[id] — owner or admin
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string; role: string }).id
  const role = (session.user as { id: string; role: string }).role

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { orderItems: true },
  })

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (role !== "ADMIN" && order.userId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  return NextResponse.json(order)
}

// PUT /api/orders/[id] — admin updates order status
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  const user = session?.user as { role?: string } | undefined
  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const schema = z.object({
    orderStatus: z.enum([
      "PENDING",
      "PAID",
      "PREPARING",
      "COMPLETED",
      "CANCELLED",
    ]),
  })

  try {
    const { orderStatus } = schema.parse(await req.json())
    const order = await prisma.order.update({
      where: { id: params.id },
      data: { orderStatus },
    })
    return NextResponse.json(order)
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors.map((e) => e.message).join(", ") }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
