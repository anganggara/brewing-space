"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function OrderStatusChecker({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    async function check() {
      setChecking(true)
      try {
        const res = await fetch(`/api/payment/status/${orderId}`, { method: "POST" })
        const data = await res.json()
        if (data.paymentStatus !== "PENDING") {
          router.refresh()
        }
      } finally {
        setChecking(false)
      }
    }
    check()
  }, [orderId, router])

  async function handleRefresh() {
    setChecking(true)
    try {
      const res = await fetch(`/api/payment/status/${orderId}`, { method: "POST" })
      const data = await res.json()
      if (data.paymentStatus !== "PENDING") {
        router.refresh()
      }
    } finally {
      setChecking(false)
    }
  }

  return (
    <button
      onClick={handleRefresh}
      disabled={checking}
      className="w-full mt-3 py-2 px-4 rounded-lg border border-amber-300 text-amber-700 text-sm font-medium hover:bg-amber-50 transition-colors disabled:opacity-50"
    >
      {checking ? "Checking payment…" : "↻ Refresh payment status"}
    </button>
  )
}
