"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { formatRupiah } from "@/lib/utils"
import { useSession } from "next-auth/react"

interface Product {
  id: string
  name: string
  description: string
  price: string
  imageUrl: string
  category: string
  isAvailable: boolean
}

export default function ProductDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const router = useRouter()
  const { data: session } = useSession()
  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    fetch(`/api/products/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setProduct(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])

  async function handleAddToCart() {
    if (!session) {
      router.push("/login")
      return
    }
    setAddingToCart(true)
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: params.id, quantity }),
    })
    setAddingToCart(false)
    if (res.ok) {
      setMessage("Added to cart!")
      setTimeout(() => setMessage(""), 2000)
    } else {
      const data = await res.json()
      setMessage(data.error ?? "Failed to add to cart")
    }
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading…</div>
  }

  if (!product) {
    return <div className="text-center py-20 text-gray-400">Product not found.</div>
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => router.back()}
        className="text-amber-700 hover:underline mb-6 inline-flex items-center gap-1 text-sm"
      >
        ← Back to menu
      </button>

      <div className="card overflow-hidden md:flex">
        <div className="relative w-full md:w-72 h-64 md:h-auto flex-shrink-0">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
          />
        </div>
        <div className="p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
            <h1 className="text-2xl font-bold text-gray-900 mt-2">{product.name}</h1>
            <p className="text-gray-500 mt-2">{product.description}</p>
            <p className="text-2xl font-bold text-amber-700 mt-4">
              {formatRupiah(Number(product.price))}
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-1 text-lg hover:bg-gray-50"
                >
                  −
                </button>
                <span className="px-4 py-1 border-x border-gray-200 text-sm font-medium">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-1 text-lg hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>

            {message && (
              <p className={`text-sm ${message.includes("Added") ? "text-green-600" : "text-red-500"}`}>
                {message}
              </p>
            )}

            <button
              onClick={handleAddToCart}
              disabled={addingToCart}
              className="btn-primary w-full"
            >
              {addingToCart ? "Adding…" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
