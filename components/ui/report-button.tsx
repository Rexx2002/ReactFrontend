"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Flag } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface ReportButtonProps {
  type: "user" | "review"
  targetId: number
  size?: "sm" | "default" | "lg"
  className?: string
}

const REPORT_REASONS = {
  user: [
    { value: "spam", label: "Spam o contenido no deseado" },
    { value: "harassment", label: "Acoso o intimidación" },
    { value: "hate_speech", label: "Discurso de odio" },
    { value: "inappropriate_content", label: "Contenido inapropiado" },
    { value: "fake_account", label: "Cuenta falsa o suplantación" },
    { value: "other", label: "Otro" }
  ],
  review: [
    { value: "spam", label: "Spam o contenido irrelevante" },
    { value: "offensive_language", label: "Lenguaje ofensivo" },
    { value: "hate_speech", label: "Discurso de odio" },
    { value: "false_information", label: "Información falsa" },
    { value: "inappropriate_content", label: "Contenido inapropiado" },
    { value: "other", label: "Otro" }
  ]
}

export default function ReportButton({ type, targetId, size = "sm", className = "" }: ReportButtonProps) {
  const { token, user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [description, setDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error", content: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user || !token) {
      setMessage({ type: "error", content: "Debes iniciar sesión para reportar contenido" })
      return
    }

    if (!reason) {
      setMessage({ type: "error", content: "Por favor selecciona una razón para el reporte" })
      return
    }

    setIsSubmitting(true)
    setMessage(null)

    try {
      const reportData = {
        type,
        [type === "user" ? "reported_user_id" : "review_id"]: targetId,
        reason,
        description: description.trim() || null
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reports`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(reportData)
      })

      if (response.ok) {
        setMessage({ type: "success", content: "Reporte enviado exitosamente. Gracias por ayudar a mantener la comunidad segura." })
        setReason("")
        setDescription("")
        setTimeout(() => {
          setIsOpen(false)
          setMessage(null)
        }, 2000)
      } else {
        const errorData = await response.json()
        setMessage({ type: "error", content: errorData.message || "Error al enviar el reporte" })
      }
    } catch (error) {
      setMessage({ type: "error", content: "Error de conexión. Inténtalo de nuevo." })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      setReason("")
      setDescription("")
      setMessage(null)
    }
  }

  if (!user) {
    return null // No mostrar el botón si no está autenticado
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size={size}
          className={`border-red-600 text-red-400 hover:bg-red-900/20 ${className}`}
        >
          <Flag className="w-3 h-3 mr-1" />
          Reportar
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">
            Reportar {type === "user" ? "Usuario" : "Reseña"}
          </DialogTitle>
          <DialogDescription className="text-slate-300">
            Ayúdanos a mantener la comunidad segura reportando contenido inapropiado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-white">
              Razón del reporte *
            </Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue placeholder="Selecciona una razón..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                {REPORT_REASONS[type].map((reasonOption) => (
                  <SelectItem 
                    key={reasonOption.value} 
                    value={reasonOption.value}
                    className="text-white hover:bg-slate-600"
                  >
                    {reasonOption.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-white">
              Descripción adicional (opcional)
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Proporciona más detalles sobre el problema..."
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-slate-400">
              {description.length}/500 caracteres
            </p>
          </div>

          {message && (
            <Alert className={`${message.type === "error" ? "bg-red-900/50 border-red-700" : "bg-green-900/50 border-green-700"}`}>
              <AlertDescription className={message.type === "error" ? "text-red-200" : "text-green-200"}>
                {message.content}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2 pt-4">
            <Button 
              type="submit" 
              disabled={isSubmitting || !reason}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50"
            >
              {isSubmitting ? "Enviando..." : "Enviar Reporte"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="border-slate-600 text-white hover:bg-slate-700"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
