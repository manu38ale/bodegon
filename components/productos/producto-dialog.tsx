"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import type { Producto, Categoria } from "@/lib/types"

interface ProductoDialogProps {
  children: React.ReactNode
  producto?: Producto
  categorias: Categoria[]
}

export function ProductoDialog({ children, producto, categorias }: ProductoDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    producto_id: producto?.producto_id || "",
    nombre: producto?.nombre || "",
    unidad: producto?.unidad || "unidad",
    categoria_id: producto?.categoria_id || "",
    stock_minimo: producto?.stock_minimo || 10,
    stock_actual: producto?.stock_actual || 0,
    precio_costo_promedio: producto?.precio_costo_promedio || 0,
    precio_venta_promedio: producto?.precio_venta_promedio || 0,
  })

  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const dataToSave = {
      producto_id: formData.producto_id,
      nombre: formData.nombre,
      unidad: formData.unidad,
      categoria_id: formData.categoria_id || null,
      stock_minimo: formData.stock_minimo,
      stock_actual: formData.stock_actual,
      precio_costo_promedio: formData.precio_costo_promedio,
      precio_venta_promedio: formData.precio_venta_promedio,
    }

    if (producto) {
      const { error } = await supabase.from("productos").update(dataToSave).eq("id", producto.id)

      if (error) {
        toast.error("Error al actualizar el producto")
        setLoading(false)
        return
      }
      toast.success("Producto actualizado")
    } else {
      const { error } = await supabase.from("productos").insert(dataToSave)

      if (error) {
        toast.error("Error al crear el producto", { description: error.message })
        setLoading(false)
        return
      }
      toast.success("Producto creado")
    }

    setLoading(false)
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{producto ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="producto_id">ID Producto *</Label>
              <Input
                id="producto_id"
                value={formData.producto_id}
                onChange={(e) => setFormData({ ...formData, producto_id: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="categoria">Categoría</Label>
              <Select
                value={formData.categoria_id}
                onValueChange={(value) => setFormData({ ...formData, categoria_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre *</Label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unidad">Unidad de Medida</Label>
              <Select value={formData.unidad} onValueChange={(value) => setFormData({ ...formData, unidad: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unidad">Unidad</SelectItem>
                  <SelectItem value="kg">Kilogramo</SelectItem>
                  <SelectItem value="lt">Litro</SelectItem>
                  <SelectItem value="L">Litro (L)</SelectItem>
                  <SelectItem value="mt">Metro</SelectItem>
                  <SelectItem value="caja">Caja</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock_minimo">Stock Mínimo</Label>
              <Input
                id="stock_minimo"
                type="number"
                min="0"
                value={formData.stock_minimo}
                onChange={(e) => setFormData({ ...formData, stock_minimo: Number.parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="precio_costo">Precio Costo</Label>
              <Input
                id="precio_costo"
                type="number"
                step="0.01"
                min="0"
                value={formData.precio_costo_promedio}
                onChange={(e) =>
                  setFormData({ ...formData, precio_costo_promedio: Number.parseFloat(e.target.value) || 0 })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="precio_venta">Precio Venta</Label>
              <Input
                id="precio_venta"
                type="number"
                step="0.01"
                min="0"
                value={formData.precio_venta_promedio}
                onChange={(e) =>
                  setFormData({ ...formData, precio_venta_promedio: Number.parseFloat(e.target.value) || 0 })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock_actual">Stock Actual</Label>
            <Input
              id="stock_actual"
              type="number"
              min="0"
              value={formData.stock_actual}
              onChange={(e) => setFormData({ ...formData, stock_actual: Number.parseInt(e.target.value) || 0 })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {producto ? "Guardar Cambios" : "Crear Producto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
