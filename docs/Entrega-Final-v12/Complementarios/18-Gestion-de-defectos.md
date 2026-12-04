# Gestión de defectos

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

| Etapa | Responsable funcional | Evidencia de salida |
| --- | --- | --- |
| Detectar y registrar | Quien observa el fallo | Identificador, entorno, hora, acción, resultado esperado y obtenido. |
| Clasificar | QA y responsable del módulo | Impacto en datos, permisos o continuidad (severidad) y urgencia de atenderlo (prioridad). |
| Analizar y corregir | Responsable técnico | Causa identificada, ajuste realizado y referencia al cambio o configuración. |
| Retestar | Revisor | Repetición del caso con el mismo tipo de entrada, resultado y prueba de una operación relacionada. |
| Cerrar o mantener en seguimiento | QA y coordinación | Evidencia de solución o justificación, impacto y siguiente comprobación. |

**Caso de evidencia privada.** El navegador mostró un fallo de entrega y Render registró `NoSuchBucket`. El operador comparó el nombre real del bucket con el configurado, corrigió el separador y repitió carga y descarga. El cierre se sustenta con la prueba de entrega y el registro del entorno. Un problema de permisos requiere además contrastar el resultado de un usuario autorizado y uno ajeno al recurso.

[Reporte aplicado](19-Reporte-de-defectos.md) · [Material del instructor](Referencias/gestion-defectos.md).
