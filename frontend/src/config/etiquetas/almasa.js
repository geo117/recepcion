import { crearConfiguracionEtiqueta } from "./comun";

/**
 * Almasa (company 3) imprime en una Citizen CT-S310II de rollo continuo.
 *
 * La etiqueta física del controlador es de 3.14 × 6 in (80 × 152,4 mm). Para
 * que el sticker quede horizontal, el diseño se crea en 144 × 72 mm y se
 * imprime girado 90° sobre la tira. Al cortar y girar la etiqueta, la
 * información queda en formato horizontal. El bloque rotado mide 72 × 144 mm
 * y se centra con 4 mm a los lados y 4,2 mm arriba/abajo.
 */
export const ETIQUETA_ALMASA = crearConfiguracionEtiqueta({
  empresa: "Almasa",
  companyCode: 3,
  variante: "horizontal-paisaje",
  anchoEtiquetaMm: 144,
  altoEtiquetaMm: 72,
  papelAnchoMm: 80,
  papelAltoMm: 152.4,
  margenSuperiorMm: 0,
  margenDerechoMm: 0,
  margenInferiorMm: 0,
  margenIzquierdoMm: 0,
  posicionXMm: 4,
  posicionYMm: 4.2,
  escala: 1,
  rotacionGrados: -90,
  impresora: "Citizen CT-S310II",
  papel: "Receipt length 80 × 3276 mm 48c",
  columnas: 48,
  esRolloContinuo: true,
  mostrarSalida: true,
  descripcion:
    "Etiqueta horizontal de 144 × 72 mm impresa girada 90° sobre la tira de 80 × 152,4 mm (6 in), perfil Receipt length 80 × 3276 mm 48c.",
});
