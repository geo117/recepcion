import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Modal } from "react-bootstrap";
import { QRCodeSVG } from "qrcode.react";
import { FiCamera, FiPrinter } from "react-icons/fi";
import { formatearFecha, formatearHora } from "../../utils/fecha";
import { empresaPorCodigo } from "../../utils/usuarios";
import GYJButton from "../ui/GYJButton";
import LogoEmpresa from "../ui/LogoEmpresa";

/**
 * Medidas de la etiqueta térmica en formato horizontal (rollo de 150 mm ×
 * 100 mm, 6" × 4"). Se mantienen en milímetros para que la vista previa y la
 * impresión coincidan con el sticker físico.
 */
const ANCHO_ETIQUETA_MM = 150;
const ALTO_ETIQUETA_MM = 100;

/**
 * Configuración verificada en el diálogo de impresión del navegador con la
 * impresora 4BARCODE 4B-2054L y el papel «4 x 6»:
 *
 * - Márgenes personalizados: 10 mm arriba, 0 mm a la derecha, 10 mm abajo y
 *   10 mm a la izquierda.
 * - Escala personalizada del 55 %, con la que la etiqueta completa cabe en
 *   una sola hoja (1 página por hoja).
 *
 * Se declaran aquí y se aplican desde el CSS de impresión para que el
 * resultado no dependa de ajustes manuales en el diálogo del navegador.
 */
const MARGEN_SUPERIOR_MM = 10;
const MARGEN_DERECHO_MM = 0;
const MARGEN_INFERIOR_MM = 10;
const MARGEN_IZQUIERDO_MM = 10;
const ESCALA_IMPRESION = 0.55;

/** Área útil de la hoja: papel menos márgenes. */
const ANCHO_UTIL_MM =
  ANCHO_ETIQUETA_MM - MARGEN_IZQUIERDO_MM - MARGEN_DERECHO_MM;
const ALTO_UTIL_MM =
  ALTO_ETIQUETA_MM - MARGEN_SUPERIOR_MM - MARGEN_INFERIOR_MM;

/** Redondea milímetros para evitar valores como 55.00000000000001. */
const redondearMm = (valor) => Number(valor.toFixed(2));

/** Tamaño que ocupa la etiqueta ya escalada dentro de la hoja. */
const ANCHO_IMPRESO_MM = redondearMm(ANCHO_ETIQUETA_MM * ESCALA_IMPRESION);
const ALTO_IMPRESO_MM = redondearMm(ALTO_ETIQUETA_MM * ESCALA_IMPRESION);

function Campo({ etiqueta, valor }) {
  return (
    <div className="sticker-canvas__campo">
      <span className="sticker-canvas__etiqueta">{etiqueta}</span>
      <span className="sticker-canvas__valor">{valor}</span>
    </div>
  );
}

/**
 * Contenido del sticker. Se usa igual en la vista previa y en la copia que
 * se envía a la impresora.
 */
function EtiquetaSticker({ visitante, empresaRegistro }) {
  const fechaHora = `${formatearFecha(visitante.fecha)} · ${formatearHora(
    visitante.horaEntrada,
  )}`;

  /**
   * Contenido del QR: los mismos datos impresos en la etiqueta, en texto
   * legible para que puedan verificarse al escanearlo.
   */
  const contenidoQR = [
    `Visitante: ${visitante.nombre}`,
    `Documento: ${visitante.documento || "—"}`,
    `Área que visita: ${visitante.motivo || "—"}`,
    `Procedencia: ${visitante.empresa || "—"}`,
    `Fecha y hora: ${fechaHora}`,
    `RH: ${visitante.rh || "—"}`,
    `ARL: ${visitante.arl || "—"}`,
    `EPS: ${visitante.eps || "—"}`,
    `Tel. emergencia: ${visitante.telefonoEmergencia || "—"}`,
    `Empresa: ${empresaRegistro}`,
  ].join("\n");

  return (
    <div className="sticker-canvas">
      <div className="sticker-canvas__info">
        <div className="sticker-canvas__marca">
          <span className="sticker-canvas__empresa">{empresaRegistro}</span>
          <LogoEmpresa
            empresa={empresaRegistro}
            tamano="sm"
            decorativo
            className="sticker-canvas__logo"
          />
        </div>

        <p className="sticker-canvas__nombre">{visitante.nombre}</p>

        <div className="sticker-canvas__datos">
          <Campo etiqueta="Documento" valor={visitante.documento || "—"} />
          <Campo etiqueta="Área que visita" valor={visitante.motivo || "—"} />
          <Campo etiqueta="Procedencia" valor={visitante.empresa || "—"} />
          <Campo etiqueta="Fecha y hora" valor={fechaHora} />
          <Campo etiqueta="RH" valor={visitante.rh || "—"} />
          <Campo etiqueta="ARL" valor={visitante.arl || "—"} />
          <Campo
            etiqueta="Tel. emergencia"
            valor={visitante.telefonoEmergencia || "—"}
          />
          <Campo etiqueta="EPS" valor={visitante.eps || "—"} />
        </div>
      </div>

      <div className="sticker-canvas__lateral">
        <div className="sticker-canvas__foto">
          {visitante.foto ? (
            <img src={visitante.foto} alt={`Foto de ${visitante.nombre}`} />
          ) : (
            <div className="sticker-canvas__foto-vacia">
              <FiCamera aria-hidden="true" />
              <span>Sin foto</span>
            </div>
          )}
        </div>

        <div className="sticker-canvas__qr">
          <QRCodeSVG
            value={contenidoQR}
            size={256}
            level="M"
            marginSize={0}
            bgColor="#ffffff"
            fgColor="#000000"
            title={`Código QR con los datos de ${visitante.nombre}`}
          />
        </div>
      </div>
    </div>
  );
}

