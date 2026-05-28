import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { formatRupiah } from "@/lib/utils"
import OrderStatusBadge from "@/components/order-status-badge"
import Link from "next/link"
import OrderStatusChecker from "@/components/order-status-checker"

export const dynamic = "force-dynamic"

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string })?.id

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { orderItems: true },
  })

  if (!order || order.userId !== userId) notFound()

  return (
    <div className="max-w-lg mx-auto">
      <div className="card p-6">
        <div className="text-center mb-6">
          {order.paymentStatus === "PAID" ? (
            <>
              <div className="text-5xl mb-2">✅</div>
              <h1 className="text-xl font-bold text-gray-900">Payment Successful!</h1>
              <p className="text-gray-500 text-sm mt-1">Your order is being prepared.</p>
            </>
          ) : order.paymentStatus === "FAILED" ? (
            <>
              <div className="text-5xl mb-2">❌</div>
              <h1 className="text-xl font-bold text-gray-900">Payment Failed</h1>
              <p className="text-gray-500 text-sm mt-1">Please try ordering again.</p>
            </>
          ) : (
            <>
              <div className="text-5xl mb-2">⏳</div>
              <h1 className="text-xl font-bold text-gray-900">Awaiting Payment</h1>
              <p className="text-gray-500 text-sm mt-1">Complete your payment to confirm the order.</p>
            </>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Order ID</span>
            <span className="font-mono font-medium">#{order.id.slice(-8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Status</span>
            <OrderStatusBadge status={order.orderStatus} />
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Date</span>
            <span>{new Date(order.createdAt).toLocaleDateString("id-ID")}</span>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <h2 className="font-semibold text-gray-900">Items</h2>
          {order.orderItems.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-600">
                {item.productNameSnapshot} × {item.quantity}
              </span>
              <span className="font-medium">
                {formatRupiah(Number(item.productPriceSnapshot) * item.quantity)}
              </span>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-amber-700">
            <span>Total</span>
            <span>{formatRupiah(Number(order.totalAmount))}</span>
          </div>
        </div>

        <Link href="/menu" className="btn-primary block text-center mt-6">
          Back to Menu
        </Link>

        {order.paymentStatus === "PENDING" && (
          <OrderStatusChecker orderId={order.id} />
        )}
      </div>
    </div>
  )
}
