export interface Producto {
  id: string
  producto_id: string // Changed from codigo
  nombre: string
  unidad: string
  categoria_id: string | null
  precio_costo_promedio: number
  precio_venta_promedio: number
  stock_actual: number
  stock_minimo: number
  inversion_total: number
  ingresos_totales: number
  recupero_inversion: boolean
  activo: boolean
  created_at: string
  updated_at: string
  categoria?: Categoria
}

export interface Categoria {
  id: string
  nombre: string
  descripcion: string | null
  created_at: string
  updated_at: string
}

export interface IPVRegistro {
  id: string
  fecha: string
  producto_id: string | null
  stock_inicio_dia: number
  entrada_almacen: number
  cantidad_vendida: number
  cantidad_vendida_excel: number
  cuenta_casa: number
  merma: number
  stock_final_dia: number
  precio_venta_unitario: number
  precio_costo_unitario: number
  ingreso_generado: number
  ganancia_estimada: number
  diferencia_detectada: boolean
  observaciones: string | null
  created_at: string
  producto?: Producto
}

export interface IPVSubida {
  id: string
  fecha: string
  nombre_archivo: string
  total_productos: number
  total_ingresos: number
  total_ganancias: number
  alertas_generadas: number
  subido_por: string | null
  created_at: string
}

export interface Alerta {
  id: string
  producto_id: string
  tipo: string
  mensaje: string
  detalles: Record<string, unknown> | null
  fecha_alerta: string
  leida: boolean
  resuelta: boolean
  created_at: string
  producto?: Producto
}

export interface MovimientoAlmacen {
  id: string
  producto_id: string
  tipo: string
  cantidad: number
  stock_anterior: number
  stock_posterior: number
  motivo: string | null
  referencia: string | null
  fecha: string
  created_at: string
  producto?: Producto
}

export interface Configuracion {
  id: string
  clave: string
  valor: string
  descripcion: string | null
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  totalProductos: number
  productosActivos: number
  stockBajo: number
  alertasPendientes: number
  ventasSemana: number
}
