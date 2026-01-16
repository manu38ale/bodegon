"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useDropzone } from "react-dropzone"
import * as XLSX from "xlsx"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ExcelRow {
  fecha?: string | number
  producto_id?: string | number
  nombre_producto?: string
  unidad?: string
  categoria?: string
  stock_inicio_dia?: number
  entrada_almacen?: number
  cantidad_vendida?: number
  cuenta_casa?: number
  merma?: number
  stock_final_dia?: number
  precio_venta_unitario?: string | number
  precio_costo_unitario?: string | number
  ingreso_generado?: string | number
  ganancia_estimada?: string | number
  observaciones?: string
}

// Helper to parse currency strings like "$900.00" or "$5,400.00"
function parseCurrency(value: string | number | undefined): number {
  if (value === undefined || value === null || value === "") return 0
  if (typeof value === "number") return value
  // Remove $ and commas, then parse
  const cleaned = value.replace(/[$,]/g, "").trim()
  return Number.parseFloat(cleaned) || 0
}

// Helper to parse Excel date
function parseExcelDate(value: string | number | undefined): string {
  if (!value) return new Date().toISOString().split("T")[0]

  if (typeof value === "number") {
    // Excel serial date
    const excelDate = XLSX.SSF.parse_date_code(value)
    return `${excelDate.y}-${String(excelDate.m).padStart(2, "0")}-${String(excelDate.d).padStart(2, "0")}`
  }

  // Handle string dates like "16-Jan-26"
  if (typeof value === "string") {
    const date = new Date(value)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0]
    }
    // Try parsing "DD-MMM-YY" format
    const parts = value.match(/(\d+)-(\w+)-(\d+)/)
    if (parts) {
      const months: Record<string, string> = {
        jan: "01",
        feb: "02",
        mar: "03",
        apr: "04",
        may: "05",
        jun: "06",
        jul: "07",
        aug: "08",
        sep: "09",
        oct: "10",
        nov: "11",
        dec: "12",
      }
      const day = parts[1].padStart(2, "0")
      const month = months[parts[2].toLowerCase()] || "01"
      const year = parts[3].length === 2 ? `20${parts[3]}` : parts[3]
      return `${year}-${month}-${day}`
    }
  }

  return new Date().toISOString().split("T")[0]
}

