# Reporte de defectos y seguimiento

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

| ID | Síntoma | Resolución | Verificación | Estado |
| --- | --- | --- | --- | --- |
| H-03 | Recuperación apuntaba a localhost | FRONTEND_URL pública | Cambio de clave y acceso desde Gmail | Cerrado |
| H-13 | Sesión en localStorage | Acceso en memoria y refresco HttpOnly | E5 y recorrido de sesión reportado | Cerrado |
| INC-01 | Pantalla decía correo enviado para respuesta genérica | Solicitud recibida | Confirmación del recorrido por responsable | Cerrado |
| INC-02 | Magick ausente en runtime nativo | Docker con ImageMagick | Carga de imagen confirmada | Cerrado |
| INC-03 | Render sale con código 127 | CMD en Dockerfile y override vacío | Render Live con migraciones 002–011 | Cerrado |
| INC-04 | NoSuchBucket | Alinear S3_BUCKET con nombre real | Carga y descarga confirmadas | Cerrado |
| SEG-01 | Ubicación histórica inválida conservada | Registrar excepción de migración 002 | NOTICE de migración en prueba aislada | Seguimiento |
| SEG-02 | Evidencia individual incompleta para parte de las HU | Completar matriz por caso | Revisar estados antes de reportar tasa | Seguimiento |

Los identificadores INC agrupan incidencias de despliegue del dossier. SEG identifica seguimientos. Para abrir un caso nuevo, copia la fila de campos de la [plantilla de reporte](Referencias/plantilla-defectos.md). Vincula evidencia sin credenciales ni datos personales. La severidad, fecha y responsable individual se diligencian cuando existe registro.

[Informe de verificación](../Fuentes/09-Informe-final-de-calidad.md).
