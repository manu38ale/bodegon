import { getSupabaseServerClient } from "@/lib/supabase/server"
import { DashboardStats } from "@/components/dashboard/stats"
import { RecentAlerts } from "@/components/dashboard/recent-alerts"
import { TopProducts } from "@/components/dashboard/top-products"
import { StockOverview } from "@/components/dashboard/stock-overview"

export default async function DashboardPage() {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch dashboard data
  const [
    { count: totalProductos },
    { count: productosActivos },
    { data: productosStockBajo },
    { data: alertasPendientes },
    { data: ventasRecientes },
  ] = await Promise.all([
    supabase.from("productos").select("*", { count: "exact", head: true }),
    supabase.from("productos").select("*", { count: "exact", head: true }).eq("activo", true),
    supabase.from("productos").select("*"),
    supabase
      .from("alertas")
      .select("*, producto:productos(nombre, producto_id)")
      .eq("leida", false)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("ipv_registros")
      .select("*")
      .gte("fecha", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0])
      .order("fecha", { ascending: false }),
  ])

  // Calculate stats
  const stockBajoCount = productosStockBajo?.filter((p) => p.stock_actual < p.stock_minimo).length || 0

  const stats = {
    totalProductos: totalProductos || 0,
    productosActivos: productosActivos || 0,
    stockBajo: stockBajoCount,
    alertasPendientes: alertasPendientes?.length || 0,
    ventasSemana: ventasRecientes?.reduce((acc, v) => acc + (v.cantidad_vendida || 0), 0) || 0,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Bienvenido, {user?.user_metadata?.nombre || "Usuario"}</h1>
        <p className="text-muted-foreground">Resumen de tu inventario y actividad reciente</p>
      </div>

      <DashboardStats stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentAlerts alertas={alertasPendientes || []} />
        <StockOverview />
      </div>

      <TopProducts />
    </div>
  )
}
