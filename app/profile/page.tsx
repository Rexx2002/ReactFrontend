"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Lock, Star, MessageSquare, ArrowLeft, Edit, Trash2, LogOut } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"

interface UserProfile {
  id: number
  name: string
  email: string
  role: string
  created_at: string
  reviews_count: number
  average_rating: number
}

interface UserReview {
  id: number
  rating: number
  comment: string
  created_at: string
  game: {
    id: number
    title: string
    image_url: string
  }
}

export default function ProfilePage() {
  const { user, token, loading: authLoading, logout } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [reviews, setReviews] = useState<UserReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingProfile, setEditingProfile] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    current_password: "",
    new_password: "",
    confirm_password: "",
  })

  // Fallback data for offline functionality
  const fallbackProfile: UserProfile = {
    id: 1,
    name: user?.name || "Usuario Gamer",
    email: user?.email || "gamer@ejemplo.com",
    role: user?.role || "user",
    created_at: "2024-01-01T00:00:00Z",
    reviews_count: 0, // Cambiado a 0 para usuarios nuevos
    average_rating: 0, // Cambiado a 0 para usuarios nuevos
  }

  const fallbackReviews: UserReview[] = [] // Array vacío para usuarios nuevos

  useEffect(() => {
    // Si tenemos un usuario autenticado, cargar datos reales
    if (user && token) {
      fetchProfile()
      fetchUserReviews()
    } else {
      // Usar datos fallback solo si no hay usuario autenticado
      setProfile(fallbackProfile)
      setReviews(fallbackReviews)
      setProfileData({
        name: fallbackProfile.name,
        email: fallbackProfile.email,
        current_password: "",
        new_password: "",
        confirm_password: "",
      })
      setLoading(false)
    }
  }, [user, token])

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setProfile(data.user)
        setProfileData({
          name: data.user.name,
          email: data.user.email,
          current_password: "",
          new_password: "",
          confirm_password: "",
        })
      } else {
        // Use fallback data if API fails
        setProfile(fallbackProfile)
        setProfileData({
          name: fallbackProfile.name,
          email: fallbackProfile.email,
          current_password: "",
          new_password: "",
          confirm_password: "",
        })
      }
    } catch (error) {
      // Use fallback data on network error
      setProfile(fallbackProfile)
      setProfileData({
        name: fallbackProfile.name,
        email: fallbackProfile.email,
        current_password: "",
        new_password: "",
        confirm_password: "",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchUserReviews = async () => {
    try {
      const response = await fetch('/api/user/reviews', {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        const userReviews = data.data || []
        setReviews(userReviews)
        
        // Actualizar el conteo de reseñas y rating promedio en el perfil
        if (profile) {
          const avgRating = userReviews.length > 0 
            ? userReviews.reduce((sum: number, review: UserReview) => sum + review.rating, 0) / userReviews.length
            : 0
          
          setProfile({
            ...profile,
            reviews_count: userReviews.length,
            average_rating: avgRating
          })
        }
      } else {
        // Use fallback data if API fails
        setReviews(fallbackReviews)
      }
    } catch (error) {
      // Use fallback data on network error
      setReviews(fallbackReviews)
    }
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Validaciones mejoradas
    if (profileData.new_password) {
      if (!profileData.current_password) {
        setError("Debes ingresar tu contraseña actual para cambiarla")
        return
      }
      
      if (profileData.new_password.length < 6) {
        setError("La nueva contraseña debe tener al menos 6 caracteres")
        return
      }
      
      if (profileData.new_password !== profileData.confirm_password) {
        setError("Las contraseñas nuevas no coinciden")
        return
      }
    }

    // Validación de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(profileData.email)) {
      setError("Por favor ingresa un email válido")
      return
    }

    // Validación de nombre
    if (!profileData.name.trim()) {
      setError("El nombre no puede estar vacío")
      return
    }

    try {
      const updateData: any = {
        name: profileData.name.trim(),
        email: profileData.email.trim(),
      }

      if (profileData.new_password) {
        updateData.current_password = profileData.current_password
        updateData.password = profileData.new_password
        updateData.password_confirmation = profileData.confirm_password
      }

      const response = await fetch('/api/auth/update-profile', {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      })

      const responseData = await response.json()

      if (response.ok) {
        setSuccess("Perfil actualizado exitosamente")
        setEditingProfile(false)
        setProfileData((prev) => ({
          ...prev,
          current_password: "",
          new_password: "",
          confirm_password: "",
        }))
        
        // Actualizar el perfil local
        if (responseData.user) {
          setProfile(responseData.user)
          setProfileData({
            name: responseData.user.name,
            email: responseData.user.email,
            current_password: "",
            new_password: "",
            confirm_password: "",
          })
        }
      } else {
        // Manejo mejorado de errores específicos
        if (response.status === 422) {
          const errors = responseData.errors
          if (errors) {
            const errorMessages = Object.values(errors).flat()
            setError(errorMessages.join(', '))
          } else {
            setError(responseData.message || "Error de validación")
          }
        } else if (response.status === 400) {
          setError(responseData.message || "Contraseña actual incorrecta")
        } else if (response.status === 401) {
          setError("Sesión expirada. Por favor inicia sesión nuevamente.")
          setTimeout(() => {
            logout()
            router.push('/login')
          }, 2000)
        } else {
          setError(responseData.message || "Error al actualizar el perfil")
        }
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      setError("Error de conexión. Verifica tu conexión a internet.")
    }
  }

  const handleLogout = async () => {
    if (confirm("¿Estás seguro de que quieres cerrar sesión?")) {
      setIsLoggingOut(true)
      try {
        await logout()
        router.push("/")
      } catch (error) {
        console.error("Error during logout:", error)
        setError("Error al cerrar sesión")
      } finally {
        setIsLoggingOut(false)
      }
    }
  }

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta reseña?")) {
      return
    }

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setSuccess("Reseña eliminada exitosamente")
        fetchUserReviews()
      } else {
        setError("Error al eliminar la reseña")
      }
    } catch (error) {
      setError("Error de conexión")
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando perfil...</div>
      </div>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Button
            variant="outline"
            className="mb-6 border-slate-600 text-white hover:bg-slate-800 bg-transparent"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>

          {/* Alerts */}
          {error && (
            <Alert className="mb-6 bg-red-900/50 border-red-700">
              <AlertDescription className="text-red-200">{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="mb-6 bg-green-900/50 border-green-700">
              <AlertDescription className="text-green-200">{success}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Overview */}
            <div className="lg:col-span-1">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader className="text-center">
                  <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <CardTitle className="text-white">{user?.name || profile?.name || "Usuario"}</CardTitle>
                  <CardDescription className="text-slate-300">{user?.email || profile?.email}</CardDescription>
                  <Badge
                    className={
                      profile?.role === "admin"
                        ? "bg-yellow-600 text-yellow-100"
                        : "bg-blue-600 text-blue-100"
                    }
                  >
                    {profile?.role === "admin" ? "Administrador" : "Usuario"}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-center">
                    <div className="bg-slate-700/50 rounded-lg p-4 text-center min-w-[120px]">
                      <div className="text-3xl font-bold text-white">{profile?.reviews_count || 0}</div>
                      <div className="text-slate-400 text-sm">Reseñas</div>
                    </div>
                  </div>
                  <div className="text-center text-slate-400 text-sm">
                    Miembro desde {profile ? formatDate(profile.created_at) : "Enero 2024"}
                  </div>
                  
                  {/* Botón de cerrar sesión */}
                  <div className="pt-4 border-t border-slate-700">
                    <Button 
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full bg-gradient-to-r from-purple-600 to-red-600 hover:from-purple-700 hover:to-red-700 text-white border-0 transition-all duration-200 transform hover:scale-105"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      {isLoggingOut ? "Cerrando sesión..." : "Cerrar Sesión"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="reviews" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 border-slate-700">
                  <TabsTrigger value="reviews" className="data-[state=active]:bg-purple-600 text-white">
                    Mis Reseñas
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="data-[state=active]:bg-purple-600 text-white">
                    Configuración
                  </TabsTrigger>
                </TabsList>

                {/* Reviews Tab */}
                <TabsContent value="reviews" className="space-y-4">
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <Card key={review.id} className="bg-slate-800/50 border-slate-700">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <img
                              src={review.game.image_url || "/placeholder.svg?height=60&width=80"}
                              alt={review.game.title}
                              className="w-16 h-12 object-cover rounded"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <Link
                                  href={`/games/${review.game.id}`}
                                  className="text-white font-medium hover:text-purple-400 transition-colors"
                                >
                                  {review.game.title}
                                </Link>
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-4 h-4 ${
                                          i < review.rating ? "text-yellow-400 fill-current" : "text-slate-600"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDeleteReview(review.id)}
                                    className="border-red-600 text-red-400 hover:bg-red-900/20"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                              <p className="text-slate-300 mb-2">{review.comment}</p>
                              <div className="text-slate-400 text-sm">{formatDate(review.created_at)}</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardContent className="p-8 text-center">
                        <MessageSquare className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-white text-lg font-medium mb-2">No tienes reseñas aún</h3>
                        <p className="text-slate-400 mb-4">
                          Empieza a escribir reseñas sobre tus juegos favoritos
                        </p>
                        <Link href="/games">
                          <Button className="bg-purple-600 hover:bg-purple-700">Explorar Juegos</Button>
                        </Link>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings">
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-white">Configuración del Perfil</CardTitle>
                          <CardDescription className="text-slate-300">
                            Actualiza tu información personal y preferencias
                          </CardDescription>
                        </div>
                        {!editingProfile && (
                          <Button
                            onClick={() => setEditingProfile(true)}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Editar
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {editingProfile ? (
                        <form onSubmit={handleProfileUpdate} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="name" className="text-white">
                                Nombre
                              </Label>
                              <Input
                                id="name"
                                value={profileData.name}
                                onChange={(e) =>
                                  setProfileData((prev) => ({ ...prev, name: e.target.value }))
                                }
                                className="bg-slate-700 border-slate-600 text-white focus:border-purple-500"
                                placeholder="Tu nombre completo"
                              />
                              {!profileData.name.trim() && (
                                <p className="text-red-400 text-xs">
                                  El nombre es requerido
                                </p>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="email" className="text-white">
                                Email
                              </Label>
                              <Input
                                id="email"
                                type="email"
                                value={profileData.email}
                                onChange={(e) =>
                                  setProfileData((prev) => ({ ...prev, email: e.target.value }))
                                }
                                className="bg-slate-700 border-slate-600 text-white focus:border-purple-500"
                                placeholder="tu@email.com"
                              />
                              {profileData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email) && (
                                <p className="text-red-400 text-xs">
                                  Por favor ingresa un email válido
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="border-t border-slate-700 pt-4">
                            <h4 className="text-white font-medium mb-4 flex items-center gap-2">
                              <Lock className="w-4 h-4" />
                              Cambiar Contraseña (Opcional)
                            </h4>
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Label htmlFor="current_password" className="text-white">
                                  Contraseña Actual
                                </Label>
                                <Input
                                  id="current_password"
                                  type="password"
                                  value={profileData.current_password}
                                  onChange={(e) =>
                                    setProfileData((prev) => ({ ...prev, current_password: e.target.value }))
                                  }
                                  className="bg-slate-700 border-slate-600 text-white focus:border-purple-500"
                                  placeholder="Ingresa tu contraseña actual"
                                />
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="new_password" className="text-white">
                                    Nueva Contraseña
                                  </Label>
                                  <Input
                                    id="new_password"
                                    type="password"
                                    value={profileData.new_password}
                                    onChange={(e) =>
                                      setProfileData((prev) => ({ ...prev, new_password: e.target.value }))
                                    }
                                    className="bg-slate-700 border-slate-600 text-white focus:border-purple-500"
                                    placeholder="Mínimo 6 caracteres"
                                  />
                                  {profileData.new_password && profileData.new_password.length < 6 && (
                                    <p className="text-red-400 text-xs">
                                      La contraseña debe tener al menos 6 caracteres
                                    </p>
                                  )}
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="confirm_password" className="text-white">
                                    Confirmar Contraseña
                                  </Label>
                                  <Input
                                    id="confirm_password"
                                    type="password"
                                    value={profileData.confirm_password}
                                    onChange={(e) =>
                                      setProfileData((prev) => ({ ...prev, confirm_password: e.target.value }))
                                    }
                                    className="bg-slate-700 border-slate-600 text-white focus:border-purple-500"
                                    placeholder="Repite la nueva contraseña"
                                  />
                                  {profileData.confirm_password && profileData.new_password !== profileData.confirm_password && (
                                    <p className="text-red-400 text-xs">
                                      Las contraseñas no coinciden
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="bg-slate-700/30 p-3 rounded-lg">
                                <p className="text-slate-400 text-xs">
                                  💡 <strong>Tip:</strong> Deja estos campos vacíos si no quieres cambiar tu contraseña.
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2 pt-4">
                            <Button 
                              type="submit" 
                              className="bg-purple-600 hover:bg-purple-700"
                              disabled={
                                !profileData.name.trim() || 
                                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email) ||
                                (!!profileData.new_password && profileData.new_password.length < 6) ||
                                (!!profileData.new_password && profileData.new_password !== profileData.confirm_password) ||
                                (!!profileData.new_password && !profileData.current_password)
                              }
                            >
                              Guardar Cambios
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setEditingProfile(false)
                                setError(null)
                                setSuccess(null)
                                // Restaurar datos originales
                                setProfileData({
                                  name: profile?.name || "",
                                  email: profile?.email || "",
                                  current_password: "",
                                  new_password: "",
                                  confirm_password: "",
                                })
                              }}
                              className="border-slate-600 text-white hover:bg-slate-700"
                            >
                              Cancelar
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-purple-400" />
                                <span className="text-slate-400">Nombre:</span>
                              </div>
                              <div className="text-white font-medium">{user?.name || profile?.name}</div>
                            </div>
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-purple-400" />
                                <span className="text-slate-400">Email:</span>
                              </div>
                              <div className="text-white font-medium">{user?.email || profile?.email}</div>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4 text-purple-400" />
                              <span className="text-slate-400">Contraseña:</span>
                            </div>
                            <div className="text-white">••••••••••</div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
