"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { TrendingUp, Calendar } from "lucide-react"
import type { IPVRegistro } from "@/lib/types"

interface VentaWithProduct extends IPVRegistro {
  producto?: {
    nombre: string
    producto_id: string
  } | null
}

interface AnalisisChartsProps {
  ventas: VentaWithProduct[]
}

export function AnalisisCharts({ ventas }: AnalisisChartsProps) {
  const ventasPorDia = ventas.reduce((acc: Record<string, number>, v) => {
    const fecha = v.fecha.split("T")[0]
    acc[fecha] = (acc[fecha] || 0) + (v.cantidad_vendida || 0)
    return acc
  }, {})

  const lineData = Object.entries(ventasPorDia)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([fecha, cantidad]) => ({
      fecha: new Date(fecha).toLocaleDateString("es", { day: "2-digit", month: "short" }),
      cantidad,
    }))

  const ventasPorProducto = ventas.reduce((acc: Record<string, number>, v) => {
    const nombre = v.producto?.nombre || "Sin nombre"
    acc[nombre] = (acc[nombre] || 0) + (v.cantidad_vendida || 0)
    return acc
  }, {})

  const barData = Object.entries(ventasPorProducto)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([nombre, cantidad]) => ({
      nombre: nombre.length > 12 ? nombre.slice(0, 12) + "..." : nombre,
      cantidad,
    }))

  const totalVentas = ventas.reduce((acc, v) => acc + (v.cantidad_vendida || 0), 0)
  const totalIngresos = ventas.reduce((acc, v) => acc + (v.ingreso_generado || 0), 0)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">{totalVentas}</p>
                <p className="text-xs text-muted-foreground">Unidades vendidas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-success/10">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">
                  ${totalIngresos.toLocaleString("es", { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground">Ingresos totales</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-chart-3/10">
                <Calendar className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">{ventas.length}</p>
                <p className="text-xs text-muted-foreground">Registros de venta</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-chart-4/10">
                <TrendingUp className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">{Object.keys(ventasPorProducto).length}</p>
                <p className="text-xs text-muted-foreground">Productos vendidos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Ventas por Día (14 días)</CardTitle>
          </CardHeader>
          <CardContent>
            {lineData.length === 0 ? (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No hay datos disponibles
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="fecha" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cantidad"
                    stroke="oklch(0.55 0.18 250)"
                    strokeWidth={2}
                    dot={{ fill: "oklch(0.55 0.18 250)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Top Productos</CardTitle>
          </CardHeader>
          <CardContent>
            {barData.length === 0 ? (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No hay datos disponibles
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="nombre" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Bar dataKey="cantidad" fill="oklch(0.65 0.15 160)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
