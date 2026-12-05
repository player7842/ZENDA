# Retrospectiva de los cuatro trimestres

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D5 · Trabajo en equipo y proceso**

## 1. Método y lectura del historial

El relato usa el historial disponible en `main`, el changelog, el backlog, las asignaciones y los registros PSI. Para ordenar la retrospectiva se divide el periodo indicado por el equipo, del 29 de enero al 15 de diciembre de 2026, en cuatro bloques de duración similar. Cada bloque incluye siete días de descanso al final. Las fechas internas son calculadas y sirven como referencia para ordenar los hitos.

| Trimestre | Periodo de trabajo (inclusive) | Descanso (inclusive) | Días de trabajo calendario |
| --- | --- | --- | --- |
| 1 | 29 de enero al 12 de abril | 13 al 19 de abril | 74 |
| 2 | 20 de abril al 1 de julio | 2 al 8 de julio | 73 |
| 3 | 9 de julio al 19 de septiembre | 20 al 26 de septiembre | 73 |
| 4 | 27 de septiembre al 8 de diciembre | 9 al 15 de diciembre | 73 |

El intervalo completo tiene 321 días calendario, distribuidos en 293 días de periodo formativo y 28 de descanso. El cálculo incluye fines de semana en cada bloque.

La distribución de temas entre trimestres es una reconstrucción para la sustentación. Los hitos fechados se respaldan con el historial y el acta. Al corte del 4 de diciembre, el calendario hasta el 15 corresponde a la programación.

| Trimestre | Qué se consolidó | Aprendizaje y acción concreta |
| --- | --- | --- |
| 1 · Descubrimiento | Problema de seguimiento académico, alcance y cuatro roles. | Acordar quién puede consultar, editar y validar antes de dibujar pantallas. Definir criterios verificables por rol. |
| 2 · Construcción inicial | Arquitectura web, modelo relacional, autenticación, fichas, grupos y proyectos. | Las relaciones y el historial deben probarse junto con permisos. Revisar cada migración con un conjunto representativo. |
| 3 · Integración y calidad | Evidencias, listas de chequeo, tareas, evaluación, reportes y controles de sesión. | Un caso completo incluye API, datos, pantalla y permiso negativo. Vincular defecto, PR y retesteo. |
| 4 · Implantación y cierre | Migraciones 002–011, Docker, Vercel, Neon, S3, Brevo y validación de producción. | La configuración es parte de la entrega. Mantener checklist de runtime, orígenes, bucket y respaldos. |

## 2. Aportes documentados por frente

| Integrante | Frente asignado en el repositorio | Qué mostrar |
| --- | --- | --- |
| Hernán Eduardo Robledo Montaña | Coordinación, autenticación, administración, respaldo y despliegue. | Configuración de sesión, acta y PR de arranque Docker. |
| Leyner David Buitrago Thomas | Documentación, interfaz, programas y reportes. | HU asignadas, matriz visual y flujo de reporte. |
| Nicolás Aparicio Camacho | Grupos, evidencias y listas de chequeo. | Flujo de entrega, versiones y alcance de permisos. |
| Omar David González Cardozo | Evaluación, tareas y seguimiento. | Historial de evaluación, roles y casos de tareas. |

El reparto registra responsables y revisores. El historial tiene alias, merges y posibles consolidaciones. Para atribuir un entregable, priorizar PR, autoría, revisión y asignación documentada. Evitar usar el número de commits como calificación individual.

## 3. Qué conservar, corregir y medir

- Conservar CI por SHA, pruebas aisladas de migración y el vínculo entre el acta y la etiqueta.
- Corregir el hábito de mezclar metas y mediciones. Cada cifra debe identificar fuente, fecha, entorno y denominador.
- Consolidar el registro individual de HU, la revisión entre pares y evidencias de participación fuera de Git.
- Medir el tiempo de recuperación con datos representativos y ensayar la alerta operativa según el plan.

## 4. Reflexión de equipo sustentable

La transición más relevante fue pasar de funciones visibles a operaciones comprobables. Un archivo debe poder guardarse, recuperarse y rechazarse para una cuenta ajena. Una migración debe preservar relaciones y demostrarlo. La próxima mejora es registrar esa evidencia durante cada iteración. Cada integrante presenta un aporte comprobable, una dificultad real, su aprendizaje y una acción futura propia.

## 5. Reflexiones individuales

**Hernán Eduardo Robledo Montaña.** «Aprendí que, aun cuando tenía poco tiempo, me faltaba motivación o todavía no sabía bien por dónde empezar, podía avanzar si me esforzaba de verdad. Con la ayuda de Dios y la fe, encontré fuerzas para seguir y entendí que puedo llegar lejos si persevero».

**Leyner David Buitrago Thomas.** «Durante el proyecto trabajé en la gestión de programas, la carga masiva de usuarios y los reportes en Excel. Uno de mis retos fue retomar el código y entender qué partes ya funcionaban antes de cambiar algo. Aprendí que para cerrar una tarea también hay que probar casos reales, como un CSV con filas incorrectas o duplicadas, y dejar un registro claro del resultado. En el próximo proyecto guardaría esa evidencia desde el primer día para que cualquier compañero pueda repetir la prueba y explicar el cambio».

Las reflexiones de Nicolás Aparicio Camacho y Omar David González Cardozo quedan para incorporar cuando cada integrante entregue su propio texto.

Fuentes: [reparto del equipo](https://github.com/player7842/ZENDA/blob/main/docs/gestion/reparto-equipo.md), [changelog](https://github.com/player7842/ZENDA/blob/main/CHANGELOG.md) y [PR de la liberación](https://github.com/player7842/ZENDA/pull/38).
