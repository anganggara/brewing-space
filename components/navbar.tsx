"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"

interface NavbarProps {
  user: { name?: string | null; email?: string | null; role?: string } | null
}

export default function Navbar({ user }: NavbarProps) {
  return (
    <header className="bg-amber-900 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight flex items-center gap-2">
          <span className="text-amber-300">☕</span>
          <span className="hidden sm:inline">The Brewing Space</span>
          <span className="sm:hidden">TBS</span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <Link href="/menu" className="hover:text-amber-200 transition-colors">
            Menu
          </Link>
          <Link href="/cart" className="hover:text-amber-200 transition-colors">
            Cart
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/dashboard" className="hover:text-amber-200 transition-colors">
              Admin
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-amber-300 hidden sm:block">{user.name}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition-colors text-xs"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition-colors"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
