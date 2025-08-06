"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, Search, Filter, Ban, UserX, Trash2, Eye, AlertTriangle, Check } from "lucide-react"

interface User {
  id: number
  name: string
  email: string
  role: string
  is_banned: boolean
  ban_reason?: string
  banned_at?: string
  banned_by?: {
    id: number
    name: string
  }
  created_at: string
  reviews_count: number
  reports_submitted_count: number
  reports_received_count: number
}

interface UsersManagementProps {
  token: string | null
}

export default function UsersManagement({ token }: UsersManagementProps) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")
  
  // Estados para diálogos
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showUserDetailsDialog, setShowUserDetailsDialog] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (statusFilter !== "all") params.append('status', statusFilter)
      if (roleFilter !== "all") params.append('role', roleFilter)
      if (searchTerm) params.append('search', searchTerm)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUsers(data.data.data || [])
      } else {
        setError("Error al cargar los usuarios")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    } finally {
      setLoading(false)
    }
  }

  const handleBanUser = async (userId: number, banReason: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/ban`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ban_reason: banReason,
        }),
      })

      if (response.ok) {
        setSuccess("Usuario baneado exitosamente")
        fetchUsers()
      } else {
        setError("Error al banear el usuario")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    }
  }

  const handleUnbanUser = async (userId: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/unban`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setSuccess("Usuario desbaneado exitosamente")
        fetchUsers()
      } else {
        setError("Error al desbanear el usuario")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setSuccess("Usuario eliminado exitosamente")
        setShowDeleteDialog(false)
        fetchUsers()
      } else {
        setError("Error al eliminar el usuario")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    }
  }

  const openDeleteDialog = (user: User) => {
    setSelectedUser(user)
    setShowDeleteDialog(true)
  }

  const openUserDetailsDialog = (user: User) => {
    setSelectedUser(user)
    setShowUserDetailsDialog(true)
  }

  const getStatusBadge = (user: User) => {
    if (user.is_banned) {
      return <Badge className="bg-red-500 text-white">Baneado</Badge>
    }
    return <Badge className="bg-green-500 text-white">Activo</Badge>
  }

  const getRoleBadge = (role: string) => {
    const variants = {
      admin: "bg-purple-500",
      user: "bg-blue-500"
    }
    
    const labels = {
      admin: "Administrador",
      user: "Usuario"
    }

    return (
      <Badge className={`${variants[role as keyof typeof variants]} text-white`}>
        {labels[role as keyof typeof labels]}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-32">
          <div className="text-white">Cargando usuarios...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Alerts */}
      {error && (
        <Alert className="border-red-500 bg-red-500/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-400">{error}</AlertDescription>
        </Alert>
      )}
      
      {success && (
        <Alert className="border-green-500 bg-green-500/10">
          <Check className="h-4 w-4" />
          <AlertDescription className="text-green-400">{success}</AlertDescription>
        </Alert>
      )}

      {/* Filtros */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-slate-300">Buscar</Label>
              <Input
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            
            <div>
              <Label className="text-slate-300">Estado</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="active">Activos</SelectItem>
                  <SelectItem value="banned">Baneados</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-slate-300">Rol</Label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">Todos los roles</SelectItem>
                  <SelectItem value="admin">Administradores</SelectItem>
                  <SelectItem value="user">Usuarios</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="mt-4">
            <Button onClick={fetchUsers} className="bg-purple-600 hover:bg-purple-700">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de Usuarios */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Users className="w-5 h-5" />
            Usuarios ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700">
                  <TableHead className="text-slate-300">Usuario</TableHead>
                  <TableHead className="text-slate-300">Rol</TableHead>
                  <TableHead className="text-slate-300">Estado</TableHead>
                  <TableHead className="text-slate-300">Reseñas</TableHead>
                  <TableHead className="text-slate-300">Reportes</TableHead>
                  <TableHead className="text-slate-300">Registro</TableHead>
                  <TableHead className="text-slate-300">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} className="border-slate-700">
                    <TableCell className="text-slate-300">
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-slate-500">{user.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>{getStatusBadge(user)}</TableCell>
                    <TableCell className="text-slate-300">
                      <Badge variant="outline" className="border-slate-600 text-slate-300">
                        {user.reviews_count}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      <div className="flex gap-1">
                        <Badge variant="outline" className="border-blue-600 text-blue-400 text-xs">
                          E: {user.reports_submitted_count}
                        </Badge>
                        <Badge variant="outline" className="border-red-600 text-red-400 text-xs">
                          R: {user.reports_received_count}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      {new Date(user.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openUserDetailsDialog(user)}
                          className="border-slate-600 text-slate-300 hover:bg-slate-700"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {user.role !== 'admin' && (
                          <>
                            {!user.is_banned ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleBanUser(user.id, "Banned by admin")}
                                className="border-red-600 text-red-400 hover:bg-red-600/10"
                              >
                                <Ban className="w-4 h-4" />
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUnbanUser(user.id)}
                                className="border-green-600 text-green-400 hover:bg-green-600/10"
                              >
                                <UserX className="w-4 h-4" />
                              </Button>
                            )}
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openDeleteDialog(user)}
                              className="border-red-600 text-red-400 hover:bg-red-600/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {users.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              No se encontraron usuarios con los filtros aplicados
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para detalles del usuario */}
      <Dialog open={showUserDetailsDialog} onOpenChange={setShowUserDetailsDialog}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Detalles del Usuario</DialogTitle>
            <DialogDescription className="text-slate-400">
              Información detallada del usuario
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-300">Nombre</Label>
                  <div className="mt-1 text-white">{selectedUser.name}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Email</Label>
                  <div className="mt-1 text-white">{selectedUser.email}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Rol</Label>
                  <div className="mt-1">{getRoleBadge(selectedUser.role)}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Estado</Label>
                  <div className="mt-1">{getStatusBadge(selectedUser)}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Reseñas Escritas</Label>
                  <div className="mt-1 text-white">{selectedUser.reviews_count}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Reportes Enviados</Label>
                  <div className="mt-1 text-white">{selectedUser.reports_submitted_count}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Reportes Recibidos</Label>
                  <div className="mt-1 text-white">{selectedUser.reports_received_count}</div>
                </div>
                
                <div>
                  <Label className="text-slate-300">Fecha de Registro</Label>
                  <div className="mt-1 text-white">
                    {new Date(selectedUser.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              {selectedUser.is_banned && (
                <div className="border border-red-500 rounded-lg p-4 bg-red-500/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Ban className="w-5 h-5 text-red-400" />
                    <Label className="text-red-400">Información del Baneo</Label>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <Label className="text-slate-300 text-sm">Razón</Label>
                      <div className="text-white">{selectedUser.ban_reason || "No especificada"}</div>
                    </div>
                    
                    {selectedUser.banned_at && (
                      <div>
                        <Label className="text-slate-300 text-sm">Fecha de Baneo</Label>
                        <div className="text-white">
                          {new Date(selectedUser.banned_at).toLocaleDateString()}
                        </div>
                      </div>
                    )}
                    
                    {selectedUser.banned_by && (
                      <div>
                        <Label className="text-slate-300 text-sm">Baneado por</Label>
                        <div className="text-white">{selectedUser.banned_by.name}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowUserDetailsDialog(false)}
              className="border-slate-600 text-slate-300"
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog para confirmar eliminación */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Confirmar Eliminación</DialogTitle>
            <DialogDescription className="text-slate-400">
              ¿Estás seguro de que quieres eliminar este usuario? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="p-4 border border-red-500 rounded-lg bg-red-500/10">
              <div className="text-white font-medium">{selectedUser.name}</div>
              <div className="text-slate-300">{selectedUser.email}</div>
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="border-slate-600 text-slate-300"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDeleteUser}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
