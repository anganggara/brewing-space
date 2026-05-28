import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  const user = session?.user as { role?: string; name?: string } | undefined

  if (!user || user.role !== "ADMIN") {
    redirect("/menu")
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-amber-900 text-white px-6 py-3 flex items-center justify-between">
        <span className="font-bold text-lg">☕ Cafe Admin</span>
        <span className="text-amber-200 text-sm">{user.name}</span>
      </header>
      <div className="flex flex-1">
        <aside className="w-52 bg-white border-r border-gray-100 p-4 space-y-1">
          <NavLink href="/dashboard">Overview</NavLink>
          <NavLink href="/dashboard/products">Products</NavLink>
          <NavLink href="/dashboard/orders">Orders</NavLink>
          <NavLink href="/menu">← Customer View</NavLink>
        </aside>
        <main className="flex-1 p-6 bg-gray-50">{children}</main>
      </div>
    </div>
  )
}

function NavLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-800 transition-colors"
    >
      {children}
    </Link>
  )
}
