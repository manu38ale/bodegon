import { getSupabaseServerClient } from "@/lib/supabase/server"
import { MovimientosTable } from "@/components/almacen/movimientos-table"
import { NuevoMovimiento } from "@/components/almacen/nuevo-movimiento"

export default async function AlmacenPage() {
  const supabase = await getSupabaseServerClient()

  const [{ data: movimientos }, { data: productos }] = await Promise.all([
    supabase
      .from("movimientos_almacen")
      .select("*, producto:productos(id, nombre, producto_id)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("productos").select("id, producto_id, nombre, stock_actual").eq("activo", true).order("nombre"),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Almacén</h1>
          <p className="text-muted-foreground">Registra entradas, salidas y ajustes de inventario</p>
        </div>
        <NuevoMovimiento productos={productos || []} />
      </div>

      <MovimientosTable movimientos={movimientos || []} />
    </div>
  )
}
