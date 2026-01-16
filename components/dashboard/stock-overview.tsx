"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { Loader2, Package } from "lucide-react"

interface StockData {
  name: string
  value: number
  color: string
}

export function StockOverview() {
  const [data, setData] = useState<StockData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = getSupabaseBrowserClient()
      const { data: productos } = await supabase
        .from("productos")
        .select("stock_actual, stock_minimo, stock_maximo")
        .eq("activo", true)

      if (productos) {
        const stockBajo = productos.filter((p) => p.stock_actual < p.stock_minimo).length
        const stockNormal = productos.filter(
          (p) => p.stock_actual >= p.stock_minimo && p.stock_actual <= p.stock_maximo,
        ).length
        const stockAlto = productos.filter((p) => p.stock_actual > p.stock_maximo).length

        setData([
          { name: "Stock Bajo", value: stockBajo, color: "oklch(0.55 0.22 25)" },
          { name: "Stock Normal", value: stockNormal, color: "oklch(0.6 0.18 145)" },
          { name: "Stock Alto", value: stockAlto, color: "oklch(0.75 0.15 75)" },
        ])
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const total = data.reduce((acc, item) => acc + item.value, 0)

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          Estado del Stock
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-[200px]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : total === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-3 rounded-full bg-muted mb-3">
              <Package className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No hay productos registrados</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
