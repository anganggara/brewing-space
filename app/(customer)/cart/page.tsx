"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { formatRupiah } from "@/lib/utils"

interface CartItemData {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: string
    imageUrl: string
    category: string
  }
}

export default function CartPage() {
  const [items, setItems] = useState<CartItemData[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchCart() {
    const res = await fetch("/api/cart")
    if (res.ok) {
      const data = await res.json()
      setItems(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchCart()
  }, [])

  async function updateQuantity(id: string, quantity: number) {
    if (quantity < 1) return
    await fetch(`/api/cart/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    })
    fetchCart()
  }

  async function removeItem(id: string) {
    await fetch(`/api/cart/${id}`, { method: "DELETE" })
    fetchCart()
  }

  const total = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading cart…</div>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

      {items.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">🛒</p>
          <p className="font-medium">Your cart is empty</p>
          <Link href="/menu" className="btn-primary inline-block mt-4">
            Browse Menu
          </Link>
        </div>
      ) : (
        <>
          <div className="card divide-y divide-gray-100">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{item.product.name}</p>
                  <p className="text-amber-700 font-semibold text-sm mt-0.5">
                    {formatRupiah(Number(item.product.price))}
                  </p>
                </div>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-2.5 py-1 hover:bg-gray-50 text-lg"
                  >
                    −
                  </button>
                  <span className="px-3 py-1 border-x border-gray-200 text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="px-2.5 py-1 hover:bg-gray-50 text-lg"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-red-400 hover:text-red-600 ml-2 text-lg"
                  title="Remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="card p-4 mt-4">
            <div className="flex justify-between text-lg font-bold text-gray-900">
              <span>Total</span>
              <span className="text-amber-700">{formatRupiah(total)}</span>
            </div>
            <Link href="/checkout" className="btn-primary block text-center mt-4">
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
