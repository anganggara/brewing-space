import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { createSnapTransaction } from "@/lib/payment"
import { z } from "zod"

const checkoutSchema = z.object({
  customerName: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().optional(),
})

// POST /api/orders — create order + initiate payment
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  try {
    const body = await req.json()
    const data = checkoutSchema.parse(body)

    // Fetch cart with server-side prices
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    })

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
    }

    const unavailable = cartItems.filter((item) => !item.product.isAvailable)
    if (unavailable.length > 0) {
      return NextResponse.json(
        { error: "Some items are no longer available" },
        { status: 400 }
      )
    }

    // Server-side total — never trust client price
    const totalAmount = cartItems.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0
    )

    // Atomic: create order + items, clear cart
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          orderItems: {
            create: cartItems.map((item) => ({
              productNameSnapshot: item.product.name,
              productPriceSnapshot: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
      })
      await tx.cartItem.deleteMany({ where: { userId } })
      return newOrder
    })

    // Initiate Midtrans Snap payment
    const snap = await createSnapTransaction({
      orderId: order.id,
      grossAmount: Math.round(totalAmount),
      customerDetails: {
        firstName: data.customerName,
        email: data.customerEmail,
        phone: data.customerPhone,
      },
      items: cartItems.map((item) => ({
        id: item.productId,
        name: item.product.name,
        price: Math.round(Number(item.product.price)),
        quantity: item.quantity,
      })),
    })

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentToken: snap.token },
    })

    return NextResponse.json(
      { orderId: order.id, paymentToken: snap.token, redirectUrl: snap.redirect_url },
      { status: 201 }
    )
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors.map((e) => e.message).join(", ") }, { status: 400 })
    }
    console.error("Order creation error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// GET /api/orders — admin: all orders
export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions)
  const user = session?.user as { role?: string } | undefined
  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const orders = await prisma.order.findMany({
    where: { paymentStatus: "PAID" },
    select: {
      id: true,
      totalAmount: true,
      paymentStatus: true,
      orderStatus: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      orderItems: {
        select: {
          id: true,
          productNameSnapshot: true,
          quantity: true,
          productPriceSnapshot: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(orders)
}
