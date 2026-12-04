# Plan de aseguramiento de la calidad del software

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D4 · SQAP definitivo para ZENDA v12.0.0**

## 1. Control documental, propósito y alcance

Este plan define quién asegura la calidad, qué controles aplica, qué evidencia conserva y cómo decide si una versión es apta. Abarca la SPA, API, PostgreSQL y migraciones, almacenamiento privado, correo de cuenta, configuración y documentación de los cuatro roles. No abarca hardware, aplicación móvil nativa ni software ajeno al proyecto. Base de evaluación de producción: código etiquetado `v12.0.0`. Base histórica QA: E4/E5 según el registro de cada métrica.

| Campo | Aplicación a ZENDA | Cómo sustentarlo |
| --- | --- | --- |
| Identificación y corte | Versión del plan 1.0, 4 de diciembre de 2026, entrega formativa CGMLTI. | Señalar en el acta el SHA, los dos repositorios y la etiqueta. |
| Alcance | Componentes, roles, datos, despliegue y documentación. | Mostrar el diagrama de contexto y enlazar la matriz HU–RF–RNF. |
| Autoridad | Coordinación aprueba; QA revisa evidencia; responsables corrigen y documentan. | Mostrar PR, resultado de CI y confirmación del responsable. |

## 2. Referencias y adaptación

La referencia principal es **IEEE 730-2026**, publicada como activa y sucesora de IEEE 730-2014. Su alcance público cubre iniciar, planear, controlar y ejecutar los procesos de aseguramiento. Se adopta con adaptación proporcional para cuatro integrantes y un proyecto formativo. **ISO/IEC/IEEE 15289:2019** orienta el contenido documental, **ISO/IEC 25010:2023** orienta la evaluación de calidad del producto y **ISO/IEC/IEEE 29119-3:2021** orienta los registros de prueba. Se consultaron las fichas públicas de los organismos. El documento aplica su alcance general y evita afirmar certificación o conformidad cláusula por cláusula.

| Referencia | Papel en este plan |
| --- | --- |
| IEEE 730-2026 | Estructura de aseguramiento, responsabilidad, actividades, control y revisión. |
| ISO/IEC/IEEE 15289:2019 | Identificación, contenido, control y trazabilidad de registros de ciclo de vida. |
| ISO/IEC 25010:2023 | Selección de atributos relevantes y su traducción a criterios medibles. |
| ISO/IEC/IEEE 29119-3:2021 | Ficha de caso, entorno, resultado, incidente y evidencia. |

## 3. Organización, recursos y calendario

| Función | Actividad | Evidencia |
| --- | --- | --- |
| Coordinación y responsable de liberación | Fijar alcance, resolver excepciones y aceptar el corte. | Acta, etiqueta y aprobación por versión. |
| Desarrollo por módulo | Revisar criterio, implementar, anexar evidencia y responder a hallazgos. | PR, diff, pruebas y referencia de requisito. |
| Revisor y QA | Revisar con independencia del autor cuando sea viable. Ejecutar riesgos críticos y retesteos. | Checklist de revisión, CI y prueba con el SHA nuevo. |
| Operación y datos | Custodiar ambientes y secretos, probar restauración, validar logs y escalamiento. | Inventario, acta de ensayo, SHA y resultado del chequeo. |

Por cambio, revisar requisito y riesgo en el PR. En integración, ejecutar lint, formato, pruebas y build. Antes de liberar, verificar migración y recuperación sobre copia aislada y ejecutar los recorridos de aceptación. Después de desplegar, verificar salud, permisos, persistencia, correo y trazabilidad. La revisión histórica que el responsable dispensó conserva su alcance en el acta.

## 4. Modelo de calidad y riesgos principales

| Atributo evaluado | Riesgo | Control y evidencia |
| --- | --- | --- |
| Adecuación funcional | Entrega, evaluación o recuperación interrumpidas. | Casos por rol y evidencia de producción. |
| Seguridad | Acceso cruzado entre fichas, grupos o usuarios. | Autorización en API, pruebas negativas, token temporal y bucket privado. |
| Fiabilidad | Pérdida de versiones, relaciones o archivos. | Claves foráneas, transacciones, respaldos coordinados y restauración aislada. |
| Capacidad de interacción | Pantallas ilegibles o flujo incompleto en móvil. | Matriz HU-040 con 16 combinaciones y recorridos con teclado. |
| Eficiencia de desempeño | Respuestas lentas y bloqueos bajo uso concurrente. | Medir en ensayo autorizado. Registrar carga, percentil y entorno cuando se ejecute. |
| Mantenibilidad y flexibilidad | Cambios sin control o configuración irreproducible. | Revisión, ESLint, Oxlint, Prettier, lockfiles, Compose y Docker. |
| Compatibilidad | Frontend, API o migraciones incompatibles. | Construir SPA, validar versión de origen/destino y comprobar datos antes y después. |

## 5. Métricas, umbrales y lectura

