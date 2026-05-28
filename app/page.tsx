import Link from "next/link"

const HOURS = [
  { day: "Monday", hours: "Closed", closed: true },
  { day: "Tuesday", hours: "08:00 – 21:00", closed: false },
  { day: "Wednesday", hours: "08:00 – 21:00", closed: false },
  { day: "Thursday", hours: "08:00 – 21:00", closed: false },
  { day: "Friday", hours: "08:00 – 21:00", closed: false },
  { day: "Saturday", hours: "08:00 – 21:00", closed: false },
  { day: "Sunday", hours: "07:00 – 21:00", closed: false },
]

const FEATURED = [
  {
    name: "V60 Pour Over",
    desc: "Single-origin hand-pour brewed with precision. Clean, bright, and aromatic.",
    price: "Rp 38.000",
    emoji: "☕",
    tag: "Manual Brew",
  },
  {
    name: "Brown Sugar Latte",
    desc: "Espresso with house-made brown sugar syrup and silky steamed milk.",
    price: "Rp 35.000",
    emoji: "🥛",
    tag: "Latte",
  },
  {
    name: "Pandan Latte",
    desc: "A fragrant local twist — earthy pandan with creamy steamed milk.",
    price: "Rp 33.000",
    emoji: "🌿",
    tag: "Signature",
  },
  {
    name: "Full Breakfast Set",
    desc: "Eggs your way, toast, and a small salad. Perfect with your morning brew.",
    price: "Rp 55.000",
    emoji: "🍳",
    tag: "Breakfast",
  },
]

function isOpen(): boolean {
  const now = new Date()
  const day = now.getDay() // 0 = Sun, 1 = Mon
  const hour = now.getHours()
  if (day === 1) return false // Monday closed
  if (day === 0) return hour >= 7 && hour < 21 // Sunday 7-21
  return hour >= 8 && hour < 21 // Tue-Sat 8-21
}

