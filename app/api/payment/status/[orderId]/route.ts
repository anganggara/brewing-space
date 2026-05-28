import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { PaymentStatus, OrderStatus } from "@prisma/client"

export async function POST(
  _req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const order = await prisma.order.findUnique({ where: { id: params.orderId } })
  if (!order || order.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  // Already resolved — nothing to do
  if (order.paymentStatus !== "PENDING") {
    return NextResponse.json({ paymentStatus: order.paymentStatus, orderStatus: order.orderStatus })
  }

  // Poll Midtrans for transaction status
  const serverKey = process.env.MIDTRANS_SERVER_KEY!
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true"
  const baseUrl = isProduction
    ? "https://api.midtrans.com/v2"
    : "https://api.sandbox.midtrans.com/v2"
  const auth = Buffer.from(`${serverKey}:`).toString("base64")

  const res = await fetch(`${baseUrl}/${params.orderId}/status`, {
    headers: { Authorization: `Basic ${auth}` },
  })

  if (!res.ok) {
    return NextResponse.json({ paymentStatus: order.paymentStatus, orderStatus: order.orderStatus })
  }

  const data = await res.json()
  const { transaction_status, fraud_status } = data

  let paymentStatus: PaymentStatus = "PENDING"
  let orderStatus: OrderStatus = "PENDING"

  if (
    transaction_status === "settlement" ||
    (transaction_status === "capture" && fraud_status === "accept")
  ) {
    paymentStatus = "PAID"
    orderStatus = "PAID"
  } else if (
    transaction_status === "deny" ||
    transaction_status === "expire" ||
    transaction_status === "cancel"
  ) {
    paymentStatus = "FAILED"
    orderStatus = "CANCELLED"
  }

  if (paymentStatus !== "PENDING") {
    await prisma.order.update({
      where: { id: params.orderId },
      data: { paymentStatus, orderStatus },
    })
  }

  return NextResponse.json({ paymentStatus, orderStatus })
}
