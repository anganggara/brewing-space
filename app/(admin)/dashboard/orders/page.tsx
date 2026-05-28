import { prisma } from "@/lib/prisma"
import AdminOrderList, { type SerializedOrder } from "@/components/admin-order-list"

export const dynamic = "force-dynamic"

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    where: { paymentStatus: "PAID" },
    select: {
      id: true,
      totalAmount: true,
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

  type RawOrder = (typeof orders)[number]
  const serialized: SerializedOrder[] = orders.map((o: RawOrder) => ({
    ...o,
    totalAmount: o.totalAmount.toString(),
    createdAt: o.createdAt.toISOString(),
    orderItems: o.orderItems.map((i: RawOrder["orderItems"][number]) => ({
      ...i,
      productPriceSnapshot: i.productPriceSnapshot.toString(),
    })),
  }))

  return <AdminOrderList orders={serialized} />
}
