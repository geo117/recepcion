"""Cierre automático de visitas abiertas a las 6:00 p. m. (hora de Colombia).

La función ``cerrar_visitas_abiertas`` actualiza la columna ``estado`` de la
tabla ``dbo.visitantes``: todas las visitas que siguen abiertas (``dentro``)
pasan a ``salio``.

El planificador se inicia junto con la aplicación y revisa periódicamente la
hora oficial de Colombia (America/Bogota, UTC-5 sin horario de verano). Cuando
llega o supera las 18:00 ejecuta el cierre una sola vez por día. Si el
servidor se reinicia después de esa hora y aún no se ha ejecutado el cierre
del día, lo ejecuta al arrancar (las visitas ya cerradas no se modifican).
"""

from __future__ import annotations

import logging
import threading
from datetime import datetime, timedelta, timezone

from db import transaccion

try:
    from zoneinfo import ZoneInfo

    ZONA_BOGOTA = ZoneInfo("America/Bogota")
except Exception:  # Windows sin la base IANA (paquete tzdata no instalado)
    # Colombia no aplica horario de verano: UTC-5 todo el año.
    ZONA_BOGOTA = timezone(timedelta(hours=-5), name="America/Bogota")

registro = logging.getLogger(__name__)

HORA_CIERRE = 18  # 18:00 hora de Colombia (6:00 p. m.)
INTERVALO_REVISION_SEGUNDOS = 30

_estado = {"ultima_fecha": None}
_candado = threading.Lock()


def ahora_bogota() -> datetime:
    """Devuelve la fecha y hora actual en la zona horaria de Colombia."""
    return datetime.now(ZONA_BOGOTA)


def _en_bogota(ahora: datetime | None) -> datetime:
    if ahora is None:
        return ahora_bogota()
    if ahora.tzinfo is None:
        return ahora.replace(tzinfo=ZONA_BOGOTA)
    return ahora.astimezone(ZONA_BOGOTA)


def es_hora_cierre(ahora: datetime | None = None) -> bool:
    """True si en Colombia ya son las 6:00 p. m. o más tarde."""
    return _en_bogota(ahora).hour >= HORA_CIERRE


def cerrar_visitas_abiertas() -> int:
    """Cambia a 'salio' el estado de todas las visitas que están 'dentro'.

    Debe llamarse dentro de un contexto de aplicación de Flask (petición o
    ``app.app_context()``). Devuelve la cantidad de filas actualizadas.
    """
    with transaccion() as actual:
        actual.execute(
            """
            UPDATE dbo.visitantes
            SET estado = 'salio',
                actualizado_en = SYSDATETIME()
            WHERE estado = 'dentro'
            """
        )
        return int(actual.rowcount or 0)


def ejecutar_cierre_automatico(app, ahora: datetime | None = None) -> int:
    """Ejecuta el cierre automático solo si ya son las 6 p. m. en Colombia."""
    momento = _en_bogota(ahora)
    if not es_hora_cierre(momento):
        registro.info(
            "Cierre automático omitido: aún no son las %02d:00 en Colombia (%s).",
            HORA_CIERRE,
            momento.strftime("%H:%M"),
        )
        return 0

    with app.app_context():
        actualizadas = cerrar_visitas_abiertas()

    registro.info(
        "Cierre automático de visitas ejecutado a las %s (hora Colombia): "
        "%s registro(s) actualizado(s) a 'salio'.",
        momento.strftime("%H:%M"),
        actualizadas,
    )
    return actualizadas


def _revisar_cierre(app, ahora: datetime | None = None) -> int:
    """Ejecuta el cierre como máximo una vez por día calendario en Colombia."""
    momento = _en_bogota(ahora)
    if not es_hora_cierre(momento):
        return 0

    hoy = momento.date()
    with _candado:
        if _estado["ultima_fecha"] == hoy:
            return 0
        _estado["ultima_fecha"] = hoy

    try:
        return ejecutar_cierre_automatico(app, momento)
    except Exception:
        # Si la base falla, se libera la marca para reintentar en la próxima
        # revisión del planificador.
        with _candado:
            if _estado["ultima_fecha"] == hoy:
                _estado["ultima_fecha"] = None
        raise


def iniciar_cierre_automatico(app) -> threading.Thread | None:
    """Arranca el hilo en segundo plano que cierra visitas a las 6 p. m.

    Es idempotente por aplicación: si ya se inició, no crea otro hilo.
    """
    if getattr(app, "_cierre_automatico_iniciado", False):
        return None
    app._cierre_automatico_iniciado = True

    detener = threading.Event()

    def bucle():
        while not detener.is_set():
            try:
                _revisar_cierre(app)
            except Exception:
                registro.exception(
                    "No se pudo ejecutar el cierre automático de visitas; "
                    "se reintentará en la próxima revisión."
                )
            detener.wait(INTERVALO_REVISION_SEGUNDOS)

    hilo = threading.Thread(
        target=bucle,
        name="cierre-automatico-visitas",
        daemon=True,
    )
    hilo.start()
    registro.info(
        "Planificador de cierre automático activo (todos los días a las "
        "%02d:00 hora de Colombia).",
        HORA_CIERRE,
    )
    return hilo
