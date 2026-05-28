import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyMidtransSignature } from "@/lib/payment"
import { sendTelegramNotification } from "@/lib/telegram"
import type { PaymentStatus, OrderStatus } from "@prisma/client"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
    } = body

    // 1. Verify Midtrans signature
    const isValid = verifyMidtransSignature(
      order_id,
      status_code,
      gross_amount,
      signature_key
    )
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // 2. Find order
    const order = await prisma.order.findUnique({
      where: { id: order_id },
      include: {
        orderItems: true,
        user: { select: { name: true, email: true } },
      },
    })
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 200 })
    }

    // 3. Idempotency — skip if already processed
    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ message: "Already processed" }, { status: 200 })
    }

    // 4. Map Midtrans status to app status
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

    // 5. Update order
    await prisma.order.update({
      where: { id: order_id },
      data: { paymentStatus, orderStatus },
    })

    // 6. Notify admin on successful payment
    if (paymentStatus === "PAID") {
      const itemsList = order.orderItems
        .map((i) => `- ${i.productNameSnapshot} ×${i.quantity}`)
        .join("\n")

      const totalFormatted = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(Number(order.totalAmount))

      await sendTelegramNotification(
        `🛒 <b>New Order!</b>\n\n` +
          `Order: #${order.id.slice(-8).toUpperCase()}\n` +
          `Customer: ${order.user.name}\n` +
          `Total: ${totalFormatted}\n\n` +
          `Items:\n${itemsList}\n\n` +
          `Status: PAID ✅`
      )
    }

    return NextResponse.json({ message: "OK" }, { status: 200 })
  } catch (error) {
    console.error("Payment callback error:", error)
    // Always return 200 to prevent Midtrans retry loops
    return NextResponse.json({ message: "OK" }, { status: 200 })
  }
}
