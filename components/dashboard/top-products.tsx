"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Loader2, TrendingUp } from "lucide-react"

interface ProductoVentas {
  nombre: string
  ventas: number
}

export function TopProducts() {
  const [data, setData] = useState<ProductoVentas[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = getSupabaseBrowserClient()

      // Get sales from the last 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: ventas } = await supabase
        .from("ipv_registros")
        .select("nombre_producto, cantidad_vendida")
        .gte("fecha_venta", thirtyDaysAgo.toISOString())

      if (ventas && ventas.length > 0) {
        // Aggregate sales by product
        const ventasPorProducto: Record<string, number> = {}
        ventas.forEach((v) => {
          const nombre = v.nombre_producto || "Desconocido"
          ventasPorProducto[nombre] = (ventasPorProducto[nombre] || 0) + v.cantidad_vendida
        })

        // Sort and get top 10
        const sorted = Object.entries(ventasPorProducto)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([nombre, ventas]) => ({ nombre: nombre.slice(0, 15), ventas }))

        setData(sorted)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Productos Más Vendidos (30 días)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-3 rounded-full bg-muted mb-3">
              <TrendingUp className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No hay datos de ventas disponibles</p>
            <p className="text-xs text-muted-foreground mt-1">Sube un archivo IPV para ver estadísticas</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis type="category" dataKey="nombre" stroke="hsl(var(--muted-foreground))" fontSize={12} width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                }}
              />
              <Bar dataKey="ventas" fill="oklch(0.55 0.18 250)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