export default function LandingPage() {
  const open = isOpen()

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* ── Navbar ───────────────────────────────────────────── */}
      <header className="fixed top-0 inset-x-0 z-50 bg-stone-950/90 backdrop-blur text-white">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-bold tracking-tight flex items-center gap-2">
            <span className="text-amber-400">☕</span>
            <span className="hidden sm:inline text-sm">The Brewing Space</span>
            <span className="sm:hidden text-sm">TBS</span>
          </span>
          <nav className="flex items-center gap-5 text-sm">
            <a href="#menu" className="hover:text-amber-400 transition-colors">Menu</a>
            <a href="#location" className="hover:text-amber-400 transition-colors">Location</a>
            <Link
              href="/menu"
              className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-semibold px-4 py-1.5 rounded-full transition-colors text-xs"
            >
              Order Now
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section
        className="relative min-h-screen flex items-center justify-center text-white"
        style={{
          background:
            "linear-gradient(135deg, #1c0a00 0%, #2d1200 50%, #1a0800 100%)",
        }}
      >
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1600&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/60 via-stone-950/40 to-stone-950/80" />

        <div className="relative z-10 text-center px-4 max-w-3xl">
          {/* Open/Closed badge */}
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full mb-6 ${
              open
                ? "bg-green-500/20 text-green-300 border border-green-500/30"
                : "bg-red-500/20 text-red-300 border border-red-500/30"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${open ? "bg-green-400 animate-pulse" : "bg-red-400"}`} />
            {open ? "Open now" : "Currently closed"}
          </span>

          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-4 leading-none">
            The Brewing<br />
            <span className="text-amber-400">Space</span>
          </h1>
          <p className="text-lg sm:text-xl text-stone-300 mb-8 font-light">
            A Havenly Space to Enjoy Coffee
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/menu"
              className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-8 py-3 rounded-full transition-colors text-sm"
            >
              Order Online
            </Link>
            <a
              href="#location"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-medium px-8 py-3 rounded-full transition-colors text-sm"
            >
              Find Us
            </a>
          </div>

          {/* Stats */}
          <div className="flex justify-center gap-8 mt-12 text-center">
            <div>
              <div className="text-2xl font-bold text-amber-400">4.8★</div>
              <div className="text-xs text-stone-400 mt-0.5">Google Rating</div>
            </div>
            <div className="w-px bg-white/10" />
            <div>
              <div className="text-2xl font-bold text-amber-400">136+</div>
              <div className="text-xs text-stone-400 mt-0.5">Reviews</div>
            </div>
            <div className="w-px bg-white/10" />
            <div>
              <div className="text-2xl font-bold text-amber-400">Rp 25k+</div>
              <div className="text-xs text-stone-400 mt-0.5">Starting from</div>
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 inset-x-0 flex justify-center animate-bounce">
          <svg className="w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ── About ────────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-amber-600 text-sm font-semibold tracking-widest uppercase mb-3">About Us</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-5">
            Your Morning Ritual, Perfected
          </h2>
          <p className="text-stone-500 text-lg leading-relaxed max-w-2xl mx-auto">
            The Brewing Space is Medan&apos;s go-to specialty coffee shop for early birds and coffee lovers alike.
            We serve carefully crafted manual brews, espresso-based drinks, and a hearty breakfast
            menu — all in a cozy, jazz-filled space designed to make your mornings better.
          </p>
        </div>
      </section>

      {/* ── Featured Menu ────────────────────────────────────── */}
      <section id="menu" className="py-20 px-4 bg-stone-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-amber-600 text-sm font-semibold tracking-widest uppercase mb-3">What We Serve</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-stone-900">Featured Items</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED.map((item) => (
              <div key={item.name} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 hover:shadow-md transition-shadow">
                <div className="text-4xl mb-4">{item.emoji}</div>
                <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                  {item.tag}
                </span>
                <h3 className="font-bold text-stone-900 mt-3 mb-1">{item.name}</h3>
                <p className="text-stone-500 text-xs leading-relaxed mb-4">{item.desc}</p>
                <p className="text-amber-700 font-bold text-sm">{item.price}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/menu"
              className="inline-block bg-amber-600 hover:bg-amber-700 text-white font-semibold px-8 py-3 rounded-full transition-colors"
            >
              See Full Menu & Order →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Location & Hours ─────────────────────────────────── */}
      <section id="location" className="py-20 px-4 bg-stone-950 text-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-amber-400 text-sm font-semibold tracking-widest uppercase mb-3">Visit Us</p>
            <h2 className="text-3xl sm:text-4xl font-bold">Location & Hours</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            {/* Info */}
            <div className="space-y-6">
              <div>
                <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">Address</p>
                <p className="text-stone-200">Jl. Aipda KS Tubun No.33, Pandau Hulu I</p>
                <p className="text-stone-400 text-sm">Kecamatan Medan Kota, Kota Medan</p>
                <p className="text-stone-400 text-sm">Sumatera Utara 20214</p>
                <a
                  href="https://maps.app.goo.gl/kkP7Ysytn5vMdSkL7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-amber-400 hover:text-amber-300 text-xs underline"
                >
                  Open in Google Maps →
                </a>
              </div>
              <div>
                <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">Phone</p>
                <a href="tel:+628153117007" className="text-stone-200 hover:text-amber-400 transition-colors">
                  +62 815-3117-007
                </a>
              </div>
              <div>
                <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">Instagram</p>
                <a
                  href="https://instagram.com/thebrewingspace"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-200 hover:text-amber-400 transition-colors"
                >
                  @thebrewingspace
                </a>
              </div>
            </div>

            {/* Hours */}
            <div>
              <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-4">Opening Hours</p>
              <table className="w-full text-sm">
                <tbody>
                  {HOURS.map(({ day, hours, closed }) => (
                    <tr key={day} className="border-b border-stone-800">
                      <td className="py-2.5 font-medium text-stone-300">{day}</td>
                      <td className={`py-2.5 text-right ${closed ? "text-stone-600" : "text-stone-200"}`}>
                        {hours}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── Order CTA ────────────────────────────────────────── */}
      <section className="py-16 px-4 bg-amber-600 text-white text-center">
        <h2 className="text-2xl sm:text-3xl font-bold mb-3">Ready to Order?</h2>
        <p className="text-amber-100 mb-6 text-sm">
          Browse our full menu and place your order online for dine-in or takeaway.
        </p>
        <Link
          href="/menu"
          className="inline-block bg-white text-amber-700 font-bold px-8 py-3 rounded-full hover:bg-amber-50 transition-colors"
        >
          Order Now
        </Link>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="bg-stone-950 text-stone-500 py-8 px-4 text-center text-xs">
        <p className="font-semibold text-stone-300 mb-1">The Brewing Space</p>
        <p>Jl. Aipda KS Tubun No.33, Medan · +62 815-3117-007</p>
        <p className="mt-3">© {new Date().getFullYear()} The Brewing Space. All rights reserved.</p>
      </footer>
    </div>
  )
}
