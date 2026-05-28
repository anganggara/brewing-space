"use client"

import Link from "next/link"
import Image from "next/image"
import { formatRupiah } from "@/lib/utils"
import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

interface Product {
  id: string
  name: string
  description: string
  price: string | number
  imageUrl: string
  category: string
}

export default function ProductCard({ product }: { product: Product }) {
  const { data: session } = useSession()
  const router = useRouter()
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  async function addToCart() {
    if (!session) {
      router.push("/login")
      return
    }
    setAdding(true)
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    })
    setAdding(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="card overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <Link href={`/menu/${product.id}`} className="block relative h-44 flex-shrink-0">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover"
        />
        <span className="absolute top-2 left-2 text-xs font-medium bg-white/90 text-amber-800 px-2 py-0.5 rounded-full">
          {product.category}
        </span>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link href={`/menu/${product.id}`}>
          <h3 className="font-semibold text-gray-900 hover:text-amber-700 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="text-gray-400 text-sm mt-1 line-clamp-2 flex-1">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-bold text-amber-700">
            {formatRupiah(Number(product.price))}
          </span>
          <button
            onClick={addToCart}
            disabled={adding}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
              added
                ? "bg-green-100 text-green-700"
                : "bg-amber-700 hover:bg-amber-800 text-white"
            }`}
          >
            {added ? "Added ✓" : adding ? "…" : "+ Cart"}
          </button>
        </div>
      </div>
    </div>
  )
}
