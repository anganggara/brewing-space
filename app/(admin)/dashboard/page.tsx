import { prisma } from "@/lib/prisma"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const [totalOrders, totalRevenue, pendingOrders, totalProducts] =
    await Promise.all([
      prisma.order.count({ where: { paymentStatus: "PAID" } }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { paymentStatus: "PAID" },
      }),
      prisma.order.count({ where: { orderStatus: "PENDING" } }),
      prisma.product.count(),
    ])

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      href: "/dashboard/orders",
      icon: "📦",
    },
    {
      label: "Revenue (Paid)",
      value: new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(Number(totalRevenue._sum.totalAmount ?? 0)),
      href: "/dashboard/orders",
      icon: "💰",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      href: "/dashboard/orders",
      icon: "⏳",
    },
    {
      label: "Products",
      value: totalProducts,
      href: "/dashboard/products",
      icon: "🍵",
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
