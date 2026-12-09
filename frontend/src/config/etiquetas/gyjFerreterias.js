import { crearConfiguracionEtiqueta } from "./comun";

/**
 * GYJ Ferreterías (company 2) usa el mismo formato horizontal de 150 × 100 mm
 * que la configuración anterior. Se deja en un archivo independiente para
 * poder ajustar su impresora o sus márgenes sin afectar a las otras empresas.
 */
export const ETIQUETA_GYJ = crearConfiguracionEtiqueta({
  empresa: "GYJ Ferreterías",
  companyCode: 2,
  variante: "horizontal",
  anchoEtiquetaMm: 150,
  altoEtiquetaMm: 100,
  margenSuperiorMm: 10,
  margenDerechoMm: 0,
  margenInferiorMm: 10,
  margenIzquierdoMm: 10,
  escala: 0.55,
  impresora: "4BARCODE 4B-2054L",
  papel: '4 × 6" (150 × 100 mm), horizontal',
  descripcion:
    "Rollo térmico horizontal de 150 × 100 mm (6 × 4 pulgadas) en la 4BARCODE 4B-2054L.",
});
