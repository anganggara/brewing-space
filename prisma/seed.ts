import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Seed admin user
  const adminPassword = await bcrypt.hash("admin123456", 12)
  const admin = await prisma.user.upsert({
    where: { email: "admin@thebrewingspace.id" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@thebrewingspace.id",
      password: adminPassword,
      role: "ADMIN",
    },
  })
  console.log("✅ Admin user:", admin.email, "(password: admin123456)")

  // The Brewing Space — Medan, Jl. Aipda KS Tubun No.33
  const products = [
    // ── Manual Brew ────────────────────────────────────────────────────────
    {
      name: "V60 Pour Over",
      description:
        "Hand-poured single-origin coffee using a V60 dripper. Clean, bright, and aromatic. Ask your barista about today's origin.",
      price: 38000,
      imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400",
      category: "Manual Brew",
    },
    {
      name: "Aeropress",
      description:
        "Smooth and rich espresso-style brew using the Aeropress method. Full-bodied with low acidity.",
      price: 35000,
      imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400",
      category: "Manual Brew",
    },
    {
      name: "Cold Drip",
      description:
        "Slow cold-water drip extraction over 6–8 hours. Naturally sweet and complex, served chilled.",
      price: 42000,
      imageUrl: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400",
      category: "Manual Brew",
    },
    // ── Espresso Based ────────────────────────────────────────────────────
    {
      name: "Espresso",
      description:
        "A strong, concentrated double shot with rich crema. The foundation of our craft.",
      price: 25000,
      imageUrl: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400",
      category: "Espresso",
    },
    {
      name: "Americano",
      description:
        "Double espresso diluted with hot water. Bold flavor, lighter body.",
      price: 28000,
      imageUrl: "https://images.unsplash.com/photo-1580933073521-dc49ac0d4e6a?w=400",
      category: "Espresso",
    },
    {
      name: "Cappuccino",
      description:
        "Double espresso with equal parts steamed milk and thick microfoam. Classic Italian style.",
      price: 32000,
      imageUrl: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=400",
      category: "Espresso",
    },
    {
      name: "Latte",
      description:
        "Double espresso with silky steamed milk and a thin layer of microfoam. Smooth and balanced.",
      price: 33000,
      imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400",
      category: "Espresso",
    },
    {
      name: "Brown Sugar Latte",
      description:
        "House-made brown sugar syrup with double espresso and steamed milk. A TBS signature.",
      price: 35000,
      imageUrl: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=400",
      category: "Espresso",
    },
    {
      name: "Pandan Latte",
      description:
        "A local twist — earthy fragrant pandan syrup meets our espresso base and creamy milk.",
      price: 33000,
      imageUrl: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400",
      category: "Espresso",
    },
    {
      name: "Cold Brew",
      description:
        "12-hour cold-steeped coffee concentrate, smooth and naturally sweet. Served over ice.",
      price: 30000,
      imageUrl: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=400",
      category: "Espresso",
    },
    // ── Non-Coffee ────────────────────────────────────────────────────────
    {
      name: "Matcha Latte",
      description:
        "Ceremonial-grade Japanese matcha whisked smooth with steamed milk. Earthy and calming.",
      price: 33000,
      imageUrl: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400",
      category: "Non-Coffee",
    },
    {
      name: "Hojicha Latte",
      description:
        "Roasted Japanese green tea with a toasty, low-caffeine profile. Warm and comforting.",
      price: 33000,
      imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
      category: "Non-Coffee",
    },
    {
      name: "Chocolate",
      description:
        "Rich Belgian chocolate mixed with steamed milk. Available hot or iced.",
      price: 30000,
      imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400",
      category: "Non-Coffee",
    },
    // ── Breakfast ─────────────────────────────────────────────────────────
    {
      name: "Full Breakfast Set",
      description:
        "Two eggs your way, buttered toast, fresh salad, and a side of sautéed mushrooms. Halal.",
      price: 55000,
      imageUrl: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400",
      category: "Breakfast",
    },
    {
      name: "Avocado Toast",
      description:
        "Smashed avocado on sourdough with chili flakes, olive oil, and a poached egg.",
      price: 48000,
      imageUrl: "https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=400",
      category: "Breakfast",
    },
    {
      name: "Croissant",
      description:
        "Buttery, golden croissant baked fresh every morning. Plain or with jam.",
      price: 25000,
      imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400",
      category: "Breakfast",
    },
    {
      name: "Banana Bread",
      description:
        "Moist homemade banana bread with walnut topping. Best paired with a latte.",
      price: 28000,
      imageUrl: "https://images.unsplash.com/photo-1478144592103-25e218a04891?w=400",
      category: "Breakfast",
    },
  ]

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { name: product.name },
    })
    if (!existing) {
      await prisma.product.create({ data: product })
    }
  }
  console.log("✅ Sample products seeded")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
