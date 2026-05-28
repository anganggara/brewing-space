import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { signOut } from "next-auth/react"
import Navbar from "@/components/navbar"

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {children}
      </main>
      <footer className="bg-amber-900 text-amber-100 text-center py-4 text-sm">
        © {new Date().getFullYear()} The Brewing Space · Jl. Aipda KS Tubun No.33, Medan
      </footer>
    </div>
  )
}
