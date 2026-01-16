"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Plus, Loader2 } from "lucide-react"

interface Producto {
  id: string
  producto_id: string
  nombre: string
  stock_actual: number
}

interface NuevoMovimientoProps {
  productos: Producto[]
}

export function NuevoMovimiento({ productos }: NuevoMovimientoProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    producto_id: "",
    tipo: "entrada" as "entrada" | "salida" | "ajuste",
    cantidad: 1,
    motivo: "",
    referencia: "",
  })

  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const selectedProduct = productos.find((p) => p.id === formData.producto_id)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Create movement
    const { error: movError } = await supabase.from("movimientos_almacen").insert({
      producto_id: formData.producto_id,
      tipo: formData.tipo,
      cantidad: formData.cantidad,
      motivo: formData.motivo || null,
      referencia: formData.referencia || null,
    })

    if (movError) {
      toast.error("Error al registrar movimiento")
      setLoading(false)
      return
    }

    // Update product stock
    if (selectedProduct) {
      let newStock = selectedProduct.stock_actual
      if (formData.tipo === "entrada") {
        newStock += formData.cantidad
      } else if (formData.tipo === "salida") {
        newStock -= formData.cantidad
      } else {
        newStock = formData.cantidad
      }

      await supabase
        .from("productos")
        .update({ stock_actual: Math.max(0, newStock) })
        .eq("id", formData.producto_id)
    }

    toast.success("Movimiento registrado")
    setLoading(false)
    setOpen(false)
    setFormData({
      producto_id: "",
      tipo: "entrada",
      cantidad: 1,
      motivo: "",
      referencia: "",
    })
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Movimiento
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar Movimiento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Producto *</Label>
            <Select
              value={formData.producto_id}
              onValueChange={(value) => setFormData({ ...formData, producto_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar producto" />
              </SelectTrigger>
              <SelectContent>
                {productos.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.producto_id} - {p.nombre} (Stock: {p.stock_actual})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo de Movimiento *</Label>
              <Select
                value={formData.tipo}
                onValueChange={(value) => setFormData({ ...formData, tipo: value as typeof formData.tipo })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entrada">Entrada</SelectItem>
                  <SelectItem value="salida">Salida</SelectItem>
                  <SelectItem value="ajuste">Ajuste</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cantidad *</Label>
              <Input
                type="number"
                min="1"
                value={formData.cantidad}
                onChange={(e) => setFormData({ ...formData, cantidad: Number.parseInt(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Motivo</Label>
            <Textarea
              value={formData.motivo}
              onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
              placeholder="Razón del movimiento"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Referencia</Label>
            <Input
              value={formData.referencia}
              onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
              placeholder="Ej: Factura #123, Orden de compra"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !formData.producto_id}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
