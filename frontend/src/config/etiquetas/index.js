import { normalizarEmpresa } from "./comun";
import { ETIQUETA_ALMASA } from "./almasa";
import { ETIQUETA_COLMENA } from "./colmena";
import { ETIQUETA_GYJ } from "./gyjFerreterias";

/**
 * Configuraciones disponibles, en el orden en que se muestran en el selector
 * del rol administrador.
 */
export const ETIQUETAS = [ETIQUETA_GYJ, ETIQUETA_COLMENA, ETIQUETA_ALMASA];

/** Configuración de respaldo si un visitante no trae empresa reconocible. */
export const ETIQUETA_POR_DEFECTO = ETIQUETA_GYJ;

const POR_CODIGO = new Map(
  ETIQUETAS.map((configuracion) => [
    configuracion.companyCode,
    configuracion,
  ]),
);

const POR_NOMBRE = new Map(
  ETIQUETAS.map((configuracion) => [
    normalizarEmpresa(configuracion.empresa),
    configuracion,
  ]),
);

/**
 * Alias por si el nombre llega sin tildes o con el nombre comercial completo
 * (por ejemplo desde `companyNombre` o desde el usuario de sesión).
 */
const ALIAS = new Map([
  ["gyj", ETIQUETA_GYJ],
  ["gyj ferreterias", ETIQUETA_GYJ],
  ["almasa soluciones constructivas", ETIQUETA_ALMASA],
  ["colmena acero en evolucion", ETIQUETA_COLMENA],
]);

/**
 * Busca la configuración de impresión por código de compañía (2, 3 o 4) o
 * por nombre de empresa. Devuelve `null` cuando no hay coincidencia.
 */
export function configuracionEtiqueta(valor) {
  if (valor === null || valor === undefined || valor === "") return null;

  const porCodigo = POR_CODIGO.get(Number(valor));
  if (porCodigo) return porCodigo;

  const nombre = normalizarEmpresa(valor);
  return POR_NOMBRE.get(nombre) ?? ALIAS.get(nombre) ?? null;
}

export { ETIQUETA_ALMASA, ETIQUETA_COLMENA, ETIQUETA_GYJ };
