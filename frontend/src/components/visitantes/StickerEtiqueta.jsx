import { QRCodeSVG } from "qrcode.react";
import { FiCamera } from "react-icons/fi";
import { formatearFecha, formatearHora } from "../../utils/fecha";
import LogoEmpresa from "../ui/LogoEmpresa";

function Campo({ etiqueta, valor }) {
  return (
    <div className="sticker-canvas__campo">
      <span className="sticker-canvas__etiqueta">{etiqueta}</span>
      <span className="sticker-canvas__valor">{valor}</span>
    </div>
  );
}

/** Hora de salida impresa en la etiqueta (6:00 p. m.). */
const HORA_SALIDA = "18:00";

function fechaHoraDeSalida(visitante) {
  return `${formatearFecha(visitante.fecha)} · ${formatearHora(HORA_SALIDA)}`;
}

function FotoVisitante({ visitante }) {
  return (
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
  );
}

function CodigoQR({ visitante, contenidoQR }) {
  return (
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
  );
}

function ContenidoHorizontal({
  visitante,
  empresaRegistro,
  contenidoQR,
  mostrarSalida,
}) {
  const fechaHora = `${formatearFecha(visitante.fecha)} · ${formatearHora(
    visitante.horaEntrada,
  )}`;
  const fechaHoraSalida = fechaHoraDeSalida(visitante);

  return (
    <>
      <div className="sticker-canvas__info">
        <div className="sticker-canvas__marca">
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
          {mostrarSalida && <Campo etiqueta="RH" valor={visitante.rh || "—"} />}
          <Campo etiqueta="Fecha y hora" valor={fechaHora} />
          {mostrarSalida && (
            <Campo etiqueta="Salida" valor={fechaHoraSalida} />
          )}
          {!mostrarSalida && (
            <Campo etiqueta="RH" valor={visitante.rh || "—"} />
          )}
          <Campo etiqueta="ARL" valor={visitante.arl || "—"} />
          <Campo
            etiqueta="Tel. emergencia"
            valor={visitante.telefonoEmergencia || "—"}
          />
          <Campo etiqueta="EPS" valor={visitante.eps || "—"} />
        </div>
      </div>

      <div className="sticker-canvas__lateral">
        <FotoVisitante visitante={visitante} />
        <CodigoQR visitante={visitante} contenidoQR={contenidoQR} />
      </div>
    </>
  );
}

/**
 * Contenido del sticker. Se usa igual en la vista previa y en la copia que se
 * envía a la impresora. La variante cambia según la configuración de la
 * empresa: horizontal de 150 × 100 mm para GYJ Ferreterías y Colmena, y
 * horizontal de 144 × 72 mm para Almasa (se imprime girada 90°).
 */
export default function StickerEtiqueta({
  visitante,
  empresaRegistro,
  configuracion,
}) {
  const fechaHora = `${formatearFecha(visitante.fecha)} · ${formatearHora(
    visitante.horaEntrada,
  )}`;
  const fechaHoraSalida = fechaHoraDeSalida(visitante);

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
    ...(configuracion.mostrarSalida
      ? [`Salida: ${fechaHoraSalida}`]
      : []),
    `RH: ${visitante.rh || "—"}`,
    `ARL: ${visitante.arl || "—"}`,
    `EPS: ${visitante.eps || "—"}`,
    `Tel. emergencia: ${visitante.telefonoEmergencia || "—"}`,
    `Empresa: ${empresaRegistro}`,
  ].join("\n");

  const estilo = {
    "--sticker-ancho": `${configuracion.anchoEtiquetaMm}mm`,
    "--sticker-alto": `${configuracion.altoEtiquetaMm}mm`,
  };

  return (
    <div
      className={`sticker-canvas sticker-canvas--${configuracion.variante}`}
      style={estilo}
    >
      <ContenidoHorizontal
        visitante={visitante}
        empresaRegistro={empresaRegistro}
        contenidoQR={contenidoQR}
        mostrarSalida={configuracion.mostrarSalida}
      />
    </div>
  );
}
