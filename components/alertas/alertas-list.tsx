"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Bell, AlertTriangle, TrendingDown, Clock, CheckCircle, Trash2 } from "lucide-react"
import type { Alerta, Producto } from "@/lib/types"

interface AlertasListProps {
  alertas: (Alerta & { producto?: Producto })[]
}

const tipoConfig: Record<string, { icon: typeof AlertTriangle; label: string; color: string }> = {
  stock_bajo: { icon: TrendingDown, label: "Stock Bajo", color: "text-destructive" },
  stock_alto: { icon: AlertTriangle, label: "Stock Alto", color: "text-warning" },
  sin_movimiento: { icon: Clock, label: "Sin Movimiento", color: "text-muted-foreground" },
}

export function AlertasList({ alertas }: AlertasListProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "read">("all")
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const filteredAlertas = alertas.filter((a) => {
    if (filter === "pending") return !a.leida
    if (filter === "read") return a.leida
    return true
  })

  const pendingCount = alertas.filter((a) => !a.leida).length

  const markAsRead = async (id: string) => {
    const { error } = await supabase.from("alertas").update({ leida: true }).eq("id", id)
    if (error) {
      toast.error("Error al marcar como leída")
      return
    }
    router.refresh()
  }

  const deleteAlerta = async (id: string) => {
    const { error } = await supabase.from("alertas").delete().eq("id", id)
    if (error) {
      toast.error("Error al eliminar la alerta")
      return
    }
    toast.success("Alerta eliminada")
    router.refresh()
  }

  const markAllAsRead = async () => {
    const pendingIds = alertas.filter((a) => !a.leida).map((a) => a.id)
    if (pendingIds.length === 0) return

    const { error } = await supabase.from("alertas").update({ leida: true }).in("id", pendingIds)

    if (error) {
      toast.error("Error al marcar todas como leídas")
      return
    }
    toast.success("Todas las alertas marcadas como leídas")
    router.refresh()
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Alertas
          {pendingCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {pendingCount} pendientes
            </Badge>
          )}
        </CardTitle>
        {pendingCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllAsRead}>
            Marcar todas como leídas
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList className="mb-4">
            <TabsTrigger value="all">Todas ({alertas.length})</TabsTrigger>
            <TabsTrigger value="pending">Pendientes ({pendingCount})</TabsTrigger>
            <TabsTrigger value="read">Leídas ({alertas.length - pendingCount})</TabsTrigger>
          </TabsList>

          <TabsContent value={filter}>
            {filteredAlertas.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="p-3 rounded-full bg-muted mb-3">
                  <Bell className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  No hay alertas {filter === "pending" ? "pendientes" : filter === "read" ? "leídas" : ""}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAlertas.map((alerta) => {
                  const config = tipoConfig[alerta.tipo] || tipoConfig.stock_bajo
                  const Icon = config.icon
                  return (
                    <div
                      key={alerta.id}
                      className={`flex items-start gap-4 p-4 rounded-lg border transition-colors ${
                        alerta.leida ? "bg-muted/30 border-border/50" : "bg-card border-border"
                      }`}
                    >
                      <div className={`p-2 rounded-lg bg-background ${config.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-card-foreground">{alerta.producto?.nombre || "Producto"}</p>
                          <Badge variant="outline">{config.label}</Badge>
                          {alerta.leida && <CheckCircle className="h-4 w-4 text-success" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{alerta.mensaje}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(alerta.created_at).toLocaleString("es")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {!alerta.leida && (
                          <Button variant="ghost" size="sm" onClick={() => markAsRead(alerta.id)}>
                            Marcar leída
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => deleteAlerta(alerta.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
