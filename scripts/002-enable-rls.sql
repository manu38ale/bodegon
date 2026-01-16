-- Habilitar Row Level Security en todas las tablas
ALTER TABLE configuracion ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE ipv_registros ENABLE ROW LEVEL SECURITY;
ALTER TABLE ipv_subidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE alertas ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_almacen ENABLE ROW LEVEL SECURITY;

-- Políticas para usuarios autenticados (acceso completo a todas las tablas)
-- Configuración
CREATE POLICY "Usuarios autenticados pueden ver configuracion" ON configuracion
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar configuracion" ON configuracion
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar configuracion" ON configuracion
  FOR UPDATE TO authenticated USING (true);

-- Categorías
CREATE POLICY "Usuarios autenticados pueden ver categorias" ON categorias
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar categorias" ON categorias
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar categorias" ON categorias
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden eliminar categorias" ON categorias
  FOR DELETE TO authenticated USING (true);

-- Productos
CREATE POLICY "Usuarios autenticados pueden ver productos" ON productos
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar productos" ON productos
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar productos" ON productos
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden eliminar productos" ON productos
  FOR DELETE TO authenticated USING (true);

-- IPV Registros
CREATE POLICY "Usuarios autenticados pueden ver ipv_registros" ON ipv_registros
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar ipv_registros" ON ipv_registros
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar ipv_registros" ON ipv_registros
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden eliminar ipv_registros" ON ipv_registros
  FOR DELETE TO authenticated USING (true);

-- IPV Subidas
CREATE POLICY "Usuarios autenticados pueden ver ipv_subidas" ON ipv_subidas
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar ipv_subidas" ON ipv_subidas
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar ipv_subidas" ON ipv_subidas
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden eliminar ipv_subidas" ON ipv_subidas
  FOR DELETE TO authenticated USING (true);

-- Alertas
CREATE POLICY "Usuarios autenticados pueden ver alertas" ON alertas
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar alertas" ON alertas
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar alertas" ON alertas
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden eliminar alertas" ON alertas
  FOR DELETE TO authenticated USING (true);

-- Movimientos Almacén
CREATE POLICY "Usuarios autenticados pueden ver movimientos_almacen" ON movimientos_almacen
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden insertar movimientos_almacen" ON movimientos_almacen
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuarios autenticados pueden actualizar movimientos_almacen" ON movimientos_almacen
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuarios autenticados pueden eliminar movimientos_almacen" ON movimientos_almacen
  FOR DELETE TO authenticated USING (true);
