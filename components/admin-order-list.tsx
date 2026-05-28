"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { formatRupiah } from "@/lib/utils"
import OrderStatusBadge from "@/components/order-status-badge"

type OrderStatus = "PENDING" | "PAID" | "PREPARING" | "COMPLETED" | "CANCELLED"

export interface SerializedOrder {
  id: string
  totalAmount: string
  orderStatus: OrderStatus
  createdAt: string
  user: { name: string; email: string }
  orderItems: Array<{
    id: string
    productNameSnapshot: string
    quantity: number
    productPriceSnapshot: string
  }>
}

const STATUS_OPTIONS: OrderStatus[] = ["PENDING", "PAID", "PREPARING", "COMPLETED", "CANCELLED"]

export default function AdminOrderList({ orders }: { orders: SerializedOrder[] }) {
  const router = useRouter()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function updateStatus(id: string, orderStatus: OrderStatus) {
    await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    })
    startTransition(() => router.refresh())
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Orders {isPending && <span className="text-sm font-normal text-gray-400">Updating…</span>}
      </h1>

      <div className="card divide-y divide-gray-50">
        {orders.length === 0 && (
          <p className="text-center text-gray-400 py-10">No paid orders yet.</p>
        )}
        {orders.map((order) => (
          <div key={order.id}>
            <div
              className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 cursor-pointer"
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
            >
              <div className="flex-1 min-w-0">
                <p className="font-mono text-xs text-gray-400">
                  #{order.id.slice(-8).toUpperCase()}
                </p>
                <p className="font-medium text-gray-900 truncate">{order.user.name}</p>
                <p className="text-xs text-gray-400">{order.user.email}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-semibold text-amber-700">
                  {formatRupiah(Number(order.totalAmount))}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString("id-ID")}
                </p>
              </div>
              <OrderStatusBadge status={order.orderStatus} />
            </div>

            {expanded === order.id && (
              <div className="bg-amber-50 px-4 py-3 border-t border-amber-100 space-y-3">
                <div className="text-sm space-y-1">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-gray-700">
                      <span>{item.productNameSnapshot} × {item.quantity}</span>
                      <span>
                        {formatRupiah(Number(item.productPriceSnapshot) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Update status:</span>
                  <select
                    className="input-field text-xs py-1 w-auto"
                    value={order.orderStatus}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
