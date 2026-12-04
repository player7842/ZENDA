# Reporte de defectos y seguimiento

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

| ID | Síntoma | Resolución | Verificación | Estado |
| --- | --- | --- | --- | --- |
| H-03 | Recuperación apuntaba a localhost | FRONTEND_URL pública | [PSI de E5](../../Testing/informe-verificacion-psi.md) y [recuperación registrada en producción](../../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026) | Cerrado |
| H-13 | Sesión en localStorage | Acceso en memoria y refresco HttpOnly | [Decisión de cierre y prueba E5](../../gestion/acta-liberacion-v12.md#decisión-de-cierre-de-h-13) | Cerrado |
| INC-01 | Pantalla decía correo enviado para respuesta genérica | Solicitud recibida | [Informe final](../Fuentes/09-Informe-final-de-calidad.md#2-defectos-e-incidencias-de-la-liberación) y recorrido de recuperación del [acta](../../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026) | Cerrado |
| INC-02 | Magick ausente en runtime nativo | Docker con ImageMagick | [PR 37](https://github.com/player7842/ZENDA/pull/37) y carga de imagen registrada en el [acta](../../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026) | Cerrado |
| INC-03 | Render sale con código 127 | CMD en Dockerfile y override vacío | [PR 37](https://github.com/player7842/ZENDA/pull/37) y arranque con migraciones 002–011 registrado en el [acta](../../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026) | Cerrado |
| INC-04 | NoSuchBucket | Alinear S3_BUCKET con nombre real | [Acta de producción](../../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026), con carga, descarga y comprobación después del redespliegue | Cerrado |
| SEG-01 | Ubicación histórica inválida conservada | Revisar registros afectados y acordar corrección con operación | Aviso de la [migración 002](../../../Database/migrations/002_semana2.sql#L242) y [verificación técnica](../Fuentes/02-Manual-tecnico.md) | Seguimiento abierto |
| SEG-02 | Quedan 30 HU sin aceptación individual documentada | Registrar resultado, ambiente y evidencia por HU | [Matriz de aceptación](../../Testing/aceptacion-hu-v12.md) con 10 locales y 2 en producción | Seguimiento abierto |

Los identificadores INC agrupan incidencias de despliegue del dossier. SEG identifica seguimientos. Para abrir un caso nuevo, copia la fila de campos de la [plantilla de reporte](Referencias/plantilla-defectos.md). Vincula evidencia sin credenciales ni datos personales. La severidad, fecha y responsable individual se diligencian cuando existe registro.

[Informe de verificación](../Fuentes/09-Informe-final-de-calidad.md).
