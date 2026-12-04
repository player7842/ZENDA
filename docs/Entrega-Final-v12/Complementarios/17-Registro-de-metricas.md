# Registro de métricas de calidad

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

| Indicador | Resultado | Unidad | Corte | Fuente |
| --- | --- | --- | --- | --- |
| Implementación | 100,00 % | proporción | 42 HU del backlog en 99390d6 | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/gestion/backlog.csv) |
| Aceptación individual | 28,57 % | proporción | 10 local + 2 producción | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/aceptacion-hu-v12.md) |
| Suite backend | 100,00 % | proporción | E5, 139 ejecutadas | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/informe-verificacion-psi.md) |
| Cobertura global backend | 73,76 % | proporción | E5, líneas | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/informe-verificacion-psi.md) |
| Cobertura autenticación | 88,54 % | proporción | E5, 533/602 líneas redondeado a dos decimales. El registro histórico presenta 88,53 %. | [Registro](../../Testing/informe-verificacion-psi.md) |
| Cobertura evaluación | 72,33 % | proporción | E5, 149/206 líneas | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/informe-verificacion-psi.md) |
| Postman, corrida inicial | 95,00 % | proporción | E5, caso puntual repetido después | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/informe-verificacion-psi.md) |
| Restauración E4 | 8 | s | Ensayo local, datos y objetos | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/evidencias/e4-f6b2a58fe6.md) |
| Restauración E5 | 10 | s | Ensayo local | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/gestion/acta-liberacion-v12.md) |
| Matriz visual HU-040 | 100,00 % | proporción | Aceptación reportada en producción | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/Testing/aceptacion-hu-v12.md) |
| CI de la liberación | Exitoso | estado | `main` en `5a58c41`, SHA de Render | [Corrida 47285324778](https://github.com/player7842/ZENDA/actions/runs/47285324778) |
| CI del dossier | Exitoso | estado | `main` en `969d889`, merge del PR #39 | [Corrida 47351427973](https://github.com/player7842/ZENDA/actions/runs/47351427973) |
| RTO/RPO productivo | Sin medición registrada | estado | La restauración confirmada carece de tiempo registrado | [Registro](https://github.com/player7842/ZENDA/blob/main/docs/gestion/acta-liberacion-v12.md) |

Las proporciones se muestran como porcentajes redondeados a dos decimales. Los conteos de pruebas se detallan en el [informe final](../Fuentes/09-Informe-final-de-calidad.md). Para una nueva medición registra categoría, métrica, descripción, fórmula, meta, resultado, unidad, estado y observación. Adjunta el enlace de evidencia y el SHA de la corrida.

[Plantilla del instructor con sus nueve campos](Referencias/plantilla-metricas.md).
