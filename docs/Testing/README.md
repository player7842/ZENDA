# Pruebas y aseguramiento de calidad de ZENDA

La entrega final reúne el [SQAP aplicado en Markdown](../Entrega-Final-v12/Fuentes/08-Plan-de-aseguramiento-de-calidad.md), el [informe de resultados](../Entrega-Final-v12/Fuentes/09-Informe-final-de-calidad.md) y el [registros de métricas y defectos](../Entrega-Final-v12/Complementarios/README.md).

| Para… | Consultar |
| --- | --- |
| Preparar una ejecución | [Plan de pruebas](plan-de-pruebas.md) y [plan de aseguramiento](plan-aseguramiento-v12.md) |
| Probar recorridos por rol | [Autenticación y administración](casos/01-autenticacion_y_administracion.md), [grupos, fases y evaluación](casos/02-grupos_fases_y_evaluacion.md) y [tareas, reportes, listas e interfaz](casos/03-tareas_seguimiento_reportes_lista_de_chequeo_e_interfaz.md) |
| Ejecutar verificaciones técnicas | [Pruebas unitarias](pruebas-unitarias.md), [integración](pruebas-de-integracion.md), [pruebas no funcionales](pruebas-no-funcionales.md) y [Postman](postman/README.md) |
| Comprobar alcance y aceptación | [Matriz de cobertura](matriz-cobertura.md) y [aceptación de las 42 HU](aceptacion-hu-v12.md), incluida la revisión visual de HU-040 |
| Consultar resultados y hallazgos | [Informe PSI](informe-verificacion-psi.md), [hallazgos de v11](hallazgos.md) y [plan de mejora](plan-de-mejora.md) |
| Recuperar evidencia y cerrar la entrega | [Evidencia E4](evidencias/e4-f6b2a58fe6.md), [ensayo de restauración](../Setup/restauracion-postgresql.md), [bitácora visual](../../CAMBIOS_VISUAL_ZENDA.md) y [acta de liberación](../gestion/acta-liberacion-v12.md) |

## Versiones de la evidencia

- **v11 y Semanas 1–2.** Los hallazgos y los conteos iniciales de pruebas describen esas versiones. El informe PSI documenta su revalidación.
- **Etapas E3–E5.** Cada resultado del informe PSI corresponde al entorno y al commit registrado para esa corrida. Las cifras de cobertura y los tiempos de restauración corresponden a esos ensayos.
- **Integración en `develop`.** El [PR #33](https://github.com/player7842/ZENDA/pull/33) incorporó el candidato `f3c393a` mediante el merge `000ad05`. El [CI de ese merge](https://github.com/player7842/ZENDA/actions/runs/47260746447) finalizó correctamente. La aceptación funcional se registra en la matriz y la validación del despliegue en el acta.

## Dependencias que usa QA

| Ruta | Uso comprobado |
| --- | --- |
| [`Database/zenda_bd.sql`](../../Database/zenda_bd.sql), [esquema](../../Database/schema.sql) y [datos demo](../../Database/seeds/demo.sql) | CI y las guías invocan `zenda_bd.sql`. Docker Compose monta el esquema y el seed por separado. |
| [Migraciones](../../Database/migrations/) y [fixtures v11](../../Database/fixtures/) | El workflow de CI aplica las migraciones y ejecuta las aserciones del fixture histórico. Compose y el migrador de Render también cargan las migraciones. |
| [Verificación E3](../../scripts/verificar-e3.mjs) y [verificación E4](../../scripts/verificar-e4.mjs) | Ensayos manuales con Docker para archivos, evaluación y restauración. E3 usa `../ZENDA_E3_QA.puertos.yml` en el espacio de trabajo de QA. La guía de restauración indica cómo iniciar E4. |
| [Colección de Postman](postman/ZENDA-PSI.postman_collection.json) | Ejecución manual en Postman o Newman según la guía de la colección. |
