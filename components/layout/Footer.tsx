import { Gamepad2 } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-700 py-8 px-4">
      <div className="container mx-auto text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Gamepad2 className="h-6 w-6 text-purple-400" />
          <span className="text-white font-bold">GameReviews</span>
        </div>
        <p className="text-slate-400">
          Plataforma de reseñas de videojuegos
        </p>
      </div>
    </footer>
  )
}
