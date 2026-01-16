import { getSupabaseServerClient } from "@/lib/supabase/server"
import { AnalisisCharts } from "@/components/analisis/analisis-charts"
import { VentasTable } from "@/components/analisis/ventas-table"

export default async function AnalisisPage() {
  const supabase = await getSupabaseServerClient()

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  // Also join with productos to get product names
  const { data: ventas } = await supabase
    .from("ipv_registros")
    .select("*, producto:productos(nombre, producto_id)")
    .gte("fecha", thirtyDaysAgo.toISOString().split("T")[0])
    .order("fecha", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Análisis de Ventas</h1>
        <p className="text-muted-foreground">Visualiza tendencias y estadísticas de tus ventas IPV</p>
      </div>

      <AnalisisCharts ventas={ventas || []} />
      <VentasTable ventas={ventas || []} />
    </div>
  )
}
