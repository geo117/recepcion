import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Form, Modal } from "react-bootstrap";
import { FiPrinter } from "react-icons/fi";
import { useAuth } from "../../hooks/authContext";
import {
  ETIQUETAS,
  ETIQUETA_POR_DEFECTO,
  configuracionEtiqueta,
} from "../../config/etiquetas";
import GYJButton from "../ui/GYJButton";
import StickerEtiqueta from "./StickerEtiqueta";

export default function ModalImprimirEtiqueta({ visitante, onHide }) {
  const { usuario, esAdmin } = useAuth();

  const configSesion = configuracionEtiqueta(usuario?.empresa);
  const configVisitante =
    configuracionEtiqueta(visitante?.companyReg) ??
    configuracionEtiqueta(visitante?.companyNombre);
  const visitanteId = visitante?.id;

  const [seleccionEmpresa, setSeleccionEmpresa] = useState({
    visitanteId: null,
    empresa: "",
  });

  /**
   * La selección del administrador solo es válida para la etiqueta abierta.
   * Si cambia el visitante, se usa la empresa del registro; mientras no haya
   * selección, también se parte de esa empresa.
   */
  const empresaSeleccionada =
    seleccionEmpresa.visitanteId === visitanteId
      ? seleccionEmpresa.empresa
      : "";

  /**
   * Para las recepcionistas la configuración depende de la empresa con la que
   * iniciaron sesión. El administrador usa la empresa que elija en el selector
   * y, si aún no eligió, la del visitante.
   */
  const configuracionActiva = esAdmin
    ? configuracionEtiqueta(empresaSeleccionada) ??
      configVisitante ??
      configSesion ??
      ETIQUETA_POR_DEFECTO
    : configSesion ?? configVisitante ?? ETIQUETA_POR_DEFECTO;

  /**
   * `@page` no se puede condicionar por selector, así que el tamaño del papel
   * solo se inyecta mientras esta etiqueta está abierta. De este modo la
   * impresión de reportes (A4) sigue usando su propia configuración.
   *
   * Los valores provienen del archivo de configuración de la empresa:
   * Colmena y GYJ Ferreterías usan 150 × 100 mm con escala del 55 %; Almasa
   * usa un diseño horizontal de 144 × 72 mm que se imprime girado 90° sobre
   * la etiqueta de 80 × 152,4 mm (6 in) de la Citizen CT-S310II.
   */
  useEffect(() => {
    if (!visitante) return undefined;

    const config = configuracionActiva;
    const transformacion = config.rotacionGrados
      ? `translateY(${config.anchoEtiquetaMm * config.escala}mm) rotate(${config.rotacionGrados}deg)`
      : `scale(${config.escala})`;
    const estilo = document.createElement("style");
    estilo.dataset.gyjEtiqueta = "true";
    estilo.textContent = `
      @media print {
        @page {
          size: ${config.papelAnchoMm}mm ${config.papelAltoMm}mm;
          margin: ${config.margenSuperiorMm}mm ${config.margenDerechoMm}mm ${
            config.margenInferiorMm
          }mm ${config.margenIzquierdoMm}mm;
        }

        html,
        body {
          width: ${config.anchoUtilMm}mm;
          height: ${config.altoUtilMm}mm;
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

        /* Caja real que ocupa la etiqueta ya escalada. */
        #sticker-container {
          position: absolute;
          left: ${config.posicionXMm}mm;
          top: ${config.posicionYMm}mm;
          width: ${config.anchoImpresoMm}mm;
          height: ${config.altoImpresoMm}mm;
          margin: 0;
          padding: 0;
          overflow: hidden;
          box-sizing: border-box;
          break-inside: avoid;
          page-break-inside: avoid;
          break-after: avoid;
          page-break-after: avoid;
        }

        #sticker-container .sticker-canvas {
          width: ${config.anchoEtiquetaMm}mm;
          height: ${config.altoEtiquetaMm}mm;
          transform: ${transformacion};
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
  }, [visitante, configuracionActiva]);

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
              {configuracionActiva.descripcion}
            </p>
          </div>
        </Modal.Header>

        {visitante && (
          <>
            <Modal.Body>
              <div className="etiqueta-visita__config">
                {esAdmin ? (
                  <>
                    <Form.Group
                      className="etiqueta-visita__config-campo"
                      controlId="etiqueta-empresa"
                    >
                      <Form.Label>Empresa para la vista previa</Form.Label>
                      <Form.Select
                        value={configuracionActiva.empresa}
                        onChange={(evento) =>
                          setSeleccionEmpresa({
                            visitanteId,
                            empresa: evento.target.value,
                          })
                        }
                      >
                        {ETIQUETAS.map((configuracion) => (
                          <option
                            key={configuracion.companyCode}
                            value={configuracion.empresa}
                          >
                            {configuracion.empresa}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                    <p className="etiqueta-visita__config-info mb-0">
                      Impresora: <strong>{configuracionActiva.impresora}</strong>
                      {" · "}
                      Papel: {configuracionActiva.papel}
                    </p>
                  </>
                ) : (
                  <p className="etiqueta-visita__config-info mb-0">
                    Impresora: <strong>{configuracionActiva.impresora}</strong>
                    {" · "}
                    Papel: {configuracionActiva.papel}
                  </p>
                )}
              </div>

              <div className="etiqueta-visita__vista">
                {configuracionActiva.esRolloContinuo &&
                !configuracionActiva.rotacionGrados ? (
                  <div
                    className="etiqueta-visita__papel"
                    style={{
                      "--papel-ancho": `${configuracionActiva.papelAnchoMm}mm`,
                      "--papel-alto": `${configuracionActiva.papelAltoMm}mm`,
                    }}
                  >
                    <StickerEtiqueta
                      visitante={visitante}
                      empresaRegistro={configuracionActiva.empresa}
                      configuracion={configuracionActiva}
                    />
                  </div>
                ) : (
                  <StickerEtiqueta
                    visitante={visitante}
                    empresaRegistro={configuracionActiva.empresa}
                    configuracion={configuracionActiva}
                  />
                )}
                <p className="etiqueta-visita__leyenda mb-0">
                  Vista previa a tamaño real (
                  {configuracionActiva.rotacionGrados
                    ? `${configuracionActiva.anchoEtiquetaMm} × ${configuracionActiva.altoEtiquetaMm} mm`
                    : configuracionActiva.esRolloContinuo
                      ? `${configuracionActiva.papelAnchoMm} × ${configuracionActiva.papelAltoMm} mm`
                      : `${configuracionActiva.anchoEtiquetaMm} × ${configuracionActiva.altoEtiquetaMm} mm`}
                  ).{" "}
                  {configuracionActiva.rotacionGrados ? (
                    <>
                      La etiqueta se imprime girada{" "}
                      {Math.abs(configuracionActiva.rotacionGrados)}° sobre la
                      tira de {configuracionActiva.papelAnchoMm} ×{" "}
                      {configuracionActiva.papelAltoMm} mm; al cortarla y girarla
                      queda horizontal. Perfil de rollo «
                      {configuracionActiva.papel}».
                    </>
                  ) : configuracionActiva.esRolloContinuo ? (
                    <>
                      El contenido de {configuracionActiva.anchoEtiquetaMm} ×{" "}
                      {configuracionActiva.altoEtiquetaMm} mm queda centrado en
                      la etiqueta de {configuracionActiva.papelAnchoMm} ×{" "}
                      {configuracionActiva.papelAltoMm} mm (6 in), con el perfil
                      de rollo «{configuracionActiva.papel}». Así no se
                      desperdicia papel.
                    </>
                  ) : (
                    <>
                      Al imprimir se envía al papel «{configuracionActiva.papel}»
                      en una sola hoja, con márgenes de{" "}
                      {configuracionActiva.margenSuperiorMm} mm arriba,{" "}
                      {configuracionActiva.margenInferiorMm} mm abajo,{" "}
                      {configuracionActiva.margenIzquierdoMm} mm a la izquierda
                      y {configuracionActiva.margenDerechoMm} mm a la derecha, a
                      escala {Math.round(configuracionActiva.escala * 100)}
                      &nbsp;%. Solo debes elegir la impresora térmica.
                    </>
                  )}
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
            <StickerEtiqueta
              visitante={visitante}
              empresaRegistro={configuracionActiva.empresa}
              configuracion={configuracionActiva}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
