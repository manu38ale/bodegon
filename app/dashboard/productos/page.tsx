import { getSupabaseServerClient } from "@/lib/supabase/server"
import { ProductosTable } from "@/components/productos/productos-table"
import { ProductoDialog } from "@/components/productos/producto-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default async function ProductosPage() {
  const supabase = await getSupabaseServerClient()

  const [{ data: productos }, { data: categorias }] = await Promise.all([
    supabase.from("productos").select("*, categoria:categorias(id, nombre)").order("nombre"),
    supabase.from("categorias").select("*").order("nombre"),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Productos</h1>
          <p className="text-muted-foreground">Gestiona tu catálogo de productos</p>
        </div>
        <ProductoDialog categorias={categorias || []}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Producto
          </Button>
        </ProductoDialog>
      </div>

      <ProductosTable productos={productos || []} categorias={categorias || []} />
    </div>
  )
}
