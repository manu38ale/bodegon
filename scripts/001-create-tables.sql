-- Tabla de configuración del sistema
CREATE TABLE IF NOT EXISTS configuracion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clave TEXT UNIQUE NOT NULL,
  valor TEXT NOT NULL,
  descripcion TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de categorías de productos
CREATE TABLE IF NOT EXISTS categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT UNIQUE NOT NULL,
  descripcion TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id TEXT UNIQUE NOT NULL, -- ID externo del producto (del Excel)
  nombre TEXT NOT NULL,
  unidad TEXT NOT NULL DEFAULT 'unidad',
  categoria_id UUID REFERENCES categorias(id),
  precio_costo_promedio DECIMAL(10, 2) DEFAULT 0,
  precio_venta_promedio DECIMAL(10, 2) DEFAULT 0,
  stock_actual DECIMAL(10, 2) DEFAULT 0,
  stock_minimo DECIMAL(10, 2) DEFAULT 5,
  inversion_total DECIMAL(10, 2) DEFAULT 0,
  ingresos_totales DECIMAL(10, 2) DEFAULT 0,
  recupero_inversion BOOLEAN DEFAULT FALSE,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de registros IPV (Inventario Por Venta diario)
CREATE TABLE IF NOT EXISTS ipv_registros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL,
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  stock_inicio_dia DECIMAL(10, 2) NOT NULL DEFAULT 0,
  entrada_almacen DECIMAL(10, 2) NOT NULL DEFAULT 0,
  stock_final_dia DECIMAL(10, 2) NOT NULL DEFAULT 0,
  cuenta_casa DECIMAL(10, 2) NOT NULL DEFAULT 0,
  merma DECIMAL(10, 2) NOT NULL DEFAULT 0,
  cantidad_vendida DECIMAL(10, 2) NOT NULL DEFAULT 0, -- Calculado en backend
  cantidad_vendida_excel DECIMAL(10, 2), -- Valor del Excel para comparación
  precio_venta_unitario DECIMAL(10, 2) NOT NULL DEFAULT 0,
  precio_costo_unitario DECIMAL(10, 2) NOT NULL DEFAULT 0,
  ingreso_generado DECIMAL(10, 2) NOT NULL DEFAULT 0, -- Calculado en backend
  ganancia_estimada DECIMAL(10, 2) NOT NULL DEFAULT 0, -- Calculado en backend
  observaciones TEXT,
  diferencia_detectada BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(fecha, producto_id)
);

-- Tabla de subidas de IPV (para tracking de archivos subidos)
CREATE TABLE IF NOT EXISTS ipv_subidas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL UNIQUE,
  nombre_archivo TEXT,
  total_productos INTEGER DEFAULT 0,
  total_ingresos DECIMAL(10, 2) DEFAULT 0,
  total_ganancias DECIMAL(10, 2) DEFAULT 0,
  alertas_generadas INTEGER DEFAULT 0,
  subido_por UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de alertas del sistema
CREATE TABLE IF NOT EXISTS alertas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo TEXT NOT NULL, -- 'stock_bajo', 'stock_negativo', 'venta_bajo_costo', 'merma_alta', 'diferencia_excel', 'recuperacion_inversion'
  producto_id UUID REFERENCES productos(id) ON DELETE CASCADE,
  mensaje TEXT NOT NULL,
  detalles JSONB,
  fecha_alerta DATE NOT NULL DEFAULT CURRENT_DATE,
  leida BOOLEAN DEFAULT FALSE,
  resuelta BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de movimientos de almacén
CREATE TABLE IF NOT EXISTS movimientos_almacen (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL, -- 'entrada', 'salida', 'ajuste'
  cantidad DECIMAL(10, 2) NOT NULL,
  motivo TEXT,
  referencia TEXT, -- IPV ID o motivo manual
  stock_anterior DECIMAL(10, 2) NOT NULL,
  stock_posterior DECIMAL(10, 2) NOT NULL,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar configuración inicial
INSERT INTO configuracion (clave, valor, descripcion) VALUES
  ('umbral_stock_bajo', '5', 'Cantidad mínima antes de alertar stock bajo'),
  ('umbral_merma_alta', '10', 'Porcentaje de merma considerado alto'),
  ('zona_horaria', 'America/Havana', 'Zona horaria del sistema'),
  ('moneda', 'CUP', 'Moneda del sistema')
ON CONFLICT (clave) DO NOTHING;

-- Insertar categorías iniciales
INSERT INTO categorias (nombre, descripcion) VALUES
  ('Bebidas', 'Bebidas alcohólicas y no alcohólicas'),
  ('Alimentos', 'Productos alimenticios'),
  ('Otros', 'Productos varios')
ON CONFLICT (nombre) DO NOTHING;

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_ipv_registros_fecha ON ipv_registros(fecha);
CREATE INDEX IF NOT EXISTS idx_ipv_registros_producto ON ipv_registros(producto_id);
CREATE INDEX IF NOT EXISTS idx_alertas_tipo ON alertas(tipo);
CREATE INDEX IF NOT EXISTS idx_alertas_fecha ON alertas(fecha_alerta);
CREATE INDEX IF NOT EXISTS idx_alertas_no_leidas ON alertas(leida) WHERE leida = FALSE;
CREATE INDEX IF NOT EXISTS idx_productos_activo ON productos(activo);
CREATE INDEX IF NOT EXISTS idx_movimientos_producto ON movimientos_almacen(producto_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha ON movimientos_almacen(fecha);