export default function ModalImprimirEtiqueta({ visitante, onHide }) {
  const empresaRegistro =
    visitante?.companyNombre ||
    empresaPorCodigo(visitante?.companyReg) ||
    "GYJ Ferreterías";

  /**
   * `@page` no se puede condicionar por selector, así que el tamaño del
   * papel solo se inyecta mientras esta etiqueta está abierta. De este modo
   * la impresión de reportes (A4) sigue usando su propia configuración.
   *
   * La hoja se declara en 150 mm × 100 mm (4" × 6" horizontal) con los
   * márgenes personalizados que funcionan con la impresora térmica (10 mm
   * arriba, 0 mm a la derecha, 10 mm abajo y 10 mm a la izquierda) y la
   * etiqueta se escala al 55 % dentro de esa área, tal como se verificó en
   * el diálogo de impresión. También aísla únicamente el sticker
   * (`#sticker-container`), evitando cabeceras, pies de página y cualquier
   * otro elemento de la interfaz.
   */
  useEffect(() => {
    if (!visitante) return undefined;

    const estilo = document.createElement("style");
    estilo.dataset.gyjEtiqueta = "true";
    estilo.textContent = `
      @media print {
        @page {
          size: ${ANCHO_ETIQUETA_MM}mm ${ALTO_ETIQUETA_MM}mm;
          margin: ${MARGEN_SUPERIOR_MM}mm ${MARGEN_DERECHO_MM}mm ${
            MARGEN_INFERIOR_MM
          }mm ${MARGEN_IZQUIERDO_MM}mm;
        }

        html,
        body {
          width: ${ANCHO_UTIL_MM}mm;
          height: ${ALTO_UTIL_MM}mm;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden;
          background: #fff !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        /* Oculta todo lo que no pertenezca al sticker. */
        body * {
          visibility: hidden;
        }

        #sticker-container,
        #sticker-container * {
          visibility: visible;
        }

        /* Caja real que ocupa la etiqueta ya escalada (82.5 mm × 55 mm). */
        #sticker-container {
          position: absolute;
          left: 0;
          top: 0;
          width: ${ANCHO_IMPRESO_MM}mm;
          height: ${ALTO_IMPRESO_MM}mm;
          margin: 0;
          padding: 0;
          overflow: hidden;
          box-sizing: border-box;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        #sticker-container .sticker-canvas {
          width: ${ANCHO_ETIQUETA_MM}mm;
          height: ${ALTO_ETIQUETA_MM}mm;
          transform: scale(${ESCALA_IMPRESION});
          transform-origin: top left;
        }
      }
    `;
    document.head.appendChild(estilo);
    document.body.classList.add("gyj-etiqueta-print");

    return () => {
      estilo.remove();
      document.body.classList.remove("gyj-etiqueta-print");
    };
  }, [visitante]);

  const imprimir = () => {
    if (!visitante) return;

    // Espera a que el navegador pinte la copia de impresión (y sus imágenes)
    // antes de abrir el diálogo del sistema.
    window.requestAnimationFrame(() => {
      window.setTimeout(() => window.print(), 120);
    });
  };

  return (
    <>
      <Modal
        show={Boolean(visitante)}
        onHide={onHide}
        centered
        size="lg"
        scrollable
        dialogClassName="gyj-modal modal-etiqueta"
        aria-labelledby="titulo-etiqueta-visita"
      >
        <Modal.Header closeButton>
          <div>
            <Modal.Title id="titulo-etiqueta-visita">
              Vista previa de la etiqueta
            </Modal.Title>
            <p className="texto-secundario texto-pequeno mb-0">
              Rollo térmico de {ANCHO_ETIQUETA_MM} × {ALTO_ETIQUETA_MM} mm
              (6 × 4 pulgadas, horizontal).
            </p>
          </div>
        </Modal.Header>

        {visitante && (
          <>
            <Modal.Body>
              <div className="etiqueta-visita__vista">
                <EtiquetaSticker
                  visitante={visitante}
                  empresaRegistro={empresaRegistro}
                />
                <p className="etiqueta-visita__leyenda mb-0">
                  Vista previa del diseño a tamaño real ({ANCHO_ETIQUETA_MM} ×{" "}
                  {ALTO_ETIQUETA_MM} mm). Al imprimir se envía al papel
                  «4 × 6» en una sola hoja, con márgenes de{" "}
                  {MARGEN_SUPERIOR_MM} mm arriba, {MARGEN_INFERIOR_MM} mm
                  abajo, {MARGEN_IZQUIERDO_MM} mm a la izquierda y{" "}
                  {MARGEN_DERECHO_MM} mm a la derecha, a escala{" "}
                  {Math.round(ESCALA_IMPRESION * 100)}&nbsp;%. Solo debes
                  elegir la impresora térmica.
                </p>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <GYJButton variant="ghost" onClick={onHide}>
                Cerrar
              </GYJButton>
              <GYJButton icono={FiPrinter} onClick={imprimir}>
                Imprimir etiqueta
              </GYJButton>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/*
        Copia aislada para imprimir: en pantalla está oculta y en impresión
        reemplaza a toda la aplicación. `#sticker-container` es el único
        bloque visible en la hoja (reglas en el <style> inyectado y en
        global.css).
      */}
      {visitante &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id="sticker-container"
            className="etiqueta-impresion"
            aria-hidden="true"
          >
            <EtiquetaSticker
              visitante={visitante}
              empresaRegistro={empresaRegistro}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
