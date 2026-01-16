import { Card, CardContent } from "@/components/ui/card"
import { Package, PackageCheck, AlertTriangle, Bell, TrendingUp } from "lucide-react"

interface StatsProps {
  stats: {
    totalProductos: number
    productosActivos: number
    stockBajo: number
    alertasPendientes: number
    ventasSemana: number
  }
}

export function DashboardStats({ stats }: StatsProps) {
  const items = [
    {
      label: "Total Productos",
      value: stats.totalProductos,
      icon: Package,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Productos Activos",
      value: stats.productosActivos,
      icon: PackageCheck,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Stock Bajo",
      value: stats.stockBajo,
      icon: AlertTriangle,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "Alertas Pendientes",
      value: stats.alertasPendientes,
      icon: Bell,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      label: "Ventas Semana",
      value: stats.ventasSemana,
      icon: TrendingUp,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label} className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-lg ${item.bgColor}`}>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