| Indicador | Cálculo y fuente | Criterio de seguimiento | Última evidencia identificada |
| --- | --- | --- | --- |
| Implementación | HU implementadas ÷ 42. Backlog. | Identificar todo cambio de alcance. | 42/42, 100 % declarado. |
| Aceptación individual | HU con aceptación local o productiva ÷ 42. | Adjuntar resultado por historia y conservar evidencia faltante. | 12/42 en el corte de la matriz. |
| Pruebas backend | Aprobadas ÷ ejecutadas en la corrida. Vitest. | Suite obligatoria verde para el SHA candidato. | [E5](../../Testing/informe-verificacion-psi.md) 139/139 en `d76989e`. [CI de la liberación](https://github.com/player7842/ZENDA/actions/runs/47285324778) y [CI del dossier](https://github.com/player7842/ZENDA/actions/runs/47351427973) exitosos en sus respectivos SHA de `main`. |
| Cobertura crítica | Líneas cubiertas ÷ líneas instrumentadas por área. | Meta histórica de 60 % en autenticación y evaluación. | E5 533/602 (88,54 % redondeado, 88,53 % en el registro histórico) y 149/206 (72,33 %), respectivamente. |
| Defectos bloqueantes | Total de críticos abiertos con efecto sobre la entrega. | Cerrar o escalar antes de decidir liberación. | Sin bloqueos reportados en las pruebas finales registradas. |
| Recuperación | Tiempo entre inicio y verificación de restauración, con inventario. | Medir por entorno y definir RTO y RPO por operación. | E4 8 s y E5 10 s, ambos ensayos locales. |
| Rendimiento | Percentiles y errores bajo carga autorizada. | Registrar carga, umbral, ventana y versión. | Sin cifra de producción verificable en este dossier. |

## 6. Verificación, validación y análisis estático

Los checks verifican ESLint para backend, Oxlint para frontend, Prettier en los globs de CI y compilación de Vite. Vitest, Supertest y PostgreSQL comprueban autenticación, permisos y persistencia. La suite del cliente cubre sesión. CI ensaya migración idempotente, origen v11, restauración y herramientas de imágenes en la imagen Docker. Postman complementa la verificación manual. El navegador valida aceptación por rol, sesiones, acceso negativo y uso real del correo y los archivos. SonarQube no figura configurado en este corte.

El registro mínimo contiene identificador, requisito, datos de prueba, ambiente, SHA, precondiciones, pasos, resultado esperado, resultado real, evidencia, responsable y fecha. La prueba que modifica datos va sobre un entorno aislado o con un registro de prueba autorizado.

## 7. Gestión de defectos y cambios

1. Abrir un defecto con identificador, impacto, pasos, resultado observado, evidencia y ambiente.
2. Clasificar como crítico si compromete una operación esencial, datos o permisos, alto si inhabilita un flujo principal, medio si existe alternativa y bajo si el impacto es menor.
3. Asignar responsable, enlazar PR y registrar corrección. Volver a ejecutar el caso en la versión corregida y una regresión relacionada.
4. Cerrar con evidencia o registrar excepción, impacto, responsable y fecha de revisión. Coordinar reversión si se compromete el criterio de salida.

Ciclo recomendado: abierto → en corrección → en verificación → cerrado. Reabrir si reaparece. El [registro de métricas](../Complementarios/17-Registro-de-metricas.md) y el [reporte de defectos](../Complementarios/19-Reporte-de-defectos.md) contienen ejemplos reales del despliegue y zonas de seguimiento.

## 8. Control de configuración y liberación

Usar ramas cortas, PR y código aprobado en `main`, consumido por Render. Registrar por separado el SHA de Vercel, que proviene del repositorio personal. Cada ambiente mantiene su configuración y credenciales. Una liberación registra checks, compatibilidad de base, respaldo, prueba de roles, correo, evidencias y decisión. Para v12, el [CI del SHA de producción](https://github.com/player7842/ZENDA/actions/runs/47285324778) y el [acta integrada](https://github.com/player7842/ZENDA/pull/38) identifican el corte.

## 9. Registros, mejora y sustentación

| Apartado | Qué significa | Qué mostrar al evaluador |
| --- | --- | --- |
| Alcance y organización | Qué entra al control y quién toma decisiones. | Diagrama, roles y PR. |
| Normas y modelo | Referencias que organizan procesos y criterios. | Relación entre un atributo, un riesgo y una prueba concreta. |
| Métricas | Fórmula, denominador, meta y contexto. | Explicar por qué implementación, aceptación y cobertura tienen porcentajes diferentes. |
| Verificación y validación | Controles de requisitos y prueba del uso real. | CI, recuperación en Gmail, roles y evidencia privada. |
| Defectos y cambios | Trazabilidad de un fallo hasta el retesteo. | NoSuchBucket, corrección de configuración y carga exitosa. |
| Liberación y mejora | Evidencia para cerrar y acciones para el siguiente ciclo. | Etiqueta, acta, plan de respaldo y oportunidad de ampliar aceptación por HU. |

Mantener los registros en GitHub con enlaces a evidencia depurada de datos personales. Revisar el plan cuando cambien arquitectura, criterios de entrega o responsables. Conserva el plan como norma de trabajo del equipo y usa el informe de calidad para documentar la ejecución.

## 10. Fuentes oficiales

- [IEEE SA · IEEE 730-2026, procesos SQA](https://standards.ieee.org/ieee/730/10854/).
- [ISO · ISO/IEC/IEEE 15289:2019, información documental](https://www.iso.org/standard/74909.html).
- [ISO · ISO/IEC 25010:2023, calidad del producto](https://www.iso.org/standard/78176.html).
- [ISO · ISO/IEC/IEEE 29119-3:2021, documentación de pruebas](https://www.iso.org/standard/79429.html).
- [Plan operativo y pruebas del proyecto](https://github.com/player7842/ZENDA/tree/main/docs/Testing).
