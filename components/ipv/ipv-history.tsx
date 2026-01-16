import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { History, FileSpreadsheet, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import type { IPVSubida } from "@/lib/types"

interface IPVHistoryProps {
  subidas: IPVSubida[]
}

export function IPVHistory({ subidas }: IPVHistoryProps) {
  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case "completado":
        return <CheckCircle className="h-4 w-4 text-success" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-destructive" />
      default:
        return <Loader2 className="h-4 w-4 text-primary animate-spin" />
    }
  }

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case "completado":
        return (
          <Badge variant="outline" className="border-success text-success">
            Completado
          </Badge>
        )
      case "error":
        return <Badge variant="destructive">Error</Badge>
      default:
        return <Badge variant="secondary">Procesando</Badge>
    }
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          Historial de Subidas
        </CardTitle>
      </CardHeader>
      <CardContent>
        {subidas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-3 rounded-full bg-muted mb-3">
              <FileSpreadsheet className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No hay subidas recientes</p>
          </div>
        ) : (
          <div className="space-y-3">
            {subidas.map((subida) => (
              <div key={subida.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                {getStatusIcon(subida.estado)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{subida.nombre_archivo}</p>
                  <p className="text-xs text-muted-foreground">
                    {subida.registros_procesados} registros • {new Date(subida.created_at).toLocaleDateString("es")}
                  </p>
                </div>
                {getStatusBadge(subida.estado)}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
