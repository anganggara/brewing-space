import { prisma } from "@/lib/prisma"
import ProductCard from "@/components/product-card"

export const revalidate = 60

const CATEGORIES = ["All", "Manual Brew", "Espresso", "Non-Coffee", "Breakfast"]

export default async function MenuPage({
  searchParams,
}: {
  searchParams: { category?: string }
}) {
  const category = searchParams.category

  const rawProducts = await prisma.product.findMany({
    where: {
      isAvailable: true,
      ...(category && category !== "All" ? { category } : {}),
    },
    orderBy: { createdAt: "desc" },
  })

  // Serialize Decimal/Date fields so they can be passed to Client Components
  const products = rawProducts.map((p) => ({
    ...p,
    price: p.price.toString(),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }))

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900">Our Menu</h1>
        <p className="text-stone-500 mt-1">Specialty coffee & breakfast · Starting from Rp 25.000</p>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        {CATEGORIES.map((cat) => (
          <a
            key={cat}
            href={cat === "All" ? "/menu" : `/menu?category=${cat}`}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              (cat === "All" && !category) || category === cat
                ? "bg-amber-700 text-white border-amber-700"
                : "bg-white text-gray-600 border-gray-200 hover:border-amber-400"
            }`}
          >
            {cat}
          </a>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          No products available in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
