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
 * `anchoEtiquetaMm` y `altoEtiquetaMm` son las medidas del diseño; `escala`
 * permite reducirla dentro de la hoja. Cuando `rotacionGrados` es 90 o -90, el
 * diseño se imprime girado y las medidas del contenedor se intercambian para
 * que la etiqueta quede horizontal al cortarla. `posicionXMm` y `posicionYMm`
 * ubican el bloque dentro del papel físico.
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
  posicionXMm = 0,
  posicionYMm = 0,
  escala = 1,
  rotacionGrados = 0,
  impresora,
  papel,
  columnas = 0,
  esRolloContinuo = false,
  mostrarSalida = false,
  descripcion = "",
}) {
  const rotada = Math.abs(rotacionGrados) % 180 === 90;
  const anchoImpresoMm = rotada
    ? altoEtiquetaMm * escala
    : anchoEtiquetaMm * escala;
  const altoImpresoMm = rotada
    ? anchoEtiquetaMm * escala
    : altoEtiquetaMm * escala;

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
    posicionXMm,
    posicionYMm,
    anchoUtilMm: redondearMm(
      papelAnchoMm - margenIzquierdoMm - margenDerechoMm,
    ),
    altoUtilMm: redondearMm(
      papelAltoMm - margenSuperiorMm - margenInferiorMm,
    ),
    escala,
    rotacionGrados,
    anchoImpresoMm: redondearMm(anchoImpresoMm),
    altoImpresoMm: redondearMm(altoImpresoMm),
    impresora,
    papel,
    columnas,
    esRolloContinuo,
    mostrarSalida,
    descripcion,
  });
}
