import { getSupabaseServerClient } from "@/lib/supabase/server"
import { AlertasList } from "@/components/alertas/alertas-list"

export default async function AlertasPage() {
  const supabase = await getSupabaseServerClient()

  const { data: alertas } = await supabase
    .from("alertas")
    .select("*, producto:productos(id, nombre, producto_id, stock_actual, stock_minimo)")
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Alertas</h1>
        <p className="text-muted-foreground">Gestiona las alertas de inventario y stock</p>
      </div>

      <AlertasList alertas={alertas || []} />
    </div>
  )
}
