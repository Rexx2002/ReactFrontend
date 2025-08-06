"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, ExternalLink, Gamepad2, Gift, ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"

interface Game {
  id: number
  title: string
  description: string
  price: number
  discount_price?: number
  image_url: string
  steam_url?: string
  epic_url?: string
  rating: number
  is_free: boolean
  is_on_sale: boolean
}

interface Review {
  id: number
  game_id: number
  user_name: string
  rating: number
  comment: string
  created_at: string
}

export default function HomePage() {
  const [games, setGames] = useState<Game[]>([])
  const [featuredGames, setFeaturedGames] = useState<Game[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(0) // Nueva línea para paginación
  const { user } = useAuth()

  const gamesPerPage = 6 // Cuántos juegos mostrar por página
  const totalPages = Math.ceil(games.length / gamesPerPage) // Total de páginas
  const currentGames = games.slice(currentPage * gamesPerPage, (currentPage + 1) * gamesPerPage)

  useEffect(() => {
    fetchGames()
    fetchFeaturedGames()
    fetchRecentReviews()
  }, [])

  // Resetear página cuando cambien los juegos
  useEffect(() => {
    setCurrentPage(0)
  }, [games.length])

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games')
      if (!response.ok) throw new Error("Backend no disponible")
      const data = await response.json()
      // La respuesta puede ser directamente el array o estar en data
      const gamesArray = Array.isArray(data) ? data : (data.data || [])
      setGames(gamesArray)
    } catch (err) {
      console.log("Usando datos de respaldo:", err)
      // Usar datos de respaldo sin mostrar error al usuario
      setGames([
        {
          id: 1,
          title: "Cyberpunk 2077",
          description: "Un RPG de mundo abierto ambientado en Night City",
          price: 59.99,
          discount_price: 29.99,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/1091500/Cyberpunk_2077/",
          rating: 4.2,
          is_free: false,
          is_on_sale: true,
        },
        {
          id: 2,
          title: "Fortnite",
          description: "Battle Royale gratuito con construcción",
          price: 0,
          image_url: "/placeholder.svg?height=300&width=400",
          epic_url: "https://www.epicgames.com/fortnite/en-US/home",
          rating: 4.5,
          is_free: true,
          is_on_sale: false,
        },
        {
          id: 3,
          title: "The Witcher 3: Wild Hunt",
          description: "Un RPG épico con una historia profunda y un mundo abierto vasto",
          price: 39.99,
          discount_price: 9.99,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/292030/The_Witcher_3_Wild_Hunt/",
          rating: 4.8,
          is_free: false,
          is_on_sale: true,
        },
        {
          id: 4,
          title: "Minecraft",
          description: "Juego de construcción y supervivencia en mundos infinitos",
          price: 26.95,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/1672970/Minecraft/",
          rating: 4.7,
          is_free: false,
          is_on_sale: false,
        },
        {
          id: 5,
          title: "Apex Legends",
          description: "Battle Royale competitivo con héroes únicos",
          price: 0,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/1172470/Apex_Legends/",
          rating: 4.3,
          is_free: true,
          is_on_sale: false,
        },
        {
          id: 6,
          title: "Grand Theft Auto V",
          description: "Juego de acción en mundo abierto en Los Santos",
          price: 29.99,
          discount_price: 14.99,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/271590/Grand_Theft_Auto_V/",
          rating: 4.6,
          is_free: false,
          is_on_sale: true,
        },
        {
          id: 7,
          title: "Valorant",
          description: "Shooter táctico competitivo 5v5 gratuito",
          price: 0,
          image_url: "/placeholder.svg?height=300&width=400",
          epic_url: "https://playvalorant.com/",
          rating: 4.4,
          is_free: true,
          is_on_sale: false,
        },
        {
          id: 8,
          title: "Red Dead Redemption 2",
          description: "Una épica del oeste con narrativa cinematográfica",
          price: 59.99,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/1174180/Red_Dead_Redemption_2/",
          rating: 4.7,
          is_free: false,
          is_on_sale: false,
        },
        {
          id: 9,
          title: "League of Legends",
          description: "MOBA competitivo gratuito con campeones únicos",
          price: 0,
          image_url: "/placeholder.svg?height=300&width=400",
          epic_url: "https://www.leagueoflegends.com/",
          rating: 4.2,
          is_free: true,
          is_on_sale: false,
        },
        {
          id: 10,
          title: "Call of Duty: Warzone",
          description: "Battle Royale gratuito en el universo de Call of Duty",
          price: 0,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/1938090/Call_of_Duty_Warzone/",
          rating: 4.1,
          is_free: true,
          is_on_sale: false,
        },
        {
          id: 11,
          title: "Elden Ring",
          description: "RPG de acción de mundo abierto de FromSoftware",
          price: 59.99,
          discount_price: 39.99,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/1245620/ELDEN_RING/",
          rating: 4.9,
          is_free: false,
          is_on_sale: true,
        },
        {
          id: 12,
          title: "Among Us",
          description: "Juego de deducción social multijugador",
          price: 4.99,
          image_url: "/placeholder.svg?height=300&width=400",
          steam_url: "https://store.steampowered.com/app/945360/Among_Us/",
          rating: 4.0,
          is_free: false,
          is_on_sale: false,
        }
      ])
    }
  }

  const fetchFeaturedGames = async () => {
    try {
      const response = await fetch('/api/games?featured=true')
      if (!response.ok) throw new Error("Backend no disponible")
      const data = await response.json()
      // La respuesta puede ser directamente el array o estar en data
      const featuredArray = Array.isArray(data) ? data : (data.data || [])
      setFeaturedGames(featuredArray)
    } catch (err) {
      setFeaturedGames(games.slice(0, 3))
    }
  }

  const fetchRecentReviews = async () => {
    try {
      const response = await fetch('/api/reviews')
      if (!response.ok) throw new Error("Backend no disponible")
      const data = await response.json()
      // Tomar solo las 3 reseñas más recientes
      const allReviews = Array.isArray(data) ? data : (data.data || [])
      setReviews(allReviews.slice(0, 3))
    } catch (err) {
      setReviews([
        {
          id: 1,
          game_id: 1,
          user_name: "GamerPro",
          rating: 4,
          comment: "Excelente juego después de las actualizaciones",
          created_at: "2024-01-15",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleGameRedirect = (game: Game) => {
    if (game.steam_url) {
      window.open(game.steam_url, "_blank")
    } else if (game.epic_url) {
      window.open(game.epic_url, "_blank")
    }
  }

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1))
  }

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando plataforma...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Header />

      {/* Hero Section (sin botones) */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold text-white mb-6">Descubre los Mejores Juegos</h2>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Encuentra reseñas honestas, ofertas increíbles y los juegos más populares del momento
          </p>
        </div>
      </section>

      {/* Featured Games */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold text-white">Juegos Destacados</h3>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-sm">
                  Página {currentPage + 1} de {totalPages}
                </span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentGames.length > 0 ? (
              currentGames.map((game) => (
              <Card
                key={game.id}
                className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-all cursor-pointer group"
              >
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img
                      src={game.image_url || "/placeholder.svg"}
                      alt={game.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {game.is_free && (
                      <Badge className="absolute top-2 left-2 bg-green-600">
                        <Gift className="w-3 h-3 mr-1" />
                        GRATIS
                      </Badge>
                    )}
                    {game.is_on_sale && !game.is_free && (
                      <Badge className="absolute top-2 left-2 bg-red-600">OFERTA</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <CardTitle className="text-white mb-2">{game.title}</CardTitle>
                  <CardDescription className="text-slate-300 mb-3">{game.description}</CardDescription>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-white font-medium">{game.rating}</span>
                    </div>
                    <div className="text-right">
                      {game.is_free ? (
                        <span className="text-green-400 font-bold">GRATIS</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {game.discount_price && (
                            <span className="text-slate-400 line-through text-sm">${game.price}</span>
                          )}
                          <span className="text-white font-bold">${game.discount_price || game.price}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => handleGameRedirect(game)}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Ver en {game.steam_url ? "Steam" : "Epic Games"}
                  </Button>
                </CardContent>
              </Card>
            ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-slate-400 text-lg mb-4">No hay juegos disponibles</div>
                <p className="text-slate-500">Revisa tu conexión o intenta más tarde</p>
              </div>
            )}
          </div>

          {/* Controles de Paginación */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
              {/* Controles para móvil */}
              <div className="flex items-center gap-2 sm:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 0}
                  className="border-slate-600 text-white hover:bg-slate-700 bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <span className="text-slate-300 text-sm px-3">
                  {currentPage + 1} / {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages - 1}
                  className="border-slate-600 text-white hover:bg-slate-700 bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              {/* Controles para escritorio */}
              <div className="hidden sm:flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 0}
                  className="border-slate-600 text-white hover:bg-slate-700 bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Anterior
                </Button>
                
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <Button
                      key={i}
                      variant={currentPage === i ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(i)}
                      className={
                        currentPage === i
                          ? "bg-purple-600 hover:bg-purple-700 text-white"
                          : "border-slate-600 text-white hover:bg-slate-700 bg-transparent"
                      }
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages - 1}
                  className="border-slate-600 text-white hover:bg-slate-700 bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent Reviews */}
      <section className="py-16 px-4 bg-slate-900/30">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8">Reseñas Recientes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <Link key={review.id} href={`/games/${review.game_id}`}>
                <Card className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-all cursor-pointer group">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-purple-400 font-medium group-hover:text-purple-300 transition-colors">{review.user_name}</span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-600"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-300 mb-2 group-hover:text-white transition-colors">{review.comment}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-sm">{review.created_at}</span>
                      <span className="text-purple-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                        Ver juego →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
