"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card } from "@/components/ui/card"
import { ProductoDialog } from "./producto-dialog"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Search, MoreHorizontal, Pencil, Trash2, Package } from "lucide-react"
import type { Producto, Categoria } from "@/lib/types"

interface ProductosTableProps {
  productos: (Producto & { categoria?: Categoria })[]
  categorias: Categoria[]
}

export function ProductosTable({ productos, categorias }: ProductosTableProps) {
  const [search, setSearch] = useState("")
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const filteredProducts = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (p.producto_id && p.producto_id.toLowerCase().includes(search.toLowerCase())),
  )

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("productos").delete().eq("id", id)
    if (error) {
      toast.error("Error al eliminar el producto")
      return
    }
    toast.success("Producto eliminado")
    router.refresh()
  }

  const getStockStatus = (producto: Producto) => {
    if (producto.stock_actual < producto.stock_minimo) {
      return { label: "Bajo", variant: "destructive" as const }
    }
    return { label: "Normal", variant: "outline" as const }
  }

  return (
    <Card className="border-border/50">
      <div className="p-4 border-b border-border">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="p-3 rounded-full bg-muted mb-3">
            <Package className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            {search ? "No se encontraron productos" : "No hay productos registrados"}
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID Producto</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Precio Venta</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((producto) => {
              const status = getStockStatus(producto)
              return (
                <TableRow key={producto.id}>
                  <TableCell className="font-mono text-sm">{producto.producto_id || "-"}</TableCell>
                  <TableCell className="font-medium">{producto.nombre}</TableCell>
                  <TableCell>
                    {producto.categoria ? (
                      <Badge variant="outline">{producto.categoria.nombre}</Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {producto.stock_actual} {producto.unidad}
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell className="text-right">${(producto.precio_venta_promedio || 0).toFixed(2)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <ProductoDialog producto={producto} categorias={categorias}>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                        </ProductoDialog>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(producto.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </Card>
  )
}
