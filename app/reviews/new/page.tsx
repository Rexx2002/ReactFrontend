"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Star, ArrowLeft, MessageSquare, Save, Gamepad2 } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import Link from "next/link"

interface Game {
  id: string
  title: string
  description: string
  image_url: string
  genre: string
  platform: string
  price: number
  is_free: boolean
}

const fallbackGames: Game[] = [
  {
    id: '1',
    title: 'Cyberpunk 2077',
    description: 'Un RPG de mundo abierto ambientado en Night City',
    image_url: '/placeholder.svg',
    genre: 'RPG',
    platform: 'PC, PlayStation, Xbox',
    price: 59.99,
    is_free: false
  },
  {
    id: '2',
    title: 'Fortnite',
    description: 'Battle Royale gratuito donde 100 jugadores luchan por ser el último en pie',
    image_url: '/placeholder.svg',
    genre: 'Battle Royale',
    platform: 'PC, PlayStation, Xbox, Nintendo Switch, Mobile',
    price: 0,
    is_free: true
  },
  {
    id: '3',
    title: 'Grand Theft Auto V',
    description: 'Un juego de acción y aventura en mundo abierto ambientado en Los Santos',
    image_url: '/placeholder.svg',
    genre: 'Acción',
    platform: 'PC, PlayStation, Xbox',
    price: 29.99,
    is_free: false
  },
  {
    id: '4',
    title: 'Among Us',
    description: 'Juego multijugador online de deducción social para 4-15 jugadores',
    image_url: '/placeholder.svg',
    genre: 'Social Deduction',
    platform: 'PC, Mobile, Nintendo Switch',
    price: 4.99,
    is_free: false
  },
  {
    id: '5',
    title: 'Rocket League',
    description: 'Un híbrido único de fútbol arcade y caos vehicular',
    image_url: '/placeholder.svg',
    genre: 'Deportes',
    platform: 'PC, PlayStation, Xbox, Nintendo Switch',
    price: 0,
    is_free: true
  }
]

