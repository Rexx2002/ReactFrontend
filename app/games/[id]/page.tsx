"use client"

import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Star, ExternalLink, Calendar, Monitor, HardDrive, Cpu, MemoryStick, Gift, ArrowLeft, User, MessageSquare, CheckCircle } from "lucide-react"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import Link from "next/link"

interface Review {
  id: string
  user_name: string
  user_avatar?: string
  rating: number
  title: string
  content: string
  created_at: string
  helpful_count: number
  game_id: string
}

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
  // Información adicional para detalles
  developer: string
  publisher: string
  detailed_description: string
  screenshots: string[]
  system_requirements: {
    minimum: {
      os: string
      processor: string
      memory: string
      graphics: string
      storage: string
    }
    recommended: {
      os: string
      processor: string
      memory: string
      graphics: string
      storage: string
    }
  }
  features: string[]
  languages: string[]
}

// Reseñas de ejemplo para cada juego
let fallbackReviews: Review[] = [
  {
    id: '1',
    user_name: 'GameMaster2023',
    user_avatar: '/placeholder-user.jpg',
    rating: 4,
    title: 'Experiencia increíble con algunos bugs',
    content: 'Cyberpunk 2077 es una experiencia visual y narrativa increíble. La ambientación de Night City es espectacular y las misiones principales están muy bien escritas. Sin embargo, aún encuentro algunos bugs menores que afectan la inmersión. A pesar de eso, definitivamente recomiendo el juego.',
    created_at: '2024-01-15',
    helpful_count: 23,
    game_id: '1'
  },
  {
    id: '2',
    user_name: 'RPGLover',
    user_avatar: '/placeholder-user.jpg',
    rating: 5,
    title: '¡El mejor RPG que he jugado!',
    content: 'Después de más de 100 horas jugando, puedo decir que este juego superó todas mis expectativas. La personalización del personaje, las múltiples formas de abordar las misiones y la profundidad del mundo son excepcionales.',
    created_at: '2024-01-10',
    helpful_count: 45,
    game_id: '1'
  },
  {
    id: '3',
    user_name: 'CasualGamer',
    user_avatar: '/placeholder-user.jpg',
    rating: 3,
    title: 'Bueno pero no para todos',
    content: 'Es un juego visualmente impresionante y con una historia interesante, pero puede ser abrumador para jugadores casuales. La curva de aprendizaje es empinada y algunos sistemas del juego son complejos.',
    created_at: '2024-01-08',
    helpful_count: 12,
    game_id: '1'
  },
  {
    id: '4',
    user_name: 'BattleRoyalePro',
    user_avatar: '/placeholder-user.jpg',
    rating: 5,
    title: 'El mejor Battle Royale gratuito',
    content: 'Fortnite sigue siendo el rey de los Battle Royale. Las actualizaciones constantes, los eventos especiales y la mecánica de construcción lo mantienen fresco y emocionante. Además, es completamente gratuito.',
    created_at: '2024-01-12',
    helpful_count: 78,
    game_id: '2'
  },
  {
    id: '5',
    user_name: 'BuilderMaster',
    user_avatar: '/placeholder-user.jpg',
    rating: 4,
    title: 'La construcción es genial',
    content: 'Lo que más me gusta de Fortnite es la mecánica de construcción. Añade una capa estratégica única que no encuentras en otros Battle Royale. Aunque a veces puede ser frustrante enfrentarse a constructores expertos.',
    created_at: '2024-01-05',
    helpful_count: 34,
    game_id: '2'
  }
]

// Función para agregar una nueva reseña
export const addNewReview = (newReview: Omit<Review, 'id' | 'helpful_count' | 'created_at'>) => {
  const review: Review = {
    ...newReview,
    id: (fallbackReviews.length + 1).toString(),
    helpful_count: 0,
    created_at: new Date().toISOString().split('T')[0]
  }
  fallbackReviews.push(review)
  return review
}

// Función para obtener reseñas por game_id
export const getReviewsByGameId = (gameId: string): Review[] => {
  return fallbackReviews.filter(review => review.game_id === gameId)
}

