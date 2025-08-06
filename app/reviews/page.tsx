"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Star, Search, Filter, MessageSquare, User, Calendar } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface Review {
  id: number
  user_name: string
  game_title: string
  game_id: number
  rating: number
  comment: string
  created_at: string
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRating, setFilterRating] = useState("all")
  const [sortBy, setSortBy] = useState("newest")
  const { user } = useAuth()
  const router = useRouter()

  // Datos de respaldo para reseñas
  const fallbackReviews: Review[] = [
    {
      id: 1,
      user_name: "Carlos Gamer",
      game_title: "The Legend of Zelda: Breath of the Wild",
      game_id: 1,
      rating: 5,
      comment: "Un juego absolutamente increíble. La libertad de exploración es incomparable y cada rincón del mundo está lleno de secretos por descubrir.",
      created_at: "2024-01-15T10:30:00Z"
    },
    {
      id: 2,
      user_name: "Ana Rodriguez",
      game_title: "Red Dead Redemption 2",
      game_id: 2,
      rating: 4,
      comment: "Una obra maestra en narrativa y ambientación. Aunque puede ser lento al principio, la inmersión es total.",
      created_at: "2024-01-14T15:45:00Z"
    },
    {
      id: 3,
      user_name: "Luis Martinez",
      game_title: "God of War",
      game_id: 3,
      rating: 5,
      comment: "La evolución de Kratos es extraordinaria. Combat fluido y una historia emotiva que te mantiene enganchado hasta el final.",
      created_at: "2024-01-13T20:15:00Z"
    },
    {
      id: 4,
      user_name: "Sofia Chen",
      game_title: "Cyberpunk 2077",
      game_id: 4,
      rating: 3,
      comment: "Después de las actualizaciones ha mejorado mucho. El mundo es impresionante, aunque todavía tiene algunos bugs ocasionales.",
      created_at: "2024-01-12T14:20:00Z"
    },
    {
      id: 5,
      user_name: "Miguel Santos",
      game_title: "The Witcher 3: Wild Hunt",
      game_id: 5,
      rating: 5,
      comment: "El mejor RPG que he jugado. Cada quest tiene significado y las decisiones realmente importan en la historia.",
      created_at: "2024-01-11T11:30:00Z"
    },
    {
      id: 6,
      user_name: "Elena Vasquez",
      game_title: "Horizon Zero Dawn",
      game_id: 6,
      rating: 4,
      comment: "Concepto único con robots dinosaurio. Aloy es una protagonista fantástica y el mundo post-apocalíptico está muy bien construido.",
      created_at: "2024-01-10T16:45:00Z"
    }
  ]

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      // Usar el endpoint local de Next.js que hace proxy al backend
      const response = await fetch('/api/reviews')
      
      if (response.ok) {
        const responseData = await response.json()
        console.log('✅ Reseñas cargadas desde la base de datos:', responseData)
        
        // Obtener las reseñas de la estructura correcta del backend
        const backendReviews = responseData.data?.data || responseData.data || responseData.reviews || responseData
        console.log('✅ Reseñas procesadas:', backendReviews)
        
        // Convertir las reseñas del backend al formato esperado por el frontend
        const formattedReviews = backendReviews.map((review: any) => ({
          id: review.id,
          user_name: review.user?.name || review.user_name || 'Usuario Anónimo',
          game_title: review.game?.title || getGameTitleById(review.game_id?.toString() || '1'),
          game_id: review.game_id,
          rating: review.rating,
          comment: review.comment || review.content,
          created_at: review.created_at
        }))
        
        setReviews(formattedReviews)
      } else {
        console.warn('⚠️ API backend no disponible, usando datos fallback')
        // Solo usar fallback + localStorage si la API no está disponible
        const storedReviews = localStorage.getItem('gameReviews_fallback')
        const localReviews = storedReviews ? JSON.parse(storedReviews) : []
        
        // Convertir las reseñas del localStorage al formato esperado
        const convertedLocalReviews = localReviews.map((review: any) => ({
          id: parseInt(review.id),
          user_name: review.user_name,
          game_title: getGameTitleById(review.game_id.toString()),
          game_id: review.game_id,
          rating: review.rating,
          comment: review.content,
          created_at: review.created_at + 'T00:00:00Z'
        }))
        
        // Combinar reseñas fallback con las temporales
        const allReviews = [...fallbackReviews, ...convertedLocalReviews]
        setReviews(allReviews)
      }
    } catch (error) {
      console.error('❌ Error conectando con el backend:', error)
      
      // Solo usar datos locales en caso de error total
      const storedReviews = localStorage.getItem('gameReviews_fallback')
      const localReviews = storedReviews ? JSON.parse(storedReviews) : []
      
      const convertedLocalReviews = localReviews.map((review: any) => ({
        id: parseInt(review.id),
        user_name: review.user_name,
        game_title: getGameTitleById(review.game_id.toString()),
        game_id: review.game_id,
        rating: review.rating,
        comment: review.content,
        created_at: review.created_at + 'T00:00:00Z'
      }))
      
      const allReviews = [...fallbackReviews, ...convertedLocalReviews]
      setReviews(allReviews)
    } finally {
      setLoading(false)
    }
  }

  // Función auxiliar para obtener el título del juego por ID
  const getGameTitleById = (gameId: string) => {
    const gameMap: { [key: string]: string } = {
      '1': 'Cyberpunk 2077',
      '2': 'Fortnite',
      '3': 'Grand Theft Auto V',
      '4': 'Among Us',
      '5': 'Rocket League'
    }
    return gameMap[gameId] || 'Juego Desconocido'
  }

  const filteredAndSortedReviews = reviews
    .filter(review => {
      const matchesSearch = review.game_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          review.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          review.comment.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesRating = filterRating === "all" || review.rating.toString() === filterRating
      
      return matchesSearch && matchesRating
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case "highest-rated":
          return b.rating - a.rating
        case "lowest-rated":
          return a.rating - b.rating
        default:
          return 0
      }
    })

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating
            ? "fill-yellow-400 text-yellow-400"
            : "text-slate-400"
        }`}
      />
    ))
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleReviewClick = (gameId: number) => {
    router.push(`/games/${gameId}`)
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
          <div className="text-white text-xl">Cargando reseñas...</div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              Reseñas de la Comunidad
            </h1>
            <p className="text-slate-300 text-lg mb-6">
              Descubre qué piensa nuestra comunidad sobre los mejores juegos
            </p>
            {user ? (
              <Link href="/reviews/new">
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Escribir Nueva Reseña
                </Button>
              </Link>
            ) : (
              <Link href="/login?redirect=/reviews/new">
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Escribir Reseña (Iniciar Sesión)
                </Button>
              </Link>
            )}
          </div>

          {/* Filters */}
          <Card className="bg-slate-800/50 border-slate-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtros y Búsqueda
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search */}
                <div className="space-y-2">
                  <Label htmlFor="search" className="text-white">
                    Buscar
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                      id="search"
                      placeholder="Buscar por juego, usuario o comentario..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Filter by Rating */}
                <div className="space-y-2">
                  <Label className="text-white">Filtrar por Calificación</Label>
                  <Select value={filterRating} onValueChange={setFilterRating}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas las calificaciones</SelectItem>
                      <SelectItem value="5">5 estrellas</SelectItem>
                      <SelectItem value="4">4 estrellas</SelectItem>
                      <SelectItem value="3">3 estrellas</SelectItem>
                      <SelectItem value="2">2 estrellas</SelectItem>
                      <SelectItem value="1">1 estrella</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort */}
                <div className="space-y-2">
                  <Label className="text-white">Ordenar por</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Más recientes</SelectItem>
                      <SelectItem value="oldest">Más antiguos</SelectItem>
                      <SelectItem value="highest-rated">Mejor calificados</SelectItem>
                      <SelectItem value="lowest-rated">Peor calificados</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reviews List */}
          <div className="space-y-6">
            {filteredAndSortedReviews.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="text-center py-12">
                  <MessageSquare className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    No se encontraron reseñas
                  </h3>
                  <p className="text-slate-300">
                    Prueba ajustando los filtros de búsqueda
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredAndSortedReviews.map((review) => (
                <Card 
                  key={review.id} 
                  className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
                  onClick={() => handleReviewClick(review.game_id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-white text-xl mb-2 hover:text-purple-400 transition-colors">
                          {review.game_title}
                        </CardTitle>
                        <div className="flex items-center gap-4 text-sm text-slate-300">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            {review.user_name}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(review.created_at)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {renderStars(review.rating)}
                        <span className="text-white font-semibold ml-2">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-300 leading-relaxed">
                      {review.comment}
                    </p>
                    <div className="mt-4 text-sm text-purple-400">
                      Click para ver más detalles del juego →
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Stats */}
          <Card className="bg-slate-800/50 border-slate-700 mt-8">
            <CardHeader>
              <CardTitle className="text-white">Estadísticas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-purple-400">
                    {reviews.length}
                  </div>
                  <div className="text-slate-300">Reseñas totales</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length || 0).toFixed(1)}
                  </div>
                  <div className="text-slate-300">Calificación promedio</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-400">
                    {filteredAndSortedReviews.length}
                  </div>
                  <div className="text-slate-300">Reseñas mostradas</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </>
  )
}
