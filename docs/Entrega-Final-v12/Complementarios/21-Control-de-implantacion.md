# Control de implantación y conformidad

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

Aplicación de la plantilla de implantación recibida. El adjunto coincide byte por byte con el plan del ZIP. Para operaciones futuras, el responsable registra la ventana acordada y quién toma la decisión de conmutar o revertir.

| Apartado de la plantilla | Evidencia aplicada a v12 |
| --- | --- |
| Identificación y versión | ZENDA v12.0.0 · backend 5a58c41 · frontend 510a5f4. |
| Roles y responsables | Coordinación decide, operación comprueba configuración, backend/datos verifica migración y QA registra resultados. |
| Prerrequisitos | Candidato identificado, CI, respaldo, ensayo aislado, configuración de correo y bucket privado. |
| Preparación, despliegue y verificación | Render ejecuta el migrador antes de la API. Vercel publica el cliente. Probar autenticación, rol, recuperación y carga/descarga. |
| Marcha atrás | Ante daño de datos o fallo crítico, detener el cambio y evaluar la compatibilidad del despliegue anterior. Restaurar en destino aislado y verificar antes de conmutar. |
| Cierre | El acta enlaza el registro de liberación. La ventana exacta, los indicadores de dos horas y las firmas manuscritas de la plantilla carecen de registro en el dossier. |

[Plan de implantación completo](../Fuentes/03-Plan-de-implantacion.md) · [Acta de liberación](../Fuentes/12-Acta-de-liberacion.md) · [Plantilla de origen](Referencias/implantacion.md).
