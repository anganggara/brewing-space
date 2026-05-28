"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { formatRupiah } from "@/lib/utils"

interface CartItemData {
  id: string
  quantity: number
  product: { name: string; price: string }
}

declare global {
  interface Window {
    snap: {
      pay: (token: string, options: Record<string, unknown>) => void
    }
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [items, setItems] = useState<CartItemData[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => {
        setItems(data)
        setLoading(false)
      })

    // Pre-fill from session
    if (session?.user) {
      setName(session.user.name ?? "")
      setEmail(session.user.email ?? "")
    }

    // Load Midtrans Snap script
    const script = document.createElement("script")
    script.src =
      process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
        ? "https://app.midtrans.com/snap/snap.js"
        : "https://app.sandbox.midtrans.com/snap/snap.js"
    script.setAttribute(
      "data-client-key",
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? ""
    )
    document.head.appendChild(script)
    return () => {
      document.head.removeChild(script)
    }
  }, [session])

  const total = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSubmitting(true)

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
      }),
    })

    const data = await res.json()
    setSubmitting(false)

    if (!res.ok) {
      setError(data.error ?? "Failed to create order")
      return
    }

    // Open Midtrans Snap popup
    window.snap.pay(data.paymentToken, {
      onSuccess: () => router.push(`/orders/${data.orderId}`),
      onPending: () => router.push(`/orders/${data.orderId}`),
      onError: () => setError("Payment failed. Please try again."),
      onClose: () => setError("Payment was cancelled."),
    })
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading…</div>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <div className="grid gap-6 md:grid-cols-5">
        {/* Order summary */}
        <div className="md:col-span-2">
          <div className="card p-4">
            <h2 className="font-semibold text-gray-900 mb-3">Order Summary</h2>
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {formatRupiah(Number(item.product.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between font-bold text-amber-700">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        {/* Customer details form */}
        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              className="input-field"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+62..."
            />
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="btn-primary w-full text-base py-3"
          >
            {submitting ? "Processing…" : `Pay ${formatRupiah(total)}`}
          </button>

          <p className="text-xs text-gray-400 text-center">
            Secured by Midtrans · QRIS, Bank Transfer, E-wallet
          </p>
        </form>
      </div>
    </div>
  )
}