const fallbackGames: Game[] = [
  {
    id: '1',
    title: 'Cyberpunk 2077',
    description: 'Un RPG de mundo abierto ambientado en Night City, una megalópolis obsesionada con el poder, el glamour y la modificación corporal.',
    detailed_description: 'Cyberpunk 2077 es un juego de rol de mundo abierto que te coloca en Night City, una megalópolis obsesionada con el poder, el glamour y la modificación corporal. Juegas como V, un mercenario forajido que busca un implante único que es la clave de la inmortalidad. Puedes personalizar el ciberware, las habilidades y el estilo de juego de tu personaje, y explorar una vasta ciudad donde las decisiones que tomes moldean la historia y el mundo que te rodea.',
    genre: 'RPG',
    platform: 'PC, PlayStation, Xbox',
    release_date: '2020-12-10',
    rating: 4.2,
    price: 59.99,
    image_url: '/placeholder.svg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/cyberpunk-2077',
    steam_url: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/',
    is_free: false,
    is_on_sale: true,
    is_featured: true,
    reviews_count: 15420,
    developer: 'CD PROJEKT RED',
    publisher: 'CD PROJEKT RED',
    screenshots: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
    system_requirements: {
      minimum: {
        os: 'Windows 10 64-bit',
        processor: 'Intel Core i5-3570K o AMD FX-8310',
        memory: '8 GB RAM',
        graphics: 'NVIDIA GeForce GTX 780 o AMD Radeon RX 470',
        storage: '70 GB de espacio disponible'
      },
      recommended: {
        os: 'Windows 10 64-bit',
        processor: 'Intel Core i7-4790 o AMD Ryzen 3 3200G',
        memory: '12 GB RAM',
        graphics: 'NVIDIA GeForce GTX 1060 6GB o AMD Radeon R9 Fury',
        storage: '70 GB de espacio disponible (SSD recomendado)'
      }
    },
    features: ['Un solo jugador', 'Decisiones múltiples', 'Mundo abierto', 'Personalización de personaje', 'Combate en primera persona'],
    languages: ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Polaco', 'Portugués', 'Ruso', 'Chino simplificado', 'Japonés']
  },
  {
    id: '2',
    title: 'Fortnite',
    description: 'Battle Royale gratuito con construcción',
    detailed_description: 'Fortnite es el juego Battle Royale completamente gratuito donde 100 jugadores luchan para ser el último en pie. Construye refugios. Pelea. Sé el último jugador en pie. Descarga y juega gratis en tu plataforma favorita. Salta de un autobús de batalla a una isla y lucha para ser el último jugador (o equipo) vivo. Reúne recursos, encuentra tesoros y trata de mantenerte dentro de la tormenta que se encoge.',
    genre: 'Battle Royale',
    platform: 'PC, PlayStation, Xbox, Nintendo Switch, Mobile',
    release_date: '2017-07-25',
    rating: 4.5,
    price: 0,
    image_url: '/placeholder.svg',
    epic_games_url: 'https://store.epicgames.com/es-ES/p/fortnite',
    steam_url: '',
    is_free: true,
    is_on_sale: false,
    is_featured: true,
    reviews_count: 89234,
    developer: 'Epic Games',
    publisher: 'Epic Games',
    screenshots: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
    system_requirements: {
      minimum: {
        os: 'Windows 10 64-bit',
        processor: 'Intel Core i3-3225 3.3 GHz',
        memory: '8 GB RAM',
        graphics: 'Intel HD 4000 o AMD Radeon Vega 8',
        storage: '26 GB de espacio disponible'
      },
      recommended: {
        os: 'Windows 10 64-bit',
        processor: 'Intel Core i5-7300U 3.5 GHz',
        memory: '16 GB RAM',
        graphics: 'NVIDIA GTX 960, AMD R9 280, o DX11 GPU equivalente',
        storage: '26 GB de espacio disponible'
      }
    },
    features: ['Multijugador online', 'Battle Royale', 'Sistema de construcción', 'Eventos en vivo', 'Crossplay', 'Gratis para jugar'],
    languages: ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Portugués', 'Ruso', 'Chino', 'Japonés', 'Coreano']
  }
  // Agregar más juegos según sea necesario
]

