"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Star, Search, ExternalLink, Gift, ChevronLeft, ChevronRight } from "lucide-react"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import Link from "next/link"

interface Game {
  id: string
  title: string
  description: string
  genre: string
  platform: string
  release_date: string
  rating: number
  price: number
  image_url: string
  epic_games_url?: string
  steam_url?: string
  is_free: boolean
  is_on_sale: boolean
  is_featured: boolean
  reviews_count: number
}

const fallbackGames: Game[] = [
  {
    id: '1',
    title: 'Cyberpunk 2077',
    description: 'Un RPG de mundo abierto ambientado en Night City, una megalópolis obsesionada con el poder, el glamour y la modificación corporal.',
    genre: 'RPG',
    platform: 'PC, PlayStation, Xbox',
    release_date: '2020-12-10',
    rating: 4.2,
    price: 59.99,
    image_url: '/placeholder.jpg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/cyberpunk-2077',
    steam_url: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/',
    is_free: false,
    is_on_sale: true,
    is_featured: true,
    reviews_count: 15420
  },
  {
    id: '2',
    title: 'Fortnite',
    description: 'Battle Royale gratuito donde 100 jugadores luchan por ser el último en pie.',
    genre: 'Battle Royale',
    platform: 'PC, PlayStation, Xbox, Nintendo Switch, Mobile',
    release_date: '2017-07-25',
    rating: 4.5,
    price: 0,
    image_url: '/placeholder.jpg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/fortnite',
    steam_url: '',
    is_free: true,
    is_on_sale: false,
    is_featured: true,
    reviews_count: 89234
  },
  {
    id: '3',
    title: 'Grand Theft Auto V',
    description: 'Un juego de acción y aventura en mundo abierto ambientado en Los Santos.',
    genre: 'Acción',
    platform: 'PC, PlayStation, Xbox',
    release_date: '2013-09-17',
    rating: 4.7,
    price: 29.99,
    image_url: '/placeholder.jpg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/grand-theft-auto-v',
    steam_url: 'https://store.steampowered.com/app/271590/Grand_Theft_Auto_V/',
    is_free: false,
    is_on_sale: false,
    is_featured: true,
    reviews_count: 67891
  },
  {
    id: '4',
    title: 'Among Us',
    description: 'Juego multijugador online de deducción social para 4-15 jugadores.',
    genre: 'Social Deduction',
    platform: 'PC, Mobile, Nintendo Switch',
    release_date: '2018-06-15',
    rating: 4.3,
    price: 4.99,
    image_url: '/placeholder.jpg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/among-us',
    steam_url: 'https://store.steampowered.com/app/945360/Among_Us/',
    is_free: false,
    is_on_sale: true,
    is_featured: false,
    reviews_count: 34567
  },
  {
    id: '5',
    title: 'Rocket League',
    description: 'Un híbrido único de fútbol arcade y caos vehicular.',
    genre: 'Deportes',
    platform: 'PC, PlayStation, Xbox, Nintendo Switch',
    release_date: '2015-07-07',
    rating: 4.6,
    price: 0,
    image_url: '/placeholder.jpg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/rocket-league',
    steam_url: 'https://store.steampowered.com/app/252950/Rocket_League/',
    is_free: true,
    is_on_sale: false,
    is_featured: true,
    reviews_count: 123456
  }
]

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([])
  const [filteredGames, setFilteredGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("all")
  const [selectedPlatform, setSelectedPlatform] = useState("all")
  const [sortBy, setSortBy] = useState("featured")
  const [priceFilter, setPriceFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(0)

  const gamesPerPage = 12
  const totalPages = Math.ceil(filteredGames.length / gamesPerPage)
  const currentGames = filteredGames.slice(currentPage * gamesPerPage, (currentPage + 1) * gamesPerPage)

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const response = await fetch('/api/games')
        if (response.ok) {
          const data = await response.json()
          setGames(data)
        } else {
          setGames(fallbackGames)
        }
      } catch (error) {
        setGames(fallbackGames)
      } finally {
        setLoading(false)
      }
    }

    fetchGames()
  }, [])

  useEffect(() => {
    let filtered = games.filter(game => {
      const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           game.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesGenre = selectedGenre === "all" || game.genre === selectedGenre
      const matchesPlatform = selectedPlatform === "all" || game.platform.includes(selectedPlatform)
      const matchesPrice = priceFilter === "all" || 
                          (priceFilter === "free" && game.is_free) ||
                          (priceFilter === "paid" && !game.is_free) ||
                          (priceFilter === "sale" && game.is_on_sale)

      return matchesSearch && matchesGenre && matchesPlatform && matchesPrice
    })

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating
        case "price":
          return a.price - b.price
        case "newest":
          return new Date(b.release_date).getTime() - new Date(a.release_date).getTime()
        case "popular":
          return b.reviews_count - a.reviews_count
        case "featured":
        default:
          return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0)
      }
    })

    setFilteredGames(filtered)
    setCurrentPage(0)
  }, [games, searchTerm, selectedGenre, selectedPlatform, sortBy, priceFilter])

  const handleGameRedirect = (game: Game) => {
    if (game.steam_url) {
      window.open(game.steam_url, "_blank")
    } else if (game.epic_games_url) {
      window.open(game.epic_games_url, "_blank")
    }
  }

  const genres = [...new Set(games.map(game => game.genre))]
  const platforms = [...new Set(games.flatMap(game => game.platform.split(', ')))]

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1))
  }

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando juegos...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Header />
      
      {/* Filters Section */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <Card className="bg-slate-800/50 border-slate-700 mb-8 shadow-2xl">
            <CardContent className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Filtros de Búsqueda</h2>
                <p className="text-slate-300">Encuentra exactamente lo que buscas</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                  <Input
                    placeholder="Buscar juegos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 text-lg bg-slate-800 border-slate-700 text-white placeholder:text-slate-400"
                  />
                </div>
                
                <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                  <SelectTrigger className="h-12 text-lg bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Género" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-300">
                    <SelectItem value="all" className="text-black hover:bg-gray-100 focus:bg-gray-100">Todos los géneros</SelectItem>
                    {genres.map(genre => (
                      <SelectItem key={genre} value={genre} className="text-black hover:bg-gray-100 focus:bg-gray-100">{genre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                  <SelectTrigger className="h-12 text-lg bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Plataforma" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-300">
                    <SelectItem value="all" className="text-black hover:bg-gray-100 focus:bg-gray-100">Todas las plataformas</SelectItem>
                    {platforms.map(platform => (
                      <SelectItem key={platform} value={platform} className="text-black hover:bg-gray-100 focus:bg-gray-100">{platform}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="h-12 text-lg bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Precio" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-300">
                    <SelectItem value="all" className="text-black hover:bg-gray-100 focus:bg-gray-100">Todos los precios</SelectItem>
                    <SelectItem value="free" className="text-black hover:bg-gray-100 focus:bg-gray-100">Gratis</SelectItem>
                    <SelectItem value="paid" className="text-black hover:bg-gray-100 focus:bg-gray-100">De pago</SelectItem>
                    <SelectItem value="sale" className="text-black hover:bg-gray-100 focus:bg-gray-100">En oferta</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-12 text-lg bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-300">
                    <SelectItem value="featured" className="text-black hover:bg-gray-100 focus:bg-gray-100">Destacados</SelectItem>
                    <SelectItem value="rating" className="text-black hover:bg-gray-100 focus:bg-gray-100">Mejor valorados</SelectItem>
                    <SelectItem value="newest" className="text-black hover:bg-gray-100 focus:bg-gray-100">Más recientes</SelectItem>
                    <SelectItem value="popular" className="text-black hover:bg-gray-100 focus:bg-gray-100">Más populares</SelectItem>
                    <SelectItem value="price" className="text-black hover:bg-gray-100 focus:bg-gray-100">Precio</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Games Section */}
      <section className="pb-16 px-4">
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

          {/* Games Grid */}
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
                      {game.is_featured && (
                        <Badge className="absolute top-2 right-2 bg-yellow-600">DESTACADO</Badge>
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
                        <span className="text-slate-400 text-sm ml-2">({game.reviews_count} reseñas)</span>
                      </div>
                      <div className="text-right">
                        {game.is_free ? (
                          <span className="text-green-400 font-bold">GRATIS</span>
                        ) : (
                          <span className="text-white font-bold">${game.price}</span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Link href={`/games/${game.id}`}>
                        <Button className="w-full bg-purple-600 hover:bg-purple-700 mb-2">
                          Ver Detalles
                        </Button>
                      </Link>
                      <Button
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        onClick={() => handleGameRedirect(game)}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Ver en Tienda
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-slate-400 text-lg mb-4">No se encontraron juegos</div>
                <p className="text-slate-500">Intenta cambiar los filtros o el término de búsqueda</p>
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
      
      <Footer />
    </div>
  )
}