export function IPVUploader() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<{ success: number; errors: number } | null>(null)
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const processExcel = async (file: File) => {
    setUploading(true)
    setProgress(10)
    setResult(null)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: "array" })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const data: ExcelRow[] = XLSX.utils.sheet_to_json(worksheet)

      setProgress(30)

      const validRows = data.filter((row) => {
        const productoId = row.producto_id
        const nombreProducto = row.nombre_producto
        // Skip rows without producto_id or nombre_producto, or "Total" rows
        if (!productoId && !nombreProducto) return false
        if (nombreProducto?.toLowerCase() === "total") return false
        return true
      })

      console.log("[v0] Valid rows to process:", validRows.length)

      if (validRows.length === 0) {
        toast.error("No se encontraron registros válidos en el archivo")
        setResult({ success: 0, errors: 1 })
        setUploading(false)
        return
      }

      // Get or create the date from the first valid row
      const fechaSubida = parseExcelDate(validRows[0]?.fecha)

      // Calculate totals from valid rows
      let totalIngresos = 0
      let totalGanancias = 0

      for (const row of validRows) {
        totalIngresos += parseCurrency(row.ingreso_generado)
        totalGanancias += parseCurrency(row.ganancia_estimada)
      }

      const { data: subida, error: subidaError } = await supabase
        .from("ipv_subidas")
        .insert({
          nombre_archivo: file.name,
          fecha: fechaSubida,
          total_productos: validRows.length,
          total_ingresos: totalIngresos,
          total_ganancias: totalGanancias,
          alertas_generadas: 0,
        })
        .select()
        .single()

      if (subidaError) {
        console.log("[v0] Error creating subida:", subidaError)
        throw new Error(`Error al crear registro de subida: ${subidaError.message}`)
      }

      if (!subida) {
        throw new Error("No se pudo crear el registro de subida")
      }

      console.log("[v0] Subida created:", subida.id)
      setProgress(50)

      let successCount = 0
      let errorCount = 0

      // Process each valid row
      for (let i = 0; i < validRows.length; i++) {
        const row = validRows[i]

        const fecha = parseExcelDate(row.fecha)

        let productoUuid: string | null = null

        if (row.producto_id || row.nombre_producto) {
          // Try to find existing product
          const { data: existingProduct } = await supabase
            .from("productos")
            .select("id")
            .eq("producto_id", String(row.producto_id || ""))
            .single()

          if (existingProduct) {
            productoUuid = existingProduct.id
          } else if (row.nombre_producto) {
            // Create new product
            const { data: newProduct, error: productError } = await supabase
              .from("productos")
              .insert({
                producto_id: String(row.producto_id || ""),
                nombre: row.nombre_producto,
                unidad: row.unidad || "unidad",
                stock_actual: row.stock_final_dia || 0,
                stock_minimo: 5,
                precio_venta_promedio: parseCurrency(row.precio_venta_unitario),
                precio_costo_promedio: parseCurrency(row.precio_costo_unitario),
                activo: true,
              })
              .select("id")
              .single()

            if (!productError && newProduct) {
              productoUuid = newProduct.id
              console.log("[v0] Created new product:", row.nombre_producto)
            }
          }
        }

        const { error } = await supabase.from("ipv_registros").insert({
          fecha,
          producto_id: productoUuid,
          stock_inicio_dia: Number(row.stock_inicio_dia) || 0,
          entrada_almacen: Number(row.entrada_almacen) || 0,
          cantidad_vendida: Number(row.cantidad_vendida) || 0,
          cantidad_vendida_excel: Number(row.cantidad_vendida) || 0,
          cuenta_casa: Number(row.cuenta_casa) || 0,
          merma: Number(row.merma) || 0,
          stock_final_dia: Number(row.stock_final_dia) || 0,
          precio_venta_unitario: parseCurrency(row.precio_venta_unitario),
          precio_costo_unitario: parseCurrency(row.precio_costo_unitario),
          ingreso_generado: parseCurrency(row.ingreso_generado),
          ganancia_estimada: parseCurrency(row.ganancia_estimada),
          diferencia_detectada: false,
          observaciones: row.observaciones || null,
        })

        if (error) {
          console.log("[v0] Error inserting record:", error)
          errorCount++
        } else {
          successCount++
        }

        setProgress(50 + Math.floor((i / validRows.length) * 40))
      }

      // Update upload record with actual counts
      await supabase
        .from("ipv_subidas")
        .update({
          total_productos: successCount,
        })
        .eq("id", subida.id)

      setProgress(100)
      setResult({ success: successCount, errors: errorCount })
      toast.success(`Archivo procesado: ${successCount} registros importados`)
      router.refresh()
    } catch (error) {
      console.error("Error processing file:", error)
      toast.error(error instanceof Error ? error.message : "Error al procesar el archivo")
      setResult({ success: 0, errors: 1 })
    } finally {
      setUploading(false)
    }
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      processExcel(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
    disabled: uploading,
  })

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-primary" />
          Cargar Archivo Excel IPV
        </CardTitle>
        <CardDescription>
          Arrastra un archivo Excel con columnas: fecha, producto_id, nombre_producto, cantidad_vendida,
          precio_venta_unitario, etc.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          {...getRootProps()}
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
            isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50",
            uploading && "pointer-events-none opacity-60",
          )}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <div className="space-y-4">
              <Loader2 className="h-10 w-10 mx-auto text-primary animate-spin" />
              <div className="space-y-2">
                <p className="text-sm font-medium">Procesando archivo...</p>
                <Progress value={progress} className="max-w-xs mx-auto" />
              </div>
            </div>
          ) : result ? (
            <div className="space-y-3">
              {result.success > 0 ? (
                <CheckCircle className="h-10 w-10 mx-auto text-success" />
              ) : (
                <AlertCircle className="h-10 w-10 mx-auto text-destructive" />
              )}
              <div>
                <p className="text-sm font-medium">{result.success} registros importados</p>
                {result.errors > 0 && (
                  <p className="text-xs text-muted-foreground">{result.errors} registros con errores</p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setResult(null)
                  setProgress(0)
                }}
              >
                Cargar otro archivo
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Upload className="h-10 w-10 mx-auto text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">
                  {isDragActive ? "Suelta el archivo aquí" : "Arrastra un archivo Excel IPV"}
                </p>
                <p className="text-xs text-muted-foreground">o haz clic para seleccionar (.xlsx, .xls)</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