export default function GameDetailPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const gameId = params.id as string
  const success = searchParams.get('success')
  const [game, setGame] = useState<Game | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showSuccessAlert, setShowSuccessAlert] = useState(success === 'review')

  useEffect(() => {
    const fetchGame = async () => {
      try {
        const response = await fetch(`/api/games/${gameId}`)
        if (response.ok) {
          const data = await response.json()
          setGame(data)
        } else {
          // Usar datos fallback
          const fallbackGame = fallbackGames.find(g => g.id === gameId)
          setGame(fallbackGame || null)
        }
      } catch (error) {
        const fallbackGame = fallbackGames.find(g => g.id === gameId)
        setGame(fallbackGame || null)
      } finally {
        setLoading(false)
      }
    }

    const fetchReviews = async () => {
      try {
        // Obtener todas las reseñas y filtrar por game_id
        const response = await fetch('/api/reviews')
        if (response.ok) {
          const allReviews = await response.json()
          console.log('✅ Reseñas cargadas desde la API:', allReviews)
          
          // Filtrar reseñas por game_id
          const gameReviews = Array.isArray(allReviews) ? 
            allReviews.filter((review: any) => review.game_id?.toString() === gameId) : []
          
          console.log('✅ Reseñas del juego:', gameReviews)
          
          // Convertir las reseñas al formato esperado por el frontend
          const formattedReviews = gameReviews.map((review: any) => ({
            id: review.id.toString(),
            user_name: review.user_name || 'Usuario Anónimo',
            user_avatar: '/placeholder-user.jpg',
            rating: review.rating,
            title: review.title || 'Sin título',
            content: review.comment || review.content || '',
            created_at: review.created_at?.split ? review.created_at.split('T')[0] : review.created_at || new Date().toISOString().split('T')[0],
            helpful_count: review.helpful_count || 0,
            game_id: gameId
          }))
          
          setReviews(formattedReviews)
        } else {
          console.warn('⚠️ API backend no disponible, usando datos fallback')
          // Solo usar fallback si la API no está disponible
          const gameReviews = fallbackReviews.filter(review => review.game_id === gameId)
          
          // También verificar si hay reseñas temporales en localStorage
          const storedReviews = localStorage.getItem('gameReviews_fallback')
          const localReviews = storedReviews ? JSON.parse(storedReviews) : []
          const localGameReviews = localReviews.filter((review: any) => review.game_id === parseInt(gameId))
          
          setReviews([...gameReviews, ...localGameReviews])
        }
      } catch (error) {
        console.error('❌ Error conectando con el backend:', error)
        // Usar datos fallback + localStorage solo en caso de error
        const gameReviews = fallbackReviews.filter(review => review.game_id === gameId)
        
        const storedReviews = localStorage.getItem('gameReviews_fallback')
        const localReviews = storedReviews ? JSON.parse(storedReviews) : []
        const localGameReviews = localReviews.filter((review: any) => review.game_id === parseInt(gameId))
        
        setReviews([...gameReviews, ...localGameReviews])
      }
    }

    if (gameId) {
      fetchGame()
      fetchReviews()
    }
  }, [gameId])

  const handleGameRedirect = (game: Game) => {
    if (game.steam_url) {
      window.open(game.steam_url, "_blank")
    } else if (game.epic_games_url) {
      window.open(game.epic_games_url, "_blank")
    }
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'
            }`}
          />
        ))}
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando detalles del juego...</div>
      </div>
    )
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Juego no encontrado</h1>
          <p className="text-slate-300 mb-8">El juego que buscas no existe o no está disponible.</p>
          <Link href="/games">
            <Button className="bg-purple-600 hover:bg-purple-700">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al catálogo
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Header />

      {/* Success Alert */}
      {showSuccessAlert && (
        <div className="py-4 px-4">
          <div className="container mx-auto">
            <Alert className="bg-green-900/50 border-green-700 text-green-200">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                ¡Tu reseña ha sido publicada exitosamente! Puedes verla más abajo.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      )}

      {/* Game Header */}
      <section className="py-8 px-4">
        <div className="container mx-auto">
          <Link href="/games">
            <Button variant="outline" className="mb-6 border-slate-600 text-white hover:bg-slate-700 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al catálogo
            </Button>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Game Image and Basic Info */}
            <div className="lg:col-span-1">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader className="p-0">
                  <div className="relative">
                    <img
                      src={game.image_url || "/placeholder.svg"}
                      alt={game.title}
                      className="w-full h-64 object-cover rounded-t-lg"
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
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="text-white font-bold text-lg">{game.rating}</span>
                        <span className="text-slate-400">({game.reviews_count} reseñas)</span>
                      </div>
                      <div className="text-right">
                        {game.is_free ? (
                          <span className="text-green-400 font-bold text-xl">GRATIS</span>
                        ) : (
                          <span className="text-white font-bold text-xl">${game.price}</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-3" 
                        onClick={() => handleGameRedirect(game)}
                      >
                        <ExternalLink className="w-5 h-5 mr-2" />
                        Comprar en {game.steam_url ? "Steam" : "Epic Games"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Game Details */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">{game.title}</h1>
                <p className="text-slate-300 text-lg">{game.description}</p>
              </div>

              {/* Game Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-purple-400" />
                      <span className="text-white font-medium">Fecha de lanzamiento</span>
                    </div>
                    <p className="text-slate-300">{new Date(game.release_date).toLocaleDateString('es-ES', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Monitor className="w-4 h-4 text-purple-400" />
                      <span className="text-white font-medium">Plataformas</span>
                    </div>
                    <p className="text-slate-300">{game.platform}</p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-purple-400 font-medium">Desarrollador</span>
                    </div>
                    <p className="text-slate-300">{game.developer}</p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-purple-400 font-medium">Editor</span>
                    </div>
                    <p className="text-slate-300">{game.publisher}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Description */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Descripción</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 leading-relaxed">{game.detailed_description}</p>
                </CardContent>
              </Card>

              {/* Features */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Características</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {game.features.map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-blue-400 border-blue-400">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* System Requirements */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-purple-400" />
                    Requisitos del Sistema
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Minimum Requirements */}
                    <div>
                      <h4 className="text-lg font-semibold text-white mb-3">Mínimos</h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <Monitor className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Sistema Operativo:</span>
                            <p className="text-white">{game.system_requirements.minimum.os}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Cpu className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Procesador:</span>
                            <p className="text-white">{game.system_requirements.minimum.processor}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MemoryStick className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Memoria:</span>
                            <p className="text-white">{game.system_requirements.minimum.memory}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Monitor className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Gráficos:</span>
                            <p className="text-white">{game.system_requirements.minimum.graphics}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <HardDrive className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Almacenamiento:</span>
                            <p className="text-white">{game.system_requirements.minimum.storage}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recommended Requirements */}
                    <div>
                      <h4 className="text-lg font-semibold text-white mb-3">Recomendados</h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <Monitor className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Sistema Operativo:</span>
                            <p className="text-white">{game.system_requirements.recommended.os}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Cpu className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Procesador:</span>
                            <p className="text-white">{game.system_requirements.recommended.processor}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MemoryStick className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Memoria:</span>
                            <p className="text-white">{game.system_requirements.recommended.memory}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Monitor className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Gráficos:</span>
                            <p className="text-white">{game.system_requirements.recommended.graphics}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <HardDrive className="w-4 h-4 text-slate-400 mt-1" />
                          <div>
                            <span className="text-slate-400 text-sm">Almacenamiento:</span>
                            <p className="text-white">{game.system_requirements.recommended.storage}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Languages */}
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Idiomas disponibles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {game.languages.map((language, index) => (
                      <Badge key={index} variant="secondary" className="bg-slate-700 text-slate-300">
                        {language}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Reseñas de Usuarios</h2>
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="text-white font-medium text-lg">{game.rating}</span>
                <span className="text-slate-400">({game.reviews_count} reseñas)</span>
              </div>
              <Link href={`/reviews/new?game=${game.id}`}>
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Escribir Reseña
                </Button>
              </Link>
            </div>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {reviews.map((review) => (
                <Card key={review.id} className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={review.user_avatar || '/placeholder-user.jpg'}
                          alt={review.user_name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-white font-medium">{review.user_name}</span>
                            {renderStars(review.rating)}
                          </div>
                          <p className="text-slate-400 text-sm">{formatDate(review.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-slate-400 text-sm">
                        <User className="w-4 h-4" />
                        <span>{review.helpful_count}</span>
                      </div>
                    </div>
                    <CardTitle className="text-white text-lg mt-4">{review.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-300 leading-relaxed">{review.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <h3 className="text-white text-lg font-medium mb-2">No hay reseñas aún</h3>
                <p className="text-slate-400 mb-4">Sé el primero en escribir una reseña para este juego</p>
                <Link href={`/reviews/new?game=${game.id}`}>
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    Escribir Primera Reseña
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {reviews.length > 4 && (
            <div className="text-center mt-8">
              <Link href={`/games/${game.id}/reviews`}>
                <Button variant="outline" className="border-slate-600 text-white hover:bg-slate-700 bg-transparent">
                  Ver Todas las Reseñas ({game.reviews_count})
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}