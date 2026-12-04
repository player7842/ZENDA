# Plan de aseguramiento de calidad · ZENDA v12

Este plan operativo conserva los criterios de las etapas de QA. La edición de entrega se consolida en el [SQAP de ZENDA](../Entrega-Final-v12/Fuentes/08-Plan-de-aseguramiento-de-calidad.md), con referencias actualizadas, métricas por corte y guía de sustentación.

## Alcance y responsabilidades

Cubrir el recorrido de aprendiz, instructor, coordinador y administrador. Verificar integridad de datos, separación de roles, trazabilidad de evidencia, despliegue y recuperación. La coordinación del equipo valida alcance y responsable, el responsable de cada módulo corrige hallazgos y una persona diferente valida el resultado. El evaluador externo confirma aceptación en E6. Las pruebas de casos de seguridad y de mutación se ejecutan sobre datos sintéticos.

| Riesgo | Control | Evidencia |
| --- | --- | --- |
| Pérdida de historial o archivos | Migrar base demo y heredada, recuperar dump y volumen juntos, comparar versiones y hashes | Ensayo E4 |
| Acceso incorrecto por rol o ficha | Vitest y Supertest con cuentas y fichas demo. Colección Postman para aceptación | Suite E4 y colección |
| Cambio incompatible en la liberación | Lint y build, CI por SHA, revisión de migración y PR escalonado | Run y acta |
| Funcionalidad visible y falla del recorrido | Ejecutar casos guiados por rol en navegador y contrastar persistencia | Informe PSI |
| Cobertura insuficiente en áreas críticas | Medir líneas de autenticación y evaluación por separado con reporte JSON | Reporte por archivo y alcance |

## Secuencia y criterio

1. Confirmar entorno y SHA antes del ensayo. Para rendimiento, usar únicamente un entorno de prueba autorizado.
2. Ejecutar restauración, Vitest, Supertest y CI. Usar Postman para aceptación manual y k6 cuando se mida el RNF de latencia.
3. Registrar criterio, resultado, evidencia y defecto. Repetir el caso corregido sobre un nuevo SHA.
4. La meta PSI es 60 % de cobertura medida por alcance de autenticación y evaluación, cinco casos externos, dos ciclos de corrección y una medición RNF registrada. El 73,76 % global es un resultado observado de E4.
5. El responsable autoriza la liberación cuando la evidencia corresponda al SHA de entrega y cierre los requisitos obligatorios. Los pendientes acordados se asignan en el acta.

[Plan general](plan-de-pruebas.md) · [Informe PSI](informe-verificacion-psi.md) · [Plan de mejora](plan-de-mejora.md)
