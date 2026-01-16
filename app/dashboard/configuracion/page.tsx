import { getSupabaseServerClient } from "@/lib/supabase/server"
import { ConfiguracionForm } from "@/components/configuracion/configuracion-form"
import { CategoriasManager } from "@/components/configuracion/categorias-manager"

export default async function ConfiguracionPage() {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [{ data: configRows }, { data: categorias }] = await Promise.all([
    supabase.from("configuracion").select("*"),
    supabase.from("categorias").select("*").order("nombre"),
  ])

  // Convert array of key-value pairs to object
  const configuracion =
    configRows?.reduce(
      (acc, row) => {
        acc[row.clave] = row.valor
        return acc
      },
      {} as Record<string, string>,
    ) || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configuración</h1>
        <p className="text-muted-foreground">Personaliza tu sistema de inventario</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ConfiguracionForm configuracion={configuracion} userEmail={user?.email || ""} />
        <CategoriasManager categorias={categorias || []} />
      </div>
    </div>
  )
}
