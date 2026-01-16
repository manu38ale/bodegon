import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Warehouse, ArrowUpCircle, ArrowDownCircle, RefreshCw } from "lucide-react"
import type { MovimientoAlmacen, Producto } from "@/lib/types"

interface MovimientosTableProps {
  movimientos: (MovimientoAlmacen & { producto?: Producto })[]
}

const tipoConfig: Record<
  string,
  { icon: typeof ArrowUpCircle; label: string; variant: "default" | "secondary" | "outline" }
> = {
  entrada: { icon: ArrowUpCircle, label: "Entrada", variant: "default" },
  salida: { icon: ArrowDownCircle, label: "Salida", variant: "secondary" },
  ajuste: { icon: RefreshCw, label: "Ajuste", variant: "outline" },
}

export function MovimientosTable({ movimientos }: MovimientosTableProps) {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Warehouse className="h-5 w-5 text-primary" />
          Historial de Movimientos
        </CardTitle>
      </CardHeader>
      <CardContent>
        {movimientos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-3 rounded-full bg-muted mb-3">
              <Warehouse className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No hay movimientos registrados</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead className="text-right">Cantidad</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Referencia</TableHead>
                <TableHead>Fecha</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movimientos.map((mov) => {
                const config = tipoConfig[mov.tipo] || tipoConfig.ajuste
                const Icon = config.icon
                return (
                  <TableRow key={mov.id}>
                    <TableCell>
                      <Badge variant={config.variant} className="gap-1">
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{mov.producto?.nombre || "Producto"}</TableCell>
                    <TableCell className="text-right font-mono">
                      {mov.tipo === "salida" ? "-" : "+"}
                      {mov.cantidad}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{mov.motivo || "-"}</TableCell>
                    <TableCell className="font-mono text-sm">{mov.referencia || "-"}</TableCell>
                    <TableCell>{new Date(mov.created_at).toLocaleString("es")}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