export default function NewReviewPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const gameId = searchParams.get('game')
  const { user, token } = useAuth()

  const [games, setGames] = useState<Game[]>([])
  const [selectedGame, setSelectedGame] = useState<string>(gameId || "")
  const [rating, setRating] = useState<number>(0)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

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
      }
    }

    fetchGames()
  }, [])

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!selectedGame) {
      newErrors.game = "Debes seleccionar un juego"
    }

    if (rating === 0) {
      newErrors.rating = "Debes dar una calificación"
    }

    if (!title.trim()) {
      newErrors.title = "El título es obligatorio"
    } else if (title.length < 5) {
      newErrors.title = "El título debe tener al menos 5 caracteres"
    }

    if (!content.trim()) {
      newErrors.content = "El contenido de la reseña es obligatorio"
    } else if (content.length < 50) {
      newErrors.content = "La reseña debe tener al menos 50 caracteres"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      router.push('/login?redirect=/reviews/new')
      return
    }

    if (!validateForm()) return

    setLoading(true)

    try {
      const reviewData = {
        game_id: parseInt(selectedGame),
        rating,
        title: title.trim(),
        comment: content.trim(), // Cambiado de 'content' a 'comment' para coincidir con el backend
        user_name: user.name || user.email,
        user_avatar: '/placeholder-user.jpg'
      }

      // Enviar a la API del backend
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reviewData)
      })

      if (response.ok) {
        // Reseña enviada exitosamente a la base de datos
        console.log('✅ Reseña guardada en la base de datos exitosamente')
        
        // Limpiar localStorage si la guardamos en la base de datos
        localStorage.removeItem('gameReviews_fallback')
        
        router.push(`/games/${selectedGame}?success=review`)
      } else {
        const errorData = await response.json()
        console.error('Error del servidor:', errorData)
        
        // Solo usar localStorage como último recurso si el backend falla completamente
        saveReviewToLocalStorage(reviewData)
        router.push(`/games/${selectedGame}?success=review&fallback=true`)
      }
    } catch (error) {
      console.error('Error de conexión con el backend:', error)
      
      // Solo guardar en localStorage si hay error de conexión total
      const reviewData = {
        game_id: parseInt(selectedGame),
        rating,
        title: title.trim(),
        comment: content.trim(), // Cambiado de 'content' a 'comment'
        user_name: user.name || user.email,
        user_avatar: '/placeholder-user.jpg'
      }
      saveReviewToLocalStorage(reviewData)
      router.push(`/games/${selectedGame}?success=review&fallback=true`)
    } finally {
      setLoading(false)
    }
  }

  // Esta función solo se usa como último recurso
  const saveReviewToLocalStorage = (reviewData: any) => {
    console.warn('⚠️ Guardando reseña en localStorage como fallback - el backend no está disponible')
    
    const newReview = {
      ...reviewData,
      id: Date.now().toString(),
      helpful_count: 0,
      created_at: new Date().toISOString().split('T')[0]
    }

    const existingReviews = localStorage.getItem('gameReviews_fallback')
    const reviews = existingReviews ? JSON.parse(existingReviews) : []
    
    reviews.push(newReview)
    localStorage.setItem('gameReviews_fallback', JSON.stringify(reviews))
    
    console.log('Reseña guardada temporalmente en localStorage:', newReview)
  }

  const handleStarClick = (starRating: number) => {
    setRating(starRating)
    if (errors.rating) {
      setErrors(prev => ({ ...prev, rating: "" }))
    }
  }

  const selectedGameData = games.find(g => g.id === selectedGame)

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <Card className="max-w-md mx-auto bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-center gap-2">
                <MessageSquare className="w-6 h-6" />
                Escribir Reseña
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 mb-6">
                Debes iniciar sesión para escribir una reseña
              </p>
              <div className="space-y-3">
                <Link href="/login?redirect=/reviews/new">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link href="/register?redirect=/reviews/new">
                  <Button variant="outline" className="w-full border-slate-600 text-white hover:bg-slate-700 bg-transparent">
                    Crear Cuenta
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Header />

      <section className="py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8">
            <Link href="/reviews">
              <Button variant="outline" className="mb-6 border-slate-600 text-white hover:bg-slate-700 bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver a Reseñas
              </Button>
            </Link>

            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
                <MessageSquare className="w-8 h-8 text-purple-400" />
                Escribir Nueva Reseña
              </h1>
              <p className="text-slate-300 text-lg">
                Comparte tu experiencia y ayuda a otros jugadores
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulario de Reseña */}
            <div className="lg:col-span-2">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Datos de la Reseña</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Selección de Juego */}
                    <div className="space-y-2">
                      <Label htmlFor="game" className="text-white">
                        Juego *
                      </Label>
                      <Select value={selectedGame} onValueChange={setSelectedGame}>
                        <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                          <SelectValue placeholder="Selecciona un juego para reseñar" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          {games.map((game) => (
                            <SelectItem key={game.id} value={game.id} className="text-white hover:bg-slate-700">
                              <div className="flex items-center gap-2">
                                <Gamepad2 className="w-4 h-4" />
                                {game.title}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.game && <p className="text-red-400 text-sm">{errors.game}</p>}
                    </div>

                    {/* Calificación */}
                    <div className="space-y-2">
                      <Label className="text-white">
                        Calificación *
                      </Label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleStarClick(star)}
                            className="transition-colors hover:scale-110"
                          >
                            <Star
                              className={`w-8 h-8 ${
                                star <= rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-slate-600 hover:text-yellow-300'
                              }`}
                            />
                          </button>
                        ))}
                        {rating > 0 && (
                          <span className="text-white ml-2 font-medium">
                            {rating}/5
                          </span>
                        )}
                      </div>
                      {errors.rating && <p className="text-red-400 text-sm">{errors.rating}</p>}
                    </div>

                    {/* Título de la Reseña */}
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-white">
                        Título de la Reseña *
                      </Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value)
                          if (errors.title) setErrors(prev => ({ ...prev, title: "" }))
                        }}
                        className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                        placeholder="Ej: Una experiencia increíble que superó mis expectativas"
                        maxLength={100}
                      />
                      <div className="flex justify-between text-sm">
                        {errors.title && <p className="text-red-400">{errors.title}</p>}
                        <p className="text-slate-400 ml-auto">{title.length}/100</p>
                      </div>
                    </div>

                    {/* Contenido de la Reseña */}
                    <div className="space-y-2">
                      <Label htmlFor="content" className="text-white">
                        Tu Reseña *
                      </Label>
                      <Textarea
                        id="content"
                        value={content}
                        onChange={(e) => {
                          setContent(e.target.value)
                          if (errors.content) setErrors(prev => ({ ...prev, content: "" }))
                        }}
                        className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 min-h-[120px]"
                        placeholder="Comparte tu experiencia con este juego. ¿Qué te gustó más? ¿Qué mejorarías? ¿Lo recomiendas?"
                        maxLength={1000}
                      />
                      <div className="flex justify-between text-sm">
                        {errors.content && <p className="text-red-400">{errors.content}</p>}
                        <p className="text-slate-400 ml-auto">{content.length}/1000</p>
                      </div>
                    </div>

                    {/* Botón de Envío */}
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                    >
                      {loading ? (
                        "Publicando..."
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Publicar Reseña
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Vista Previa del Juego Seleccionado */}
            <div className="lg:col-span-1">
              {selectedGameData && (
                <Card className="bg-slate-800/50 border-slate-700 sticky top-4">
                  <CardHeader>
                    <CardTitle className="text-white">Juego Seleccionado</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <img
                        src={selectedGameData.image_url || "/placeholder.svg"}
                        alt={selectedGameData.title}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <div>
                        <h3 className="text-white font-semibold mb-2">{selectedGameData.title}</h3>
                        <p className="text-slate-300 text-sm mb-3">{selectedGameData.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="bg-slate-700 text-slate-300">
                            {selectedGameData.genre}
                          </Badge>
                          <div className="text-right">
                            {selectedGameData.is_free ? (
                              <span className="text-green-400 font-bold">GRATIS</span>
                            ) : (
                              <span className="text-white font-bold">${selectedGameData.price}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Consejos para escribir reseñas */}
              <Card className="bg-slate-800/50 border-slate-700 mt-6">
                <CardHeader>
                  <CardTitle className="text-white">💡 Consejos para tu Reseña</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-slate-300 text-sm space-y-2">
                    <li>• Sé honesto sobre tu experiencia</li>
                    <li>• Menciona aspectos positivos y negativos</li>
                    <li>• Incluye detalles específicos del gameplay</li>
                    <li>• Considera si lo recomendarías a otros</li>
                    <li>• Mantén un tono respetuoso</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
