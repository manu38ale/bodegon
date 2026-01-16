import { getSupabaseServerClient } from "@/lib/supabase/server"
import { IPVUploader } from "@/components/ipv/ipv-uploader"
import { IPVHistory } from "@/components/ipv/ipv-history"

export default async function IPVPage() {
  const supabase = await getSupabaseServerClient()

  const { data: subidas } = await supabase
    .from("ipv_subidas")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Subir IPV</h1>
        <p className="text-muted-foreground">Carga archivos Excel con datos de ventas IPV para análisis automático</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <IPVUploader />
        <IPVHistory subidas={subidas || []} />
      </div>
    </div>
  )
}
