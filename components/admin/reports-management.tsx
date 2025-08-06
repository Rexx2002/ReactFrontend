"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Flag, AlertTriangle, User, MessageSquare, Search, Filter, Eye, X, Check, Ban, UserX } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface Report {
  id: number
  type: 'user' | 'review'
  reason: string
  description?: string
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
  created_at: string
  resolved_at?: string
  reporter: {
    id: number
    name: string
    email: string
  }
  reported_user?: {
    id: number
    name: string
    email: string
    is_banned: boolean
  }
  reported_review?: {
    id: number
    comment: string
    rating: number
    user: {
      id: number
      name: string
    }
  }
  admin?: {
    id: number
    name: string
  }
  admin_notes?: string
}

interface ReportStats {
  total_reports: number
  pending_reports: number
  resolved_reports: number
  dismissed_reports: number
  user_reports: number
  review_reports: number
  banned_users: number
  total_users: number
  recent_reports: Report[]
}

interface ReportsManagementProps {
  token: string | null
}

export default function ReportsManagement({ token }: ReportsManagementProps) {
  const [reports, setReports] = useState<Report[]>([])
  const [stats, setStats] = useState<ReportStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  
  // Estados para diálogos
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [showReportDialog, setShowReportDialog] = useState(false)
  const [showBanDialog, setShowBanDialog] = useState(false)
  const [banReason, setBanReason] = useState("")
  const [adminNotes, setAdminNotes] = useState("")
  const [reportStatus, setReportStatus] = useState<string>("")

  useEffect(() => {
    fetchReports()
    fetchStats()
  }, [])

  const fetchReports = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (statusFilter !== "all") params.append('status', statusFilter)
      if (typeFilter !== "all") params.append('type', typeFilter)
      if (searchTerm) params.append('search', searchTerm)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/reports?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setReports(data.data.data || [])
      } else {
        setError("Error al cargar los reportes")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/reports/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data.data)
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const handleUpdateReport = async () => {
    if (!selectedReport) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/reports/${selectedReport.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: reportStatus,
          admin_notes: adminNotes,
        }),
      })

      if (response.ok) {
        setSuccess("Reporte actualizado exitosamente")
        setShowReportDialog(false)
        fetchReports()
        fetchStats()
      } else {
        setError("Error al actualizar el reporte")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    }
  }

  const handleBanUser = async () => {
    if (!selectedReport?.reported_user) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${selectedReport.reported_user.id}/ban`, {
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
        setShowBanDialog(false)
        setBanReason("")
        fetchReports()
        fetchStats()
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
        fetchReports()
        fetchStats()
      } else {
        setError("Error al desbanear el usuario")
      }
    } catch (error) {
      setError("Error al conectar con el servidor")
    }
  }

  const openReportDialog = (report: Report) => {
    setSelectedReport(report)
    setReportStatus(report.status)
    setAdminNotes(report.admin_notes || "")
    setShowReportDialog(true)
  }

  const openBanDialog = (report: Report) => {
    setSelectedReport(report)
    setBanReason("")
    setShowBanDialog(true)
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-yellow-500",
      reviewed: "bg-blue-500", 
      resolved: "bg-green-500",
      dismissed: "bg-gray-500"
    }
    
    const labels = {
      pending: "Pendiente",
      reviewed: "Revisado",
      resolved: "Resuelto", 
      dismissed: "Descartado"
    }

    return (
      <Badge className={`${variants[status as keyof typeof variants]} text-white`}>
        {labels[status as keyof typeof labels]}
      </Badge>
    )
  }

  const getTypeBadge = (type: string) => {
    return type === 'user' ? (
      <Badge variant="outline" className="border-red-500 text-red-500">
        <User className="w-3 h-3 mr-1" />
        Usuario
      </Badge>
    ) : (
      <Badge variant="outline" className="border-blue-500 text-blue-500">
        <MessageSquare className="w-3 h-3 mr-1" />
        Reseña
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-32">
          <div className="text-white">Cargando reportes...</div>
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

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-400">Total Reportes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total_reports}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-400">Pendientes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-400">{stats.pending_reports}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-400">Resueltos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-400">{stats.resolved_reports}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-400">Usuarios Baneados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-400">{stats.banned_users}</div>
            </CardContent>
          </Card>
        </div>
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
                placeholder="Buscar por usuario, email o razón..."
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
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="reviewed">Revisado</SelectItem>
                  <SelectItem value="resolved">Resuelto</SelectItem>
                  <SelectItem value="dismissed">Descartado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-slate-300">Tipo</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  <SelectItem value="user">Usuario</SelectItem>
                  <SelectItem value="review">Reseña</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="mt-4">
            <Button onClick={fetchReports} className="bg-purple-600 hover:bg-purple-700">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de Reportes */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Flag className="w-5 h-5" />
            Reportes ({reports.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700">
                  <TableHead className="text-slate-300">Tipo</TableHead>
                  <TableHead className="text-slate-300">Reportador</TableHead>
                  <TableHead className="text-slate-300">Reportado</TableHead>
                  <TableHead className="text-slate-300">Razón</TableHead>
                  <TableHead className="text-slate-300">Estado</TableHead>
                  <TableHead className="text-slate-300">Fecha</TableHead>
                  <TableHead className="text-slate-300">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id} className="border-slate-700">
                    <TableCell>{getTypeBadge(report.type)}</TableCell>
                    <TableCell className="text-slate-300">
                      <div>
                        <div className="font-medium">{report.reporter.name}</div>
                        <div className="text-sm text-slate-500">{report.reporter.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      {report.type === 'user' && report.reported_user ? (
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {report.reported_user.name}
                            {report.reported_user.is_banned && (
                              <Badge className="bg-red-500 text-white text-xs">BANEADO</Badge>
                            )}
                          </div>
                          <div className="text-sm text-slate-500">{report.reported_user.email}</div>
                        </div>
                      ) : report.type === 'review' && report.reported_review ? (
                        <div>
                          <div className="font-medium">Reseña de {report.reported_review.user.name}</div>
                          <div className="text-sm text-slate-500 truncate max-w-32">
                            {report.reported_review.comment}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-500">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="text-slate-300">
                      <div className="max-w-32 truncate" title={report.reason}>
                        {report.reason}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(report.status)}</TableCell>
                    <TableCell className="text-slate-300">
                      {new Date(report.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openReportDialog(report)}
                          className="border-slate-600 text-slate-300 hover:bg-slate-700"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {report.type === 'user' && report.reported_user && !report.reported_user.is_banned && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openBanDialog(report)}
                            className="border-red-600 text-red-400 hover:bg-red-600/10"
                          >
                            <Ban className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {report.type === 'user' && report.reported_user?.is_banned && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUnbanUser(report.reported_user!.id)}
                            className="border-green-600 text-green-400 hover:bg-green-600/10"
                          >
                            <UserX className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {reports.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              No se encontraron reportes con los filtros aplicados
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para ver/editar reporte */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Gestionar Reporte</DialogTitle>
            <DialogDescription className="text-slate-400">
              Revisar y actualizar el estado del reporte
            </DialogDescription>
          </DialogHeader>
          
          {selectedReport && (
            <div className="space-y-4">
              <div>
                <Label className="text-slate-300">Tipo de Reporte</Label>
                <div className="mt-1">{getTypeBadge(selectedReport.type)}</div>
              </div>
              
              <div>
                <Label className="text-slate-300">Razón</Label>
                <div className="mt-1 text-white">{selectedReport.reason}</div>
              </div>
              
              {selectedReport.description && (
                <div>
                  <Label className="text-slate-300">Descripción</Label>
                  <div className="mt-1 text-white">{selectedReport.description}</div>
                </div>
              )}
              
              <div>
                <Label className="text-slate-300">Estado</Label>
                <Select value={reportStatus} onValueChange={setReportStatus}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="pending">Pendiente</SelectItem>
                    <SelectItem value="reviewed">Revisado</SelectItem>
                    <SelectItem value="resolved">Resuelto</SelectItem>
                    <SelectItem value="dismissed">Descartado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-slate-300">Notas del Administrador</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Agregar notas sobre la resolución del reporte..."
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowReportDialog(false)}
              className="border-slate-600 text-slate-300"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpdateReport}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Actualizar Reporte
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog para banear usuario */}
      <Dialog open={showBanDialog} onOpenChange={setShowBanDialog}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Banear Usuario</DialogTitle>
            <DialogDescription className="text-slate-400">
              Esta acción baneará al usuario permanentemente hasta que sea desbaneado manualmente
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label className="text-slate-300">Razón del Baneo *</Label>
              <Textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Explica por qué este usuario está siendo baneado..."
                className="bg-slate-700 border-slate-600 text-white"
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowBanDialog(false)}
              className="border-slate-600 text-slate-300"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleBanUser}
              disabled={!banReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              <Ban className="w-4 h-4 mr-2" />
              Banear Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
