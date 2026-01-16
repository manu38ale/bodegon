"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Settings, Loader2 } from "lucide-react"

interface ConfiguracionFormProps {
  configuracion: Record<string, string>
  userEmail: string
}

export function ConfiguracionForm({ configuracion, userEmail }: ConfiguracionFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nombre_negocio: configuracion.nombre_negocio || "",
    moneda: configuracion.moneda || "MXN",
    zona_horaria: configuracion.zona_horaria || "America/Mexico_City",
    alerta_stock_bajo: configuracion.alerta_stock_bajo === "true",
    alerta_sin_movimiento_dias: Number.parseInt(configuracion.alerta_sin_movimiento_dias || "30"),
  })

  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const configItems = [
      { clave: "nombre_negocio", valor: formData.nombre_negocio },
      { clave: "moneda", valor: formData.moneda },
      { clave: "zona_horaria", valor: formData.zona_horaria },
      { clave: "alerta_stock_bajo", valor: formData.alerta_stock_bajo.toString() },
      { clave: "alerta_sin_movimiento_dias", valor: formData.alerta_sin_movimiento_dias.toString() },
    ]

    for (const item of configItems) {
      const { error } = await supabase
        .from("configuracion")
        .upsert({ clave: item.clave, valor: item.valor }, { onConflict: "clave" })

      if (error) {
        // If upsert with onConflict fails, try update then insert
        const { data: existing } = await supabase
          .from("configuracion")
          .select("id")
          .eq("clave", item.clave)
          .maybeSingle()

        if (existing) {
          await supabase.from("configuracion").update({ valor: item.valor }).eq("clave", item.clave)
        } else {
          await supabase.from("configuracion").insert({ clave: item.clave, valor: item.valor })
        }
      }
    }

    toast.success("Configuración guardada")
    setLoading(false)
    router.refresh()
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Configuración General
        </CardTitle>
        <CardDescription>{userEmail}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Nombre del Negocio</Label>
            <Input
              value={formData.nombre_negocio}
              onChange={(e) => setFormData({ ...formData, nombre_negocio: e.target.value })}
              placeholder="Mi Tienda"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Moneda</Label>
              <Select value={formData.moneda} onValueChange={(value) => setFormData({ ...formData, moneda: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MXN">MXN (Peso Mexicano)</SelectItem>
                  <SelectItem value="USD">USD (Dólar)</SelectItem>
                  <SelectItem value="EUR">EUR (Euro)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Zona Horaria</Label>
              <Select
                value={formData.zona_horaria}
                onValueChange={(value) => setFormData({ ...formData, zona_horaria: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Mexico_City">Ciudad de México</SelectItem>
                  <SelectItem value="America/Bogota">Bogotá</SelectItem>
                  <SelectItem value="America/Lima">Lima</SelectItem>
                  <SelectItem value="America/Santiago">Santiago</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
            <div className="space-y-0.5">
              <Label>Alertas de Stock Bajo</Label>
              <p className="text-xs text-muted-foreground">
                Recibir alertas cuando el stock esté por debajo del mínimo
              </p>
            </div>
            <Switch
              checked={formData.alerta_stock_bajo}
              onCheckedChange={(checked) => setFormData({ ...formData, alerta_stock_bajo: checked })}
            />
          </div>

          <div className="space-y-2">
            <Label>Días sin movimiento para alerta</Label>
            <Input
              type="number"
              min="1"
              value={formData.alerta_sin_movimiento_dias}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  alerta_sin_movimiento_dias: Number.parseInt(e.target.value) || 30,
                })
              }
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Configuración
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
