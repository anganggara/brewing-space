import type { Metadata } from "next"
import "./globals.css"
import Providers from "@/components/providers"

export const metadata: Metadata = {
  title: "The Brewing Space | A Havenly Space to Enjoy Coffee",
  description:
    "The Brewing Space — specialty coffee shop in Medan. Manual brew, espresso-based drinks, and breakfast. Jl. Aipda KS Tubun No.33, Medan.",
  keywords: ["coffee", "cafe", "Medan", "manual brew", "specialty coffee", "The Brewing Space"],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
