# Métricas de calidad del software

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

Para exponer un indicador, identifica primero la pregunta, la población evaluada, el corte y la decisión que permite tomar. Registra siempre el numerador y denominador disponibles.

| Familia | Pregunta en ZENDA | Cálculo y lectura |
| --- | --- | --- |
| Producto | ¿Qué parte del backend se ejercitó? | Líneas ejecutadas divididas entre líneas instrumentadas del mismo módulo y corrida. La cobertura global en E5 fue 73,76 %. |
| Proceso | ¿Cuántas historias cuentan con aceptación individual? | La matriz identifica 2 aceptadas en producción y 10 en local de 42. Se distingue del 42/42 implementado del backlog. |
| Verificación | ¿Qué pasó en una corrida completa? | Pruebas aprobadas sobre ejecutadas. Un retesteo puntual se registra por separado de la corrida inicial. |
| Fiabilidad | ¿Cuánto tardó un ensayo de restauración? | Tiempo medido con su ambiente, volumen y criterios de verificación. E4 y E5 son ensayos locales. |

**Uso en revisión.** Si falla una prueba obligatoria, revisa el caso y el SHA antes de publicar. Si una historia carece de evidencia individual, vincula un resultado reproducible. Para un objetivo operativo de recuperación, programa un ensayo representativo y registra el tiempo y el punto de recuperación observados.

[Registro aplicado](17-Registro-de-metricas.md) · [Material de métricas del instructor](Referencias/metricas.md) · [Plan de calidad](../Fuentes/08-Plan-de-aseguramiento-de-calidad.md)
