"use client"

import { Gamepad2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { usePathname } from "next/navigation"

export default function Header() {
  const { user } = useAuth()
  const pathname = usePathname()

  const isActivePath = (path: string) => {
    if (path === "/" && pathname === "/") return true
    if (path !== "/" && pathname.startsWith(path)) return true
    return false
  }

  const getLinkClass = (path: string) => {
    return isActivePath(path)
      ? "text-purple-400 font-medium"
      : "text-slate-300 hover:text-white transition-colors"
  }

  return (
    <header className="border-b border-slate-700 bg-slate-900 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Gamepad2 className="h-8 w-8 text-purple-400" />
            <h1 className="text-2xl font-bold text-white">GameReviews</h1>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/" className={getLinkClass("/")}>
              Inicio
            </Link>
            <Link href="/games" className={getLinkClass("/games")}>
              Juegos
            </Link>
            <Link href="/reviews" className={getLinkClass("/reviews")}>
              Reseñas
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin" className="text-yellow-400 hover:text-yellow-300 transition-colors">
                Admin Panel
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-slate-300">Hola, {user.name}</span>
                <Button variant="outline" size="sm">
                  <Link href="/profile">Perfil</Link>
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
                <Button size="sm">
                  <Link href="/register">Registrarse</Link>
                </Button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
