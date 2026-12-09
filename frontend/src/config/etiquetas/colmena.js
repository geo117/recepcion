import { crearConfiguracionEtiqueta } from "./comun";

/**
 * Colmena (company 4) conserva la configuración que ya estaba verificada:
 * etiqueta horizontal de 150 × 100 mm (6" × 4") en la 4BARCODE 4B-2054L,
 * márgenes de 10 mm arriba, 0 mm a la derecha, 10 mm abajo y 10 mm a la
 * izquierda, con escala del 55 % para que quepa en una sola hoja.
 */
export const ETIQUETA_COLMENA = crearConfiguracionEtiqueta({
  empresa: "Colmena",
  companyCode: 4,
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
