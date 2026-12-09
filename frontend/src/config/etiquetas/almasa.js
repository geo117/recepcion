import { crearConfiguracionEtiqueta } from "./comun";

/**
 * Almasa (company 3) imprime en una Citizen CT-S310II de rollo continuo.
 *
 * El controlador de la impresora define el papel como «Receipt length
 * 80 × 3276 mm 48c»: 80 mm de ancho, 3276 mm de largo máximo y 48 columnas.
 * El área imprimible real de la tira es de 72 mm (4 mm de margen a cada lado).
 * La etiqueta se ajusta a esa área y a un largo de 10 cm (100 mm), con la
 * información en horizontal: encabezado y QR arriba, nombre a todo el ancho,
 * foto y QR en la franja central y los datos en dos columnas al final.
 */
export const ETIQUETA_ALMASA = crearConfiguracionEtiqueta({
  empresa: "Almasa",
  companyCode: 3,
  variante: "horizontal-compacto",
  anchoEtiquetaMm: 72,
  altoEtiquetaMm: 100,
  papelAnchoMm: 80,
  papelAltoMm: 100,
  margenSuperiorMm: 0,
  margenDerechoMm: 4,
  margenInferiorMm: 0,
  margenIzquierdoMm: 4,
  escala: 1,
  impresora: "Citizen CT-S310II",
  papel: "Receipt length 80 × 3276 mm 48c",
  columnas: 48,
  esRolloContinuo: true,
  descripcion:
    "Etiqueta horizontal de 72 × 100 mm (10 cm) sobre tira de 80 mm, perfil Receipt length 80 × 3276 mm 48c.",
});
