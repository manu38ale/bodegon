"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Search, FileText } from "lucide-react"
import type { IPVRegistro } from "@/lib/types"

interface VentaWithProduct extends IPVRegistro {
  producto?: {
    nombre: string
    producto_id: string
  } | null
}

interface VentasTableProps {
  ventas: VentaWithProduct[]
}

export function VentasTable({ ventas }: VentasTableProps) {
  const [search, setSearch] = useState("")

  const filteredVentas = ventas.filter((v) => {
    const nombreProducto = v.producto?.nombre || ""
    const productoId = v.producto?.producto_id || ""
    return (
      nombreProducto.toLowerCase().includes(search.toLowerCase()) ||
      productoId.toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Registros de Ventas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar producto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredVentas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-3 rounded-full bg-muted mb-3">
              <FileText className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              {search ? "No se encontraron registros" : "No hay registros de ventas"}
            </p>
          </div>
        ) : (
          <div className="max-h-[400px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-right">Vendido</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                  <TableHead className="text-right">Ingreso</TableHead>
                  <TableHead className="text-right">Ganancia</TableHead>
                  <TableHead>Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVentas.slice(0, 50).map((venta) => (
                  <TableRow key={venta.id}>
                    <TableCell className="font-mono text-sm">{venta.producto?.producto_id || "-"}</TableCell>
                    <TableCell className="font-medium">{venta.producto?.nombre || "Sin producto"}</TableCell>
                    <TableCell className="text-right">{venta.cantidad_vendida}</TableCell>
                    <TableCell className="text-right">${(venta.precio_venta_unitario || 0).toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${(venta.ingreso_generado || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right text-success">
                      ${(venta.ganancia_estimada || 0).toFixed(2)}
                    </TableCell>
                    <TableCell>{new Date(venta.fecha).toLocaleDateString("es")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
