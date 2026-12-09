/**
 * Utilidades compartidas por las configuraciones de impresión de etiquetas.
 *
 * Cada empresa tiene su propio archivo de configuración (colmena.js,
 * gyjFerreterias.js y almasa.js). Este módulo solo normaliza las medidas para
 * que la vista previa y el CSS de impresión usen exactamente los mismos
 * valores.
 */

/** Redondea milímetros para evitar valores como 55.00000000000001. */
export function redondearMm(valor) {
  return Number(valor.toFixed(2));
}

/** Normaliza el nombre de una empresa para buscarla sin distinguir mayúsculas. */
export function normalizarEmpresa(valor) {
  return String(valor ?? "").trim().toLowerCase();
}

/**
 * Construye una configuración inmutable a partir de las medidas físicas.
 *
 * `anchoEtiquetaMm` y `altoEtiquetaMm` son las medidas del diseño; para las
 * etiquetas que se escalan dentro de la hoja se conservan las medidas reales y
 * se calcula el tamaño impreso con `escala`. En el caso del rollo continuo de
 * Almasa, `papelAltoMm` es el largo máximo configurado en el controlador
 * (3276 mm), mientras que la etiqueta ocupa solo el alto necesario para su
 * contenido.
 */
export function crearConfiguracionEtiqueta({
  empresa,
  companyCode,
  variante = "horizontal",
  anchoEtiquetaMm,
  altoEtiquetaMm,
  papelAnchoMm = anchoEtiquetaMm,
  papelAltoMm = altoEtiquetaMm,
  margenSuperiorMm = 0,
  margenDerechoMm = 0,
  margenInferiorMm = 0,
  margenIzquierdoMm = 0,
  escala = 1,
  impresora,
  papel,
  columnas = 0,
  esRolloContinuo = false,
  descripcion = "",
}) {
  return Object.freeze({
    empresa,
    companyCode,
    variante,
    anchoEtiquetaMm,
    altoEtiquetaMm,
    papelAnchoMm,
    papelAltoMm,
    margenSuperiorMm,
    margenDerechoMm,
    margenInferiorMm,
    margenIzquierdoMm,
    anchoUtilMm: redondearMm(
      papelAnchoMm - margenIzquierdoMm - margenDerechoMm,
    ),
    altoUtilMm: redondearMm(
      papelAltoMm - margenSuperiorMm - margenInferiorMm,
    ),
    escala,
    anchoImpresoMm: redondearMm(anchoEtiquetaMm * escala),
    altoImpresoMm: redondearMm(altoEtiquetaMm * escala),
    impresora,
    papel,
    columnas,
    esRolloContinuo,
    descripcion,
  });
}
