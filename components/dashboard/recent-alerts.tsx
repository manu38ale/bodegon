import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, AlertTriangle, TrendingDown, Clock, ArrowRight } from "lucide-react"

interface Alerta {
  id: string
  tipo: string
  mensaje: string
  created_at: string
  producto?: {
    nombre: string
    producto_id: string
  } | null
}

interface RecentAlertsProps {
  alertas: Alerta[]
}

const tipoIcons: Record<string, typeof AlertTriangle> = {
  stock_bajo: TrendingDown,
  stock_alto: AlertTriangle,
  sin_movimiento: Clock,
}

const tipoBadgeVariant: Record<string, "destructive" | "secondary" | "outline"> = {
  stock_bajo: "destructive",
  stock_alto: "secondary",
  sin_movimiento: "outline",
}

export function RecentAlerts({ alertas }: RecentAlertsProps) {
  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Alertas Recientes
        </CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/alertas">
            Ver todas
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {alertas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-3 rounded-full bg-muted mb-3">
              <Bell className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No hay alertas pendientes</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alertas.map((alerta) => {
              const Icon = tipoIcons[alerta.tipo] || AlertTriangle
              return (
                <div
                  key={alerta.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="p-1.5 rounded-md bg-background">
                    <Icon className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-card-foreground truncate">
                      {alerta.producto?.nombre || "Producto"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{alerta.mensaje}</p>
                  </div>
                  <Badge variant={tipoBadgeVariant[alerta.tipo] || "secondary"} className="shrink-0">
                    {alerta.tipo.replace("_", " ")}
                  </Badge>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
